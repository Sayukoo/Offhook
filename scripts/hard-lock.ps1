#Requires -Version 5.1
<#
.SYNOPSIS
  Offhook: twarda blokada przez zasady przeglądarki (opcjonalna, dla Windows).

.DESCRIPTION
  Zamek w wtyczce nie chroni przed wyłączeniem jej na stronie rozszerzeń.
  Ten skrypt dokłada zasady (policies) Chrome, Edge i Firefoksa, które tę drogę
  utrudniają. Uruchamiasz go samodzielnie, potrzebne są prawa administratora.

  -Action Preview        pokazuje, co zostałoby zapisane; niczego nie zmienia
  -Action Status         pokazuje, co jest założone i czy czeka prośba (domyślnie)
  -Action Lock           zakłada blokadę po wpisaniu słowa ZABLOKUJ
  -Action RequestUnlock  składa prośbę o zdjęcie; od tej chwili biegną 24 godziny
  -Action CancelRequest  wycofuje prośbę
  -Action Unlock         zdejmuje blokadę, najwcześniej 24 h po prośbie
                         i najpóźniej 48 h po niej (potem prośba przepada)

  Zasady, które już są w systemie, zostają nietknięte: skrypt dopisuje tylko
  brakujące i zapamiętuje, co dopisał. Przy zdejmowaniu usuwa wyłącznie to.

  To nie jest zabezpieczenie nie do obejścia. Administrator komputera może
  usunąć wpisy ręcznie w rejestrze albo użyć innej przeglądarki.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\hard-lock.ps1 -Action Preview -Browser Chrome,Firefox
#>
[CmdletBinding()]
param(
  [ValidateSet('Status', 'Preview', 'Lock', 'RequestUnlock', 'CancelRequest', 'Unlock')]
  [string]$Action = 'Status',

  # Lista po przecinku. Zwykły napis, bo "powershell -File" nie przekazuje tablic.
  [string]$Browser = 'Chrome,Edge,Firefox',

  # Identyfikator z Chrome Web Store (32 litery a-p). Tylko z nim Chrome może
  # wymusić obecność wtyczki; wersji wczytanej z folderu wymusić się nie da.
  [string]$ChromeStoreId = '',

  # Ustawiane przez skrypt, gdy sam otwiera okno administratora.
  [switch]$Elevated
)

$ErrorActionPreference = 'Stop'

$WaitSeconds = 24 * 3600
$ClaimSeconds = 24 * 3600
$FirefoxId = 'tiktok-unhook@custom.addon'
$StatePath = 'SOFTWARE\Offhook\HardLock'
$ChromeRoot = 'SOFTWARE\Policies\Google\Chrome'
$EdgeRoot = 'SOFTWARE\Policies\Microsoft\Edge'
$FirefoxRoot = 'SOFTWARE\Policies\Mozilla\Firefox'

# Jawnie 64-bitowy widok: 32-bitowy PowerShell pisałby do WOW6432Node.
$View = [Microsoft.Win32.RegistryView]::Default
if ([Environment]::Is64BitOperatingSystem) { $View = [Microsoft.Win32.RegistryView]::Registry64 }
$Machine = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine, $View)
$User = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::CurrentUser, $View)

# --- Rejestr -----------------------------------------------------------------

function Get-RegValue($Hive, [string]$Path, [string]$Name) {
  $key = $Hive.OpenSubKey($Path)
  if ($null -eq $key) { return $null }
  try { return $key.GetValue($Name, $null) } finally { $key.Close() }
}

function Get-RegValueNames($Hive, [string]$Path) {
  $key = $Hive.OpenSubKey($Path)
  if ($null -eq $key) { return @() }
  try { return @($key.GetValueNames()) } finally { $key.Close() }
}

function Test-RegKey($Hive, [string]$Path) {
  $key = $Hive.OpenSubKey($Path)
  if ($null -eq $key) { return $false }
  $key.Close()
  return $true
}

function Set-MachineValue([string]$Path, [string]$Name, $Data, [string]$Kind) {
  # CreateSubKey otwiera istniejący klucz bez ruszania jego zawartości.
  # New-Item -Force na istniejącym kluczu skasowałby cudze wartości.
  $key = $Machine.CreateSubKey($Path)
  try {
    if ($Kind -eq 'DWord') {
      $key.SetValue($Name, [int]$Data, [Microsoft.Win32.RegistryValueKind]::DWord)
    } else {
      $key.SetValue($Name, [string]$Data, [Microsoft.Win32.RegistryValueKind]::String)
    }
  } finally { $key.Close() }
}

function Remove-MachineValue([string]$Path, [string]$Name) {
  $key = $Machine.OpenSubKey($Path, $true)
  if ($null -eq $key) { return }
  try { $key.DeleteValue($Name, $false) } finally { $key.Close() }
}

function Remove-MachineKeyIfEmpty([string]$Path) {
  $key = $Machine.OpenSubKey($Path)
  if ($null -eq $key) { return }
  $isEmpty = ($key.ValueCount -eq 0) -and ($key.SubKeyCount -eq 0)
  $key.Close()
  if ($isEmpty) { $Machine.DeleteSubKey($Path, $false) }
}

# --- Zapamiętany stan --------------------------------------------------------

function Get-LockState {
  $json = Get-RegValue $Machine $StatePath 'State'
  if ([string]::IsNullOrEmpty($json)) { return $null }
  return ($json | ConvertFrom-Json)
}

function Save-LockState($Entries, $Keys, [long]$RequestedAt) {
  $state = [pscustomobject]@{
    Entries     = @($Entries)
    Keys        = @($Keys)
    RequestedAt = $RequestedAt
  }
  Set-MachineValue $StatePath 'State' (ConvertTo-Json -InputObject $state -Depth 5 -Compress) 'String'
}

function Get-Now { return [DateTimeOffset]::UtcNow.ToUnixTimeSeconds() }

function Format-Moment([long]$Seconds) {
  return [DateTimeOffset]::FromUnixTimeSeconds($Seconds).ToLocalTime().ToString('yyyy-MM-dd HH:mm')
}

# --- Co chcemy ustawić -------------------------------------------------------

function New-Rule([string]$Path, [string]$Name, $Data, [string]$Kind, [string]$Why) {
  # Pusta nazwa oznacza listę: wpis trafia pod pierwszy wolny numer.
  return [pscustomobject]@{ Path = $Path; Name = $Name; Data = $Data; Kind = $Kind; Why = $Why }
}

function Get-Rules([string[]]$Browsers) {
  if ($Browsers -contains 'Chrome') {
    New-Rule "$ChromeRoot\URLBlocklist" '' 'chrome://extensions' 'String' 'Chrome: strona rozszerzeń się nie otwiera'
    New-Rule $ChromeRoot 'IncognitoModeAvailability' 1 'DWord' 'Chrome: bez okien incognito (wtyczka tam nie działa)'
    New-Rule $ChromeRoot 'BrowserGuestModeEnabled' 0 'DWord' 'Chrome: bez trybu gościa'
    New-Rule $ChromeRoot 'BrowserAddPersonEnabled' 0 'DWord' 'Chrome: bez dodawania nowych profili'
    if ($ChromeStoreId) {
      New-Rule "$ChromeRoot\ExtensionInstallForcelist" '' "$ChromeStoreId;https://clients2.google.com/service/update2/crx" 'String' 'Chrome: wtyczki ze sklepu nie da się wyłączyć ani usunąć'
    }
  }
  if ($Browsers -contains 'Edge') {
    New-Rule "$EdgeRoot\URLBlocklist" '' 'edge://extensions' 'String' 'Edge: strona rozszerzeń się nie otwiera'
    New-Rule $EdgeRoot 'InPrivateModeAvailability' 1 'DWord' 'Edge: bez okien InPrivate (wtyczka tam nie działa)'
    New-Rule $EdgeRoot 'BrowserGuestModeEnabled' 0 'DWord' 'Edge: bez trybu gościa'
    New-Rule $EdgeRoot 'BrowserAddProfileEnabled' 0 'DWord' 'Edge: bez dodawania nowych profili'
  }
  if ($Browsers -contains 'Firefox') {
    New-Rule "$FirefoxRoot\Extensions\Locked" '' $FirefoxId 'String' 'Firefox: zainstalowanej wtyczki nie da się wyłączyć ani usunąć'
    New-Rule $FirefoxRoot 'DisablePrivateBrowsing' 1 'DWord' 'Firefox: bez okien prywatnych (wtyczka tam nie działa)'
    New-Rule $FirefoxRoot 'DisableSafeMode' 1 'DWord' 'Firefox: bez trybu awaryjnego, który wyłącza dodatki'
    New-Rule $FirefoxRoot 'BlockAboutProfiles' 1 'DWord' 'Firefox: bez strony tworzenia nowych profili'
  }
}

function Resolve-Rule($Rule) {
  # Zwraca Skip z powodem albo nazwę, pod którą wpis można bezpiecznie dodać.
  $result = [pscustomobject]@{ Rule = $Rule; Name = $Rule.Name; Skip = '' }

  if ($Rule.Name) {
    if ($null -ne (Get-RegValue $Machine $Rule.Path $Rule.Name)) { $result.Skip = 'już ustawione' }
    elseif ($null -ne (Get-RegValue $User $Rule.Path $Rule.Name)) { $result.Skip = 'już ustawione dla użytkownika' }
    return $result
  }

  $names = @(Get-RegValueNames $Machine $Rule.Path)
  foreach ($name in $names) {
    if ([string](Get-RegValue $Machine $Rule.Path $name) -eq [string]$Rule.Data) {
      $result.Skip = 'już na liście'
      return $result
    }
  }
  # Lista komputera zastępuje listę użytkownika w całości, a nie łączy się z nią.
  # Utworzenie jej wyłączyłoby więc zasady, które ktoś już ma.
  if ($names.Count -eq 0 -and @(Get-RegValueNames $User $Rule.Path).Count -gt 0) {
    $result.Skip = 'użytkownik ma własną listę, nie zastępuję jej'
    return $result
  }
  $index = 1
  while ($names -contains [string]$index) { $index++ }
  $result.Name = [string]$index
  return $result
}

function Get-MissingKeys([string]$Path) {
  # Wszystkie poziomy ścieżki, których jeszcze nie ma. Tylko te wolno potem usunąć.
  $missing = @()
  $current = ''
  foreach ($part in $Path.Split('\')) {
    if ($current) { $current = "$current\$part" } else { $current = $part }
    if (-not (Test-RegKey $Machine $current)) { $missing += $current }
  }
  return $missing
}

# --- Akcje -------------------------------------------------------------------

function Show-Plan($Resolved) {
  Write-Host ''
  foreach ($item in $Resolved) {
    if ($item.Skip) {
      Write-Host "  [pomijam: $($item.Skip)] $($item.Rule.Why)" -ForegroundColor DarkGray
    } else {
      Write-Host "  [dodam] $($item.Rule.Why)" -ForegroundColor Green
    }
    Write-Host "          HKLM\$($item.Rule.Path) : $($item.Name) = $($item.Rule.Data)" -ForegroundColor DarkGray
  }
  Write-Host ''
}

function Show-Status {
  $state = Get-LockState
  if ($null -eq $state) {
    Write-Host 'Twarda blokada nie jest założona.'
    return
  }
  Write-Host 'Twarda blokada jest założona. Wpisy dodane przez ten skrypt:'
  foreach ($entry in @($state.Entries)) {
    $mark = 'brak!'
    if ([string](Get-RegValue $Machine $entry.Path $entry.Name) -eq [string]$entry.Data) { $mark = 'jest' }
    Write-Host "  [$mark] HKLM\$($entry.Path) : $($entry.Name) = $($entry.Data)"
  }
  $requestedAt = [long]$state.RequestedAt
  if ($requestedAt -eq 0) {
    Write-Host 'Nie ma prośby o zdjęcie.'
    return
  }
  $from = $requestedAt + $WaitSeconds
  $until = $from + $ClaimSeconds
  if ((Get-Now) -ge $until) {
    Write-Host 'Prośba o zdjęcie przepadła, bo minął czas na jej odebranie. Złóż nową.'
  } else {
    Write-Host "Zdjęcie możliwe od $(Format-Moment $from) do $(Format-Moment $until)."
  }
}

function Invoke-Lock([string[]]$Browsers) {
  $resolved = @(Get-Rules $Browsers | ForEach-Object { Resolve-Rule $_ })
  Show-Plan $resolved
  $todo = @($resolved | Where-Object { -not $_.Skip })
  if ($todo.Count -eq 0) {
    Write-Host 'Nie ma nic do dodania.'
    return
  }

  Write-Host 'Zanim potwierdzisz:' -ForegroundColor Yellow
  Write-Host '  * wczytaj najpierw najnowszą wersję wtyczki: strona rozszerzeń przestanie się otwierać,'
  Write-Host '    więc nie zarządzisz też innymi rozszerzeniami;'
  Write-Host '  * znikną okna prywatne, tryb gościa i dodawanie profili;'
  Write-Host '  * przeglądarka pokaże napis, że jest zarządzana przez organizację;'
  Write-Host '  * zdjęcie blokady trwa 24 godziny od złożenia prośby.'
  Write-Host ''
  if ((Read-Host 'Wpisz ZABLOKUJ, żeby potwierdzić') -cne 'ZABLOKUJ') {
    Write-Host 'Przerwane. Nic nie zmieniono.'
    return
  }

  $entries = @()
  $keys = @()
  $state = Get-LockState
  if ($null -ne $state) {
    $entries = @($state.Entries)
    $keys = @($state.Keys)
  }
  foreach ($item in $todo) {
    $entries += [pscustomobject]@{
      Path = $item.Rule.Path
      Name = $item.Name
      Data = $item.Rule.Data
    }
    foreach ($missing in @(Get-MissingKeys $item.Rule.Path)) {
      if ($keys -notcontains $missing) { $keys += $missing }
    }
  }

  # Najpierw zapis, co dopisujemy, potem samo dopisanie: przerwany w połowie
  # skrypt zostawia ślad, po którym Unlock wszystko posprząta.
  Save-LockState $entries $keys 0
  foreach ($item in $todo) {
    Set-MachineValue $item.Rule.Path $item.Name $item.Rule.Data $item.Rule.Kind
  }
  Write-Host 'Gotowe. Zamknij i otwórz przeglądarki, żeby zasady zadziałały.' -ForegroundColor Green
}

function Invoke-RequestUnlock {
  $state = Get-LockState
  if ($null -eq $state) {
    Write-Host 'Twarda blokada nie jest założona, nie ma o co prosić.'
    return
  }
  $requestedAt = [long]$state.RequestedAt
  # Ponowna prośba nie skraca ani nie wydłuża tej, która już czeka.
  if ($requestedAt -eq 0 -or (Get-Now) -ge ($requestedAt + $WaitSeconds + $ClaimSeconds)) {
    $requestedAt = Get-Now
    Save-LockState @($state.Entries) @($state.Keys) $requestedAt
    Write-Host 'Prośba złożona. Do tego czasu nic się nie zmienia.' -ForegroundColor Green
  } else {
    Write-Host 'Prośba już czeka.'
  }
  $from = $requestedAt + $WaitSeconds
  Write-Host "Blokadę zdejmiesz od $(Format-Moment $from) do $(Format-Moment ($from + $ClaimSeconds)): -Action Unlock."
}

function Invoke-CancelRequest {
  $state = Get-LockState
  if ($null -eq $state -or [long]$state.RequestedAt -eq 0) {
    Write-Host 'Nie ma prośby do wycofania.'
    return
  }
  Save-LockState @($state.Entries) @($state.Keys) 0
  Write-Host 'Prośba wycofana. Blokada zostaje.' -ForegroundColor Green
}

function Invoke-Unlock {
  $state = Get-LockState
  if ($null -eq $state) {
    Write-Host 'Twarda blokada nie jest założona.'
    return
  }
  $requestedAt = [long]$state.RequestedAt
  $from = $requestedAt + $WaitSeconds
  if ($requestedAt -eq 0 -or (Get-Now) -ge ($from + $ClaimSeconds)) {
    Write-Host 'Najpierw złóż prośbę (-Action RequestUnlock) i odczekaj 24 godziny.'
    return
  }
  if ((Get-Now) -lt $from) {
    Write-Host "Za wcześnie. Blokadę zdejmiesz od $(Format-Moment $from)."
    return
  }

  foreach ($entry in @($state.Entries)) {
    $current = Get-RegValue $Machine $entry.Path $entry.Name
    if ($null -eq $current) { continue }
    if ([string]$current -ne [string]$entry.Data) {
      Write-Host "  zostawiam, bo ktoś to zmienił: HKLM\$($entry.Path) : $($entry.Name)" -ForegroundColor Yellow
      continue
    }
    Remove-MachineValue $entry.Path $entry.Name
  }
  # Od najgłębszych, żeby rodzic zdążył opustoszeć.
  foreach ($path in @(@($state.Keys) | Sort-Object -Property Length -Descending)) {
    Remove-MachineKeyIfEmpty $path
  }
  Remove-MachineValue $StatePath 'State'
  Remove-MachineKeyIfEmpty $StatePath
  Remove-MachineKeyIfEmpty 'SOFTWARE\Offhook'
  Write-Host 'Blokada zdjęta. Zamknij i otwórz przeglądarki.' -ForegroundColor Green
}

# --- Start -------------------------------------------------------------------

$known = @('Chrome', 'Edge', 'Firefox')
$browsers = @($Browser.Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ })
foreach ($name in $browsers) {
  if ($known -notcontains $name) { throw "Nieznana przeglądarka: $name. Do wyboru: $($known -join ', ')." }
}
if ($browsers.Count -eq 0) { throw 'Podaj co najmniej jedną przeglądarkę.' }
if ($ChromeStoreId -and $ChromeStoreId -cnotmatch '^[a-p]{32}$') {
  throw 'ChromeStoreId to 32 małe litery od a do p, z adresu wtyczki w Chrome Web Store.'
}

if ($Action -eq 'Status') { Show-Status; return }
if ($Action -eq 'Preview') {
  Write-Host 'Podgląd. Nic nie jest zapisywane.'
  Show-Plan @(Get-Rules $browsers | ForEach-Object { Resolve-Rule $_ })
  return
}

$principal = New-Object Security.Principal.WindowsPrincipal ([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  if ($Elevated) { throw 'Ta akcja wymaga praw administratora.' }
  $arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`" -Action $Action -Browser $($browsers -join ',') -Elevated"
  if ($ChromeStoreId) { $arguments += " -ChromeStoreId $ChromeStoreId" }
  Write-Host 'Otwieram okno administratora (Windows zapyta o zgodę).'
  Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList $arguments
  return
}

try {
  switch ($Action) {
    'Lock' { Invoke-Lock $browsers }
    'RequestUnlock' { Invoke-RequestUnlock }
    'CancelRequest' { Invoke-CancelRequest }
    'Unlock' { Invoke-Unlock }
  }
} catch {
  Write-Host "Błąd: $($_.Exception.Message)" -ForegroundColor Red
} finally {
  if ($Elevated) { [void](Read-Host 'Enter zamyka okno') }
}
