import type { TranslationStrings } from '@/utils/i18n';

/** Co widać zamiast ustawień, gdy próba osłabienia blokady musi poczekać. */
export type WaitView =
  | { kind: 'waiting'; when: string }
  | { kind: 'committed'; until: string };

export type WaitMountDeps = {
  isDark: boolean;
  t: TranslationStrings;
  onBack: () => void;
  onCancelRequest: () => void;
};

const FOCUS_RING =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4d7c0f]/60 dark:focus-visible:ring-[#d4ff3a]/60';

export function mountWait(root: HTMLElement, view: WaitView, deps: WaitMountDeps): void {
  const { t } = deps;
  document.documentElement.classList.toggle('dark', deps.isDark);
  const pageBg = deps.isDark ? '#141416' : '#ffffff';
  document.documentElement.style.backgroundColor = pageBg;
  document.body.style.backgroundColor = pageBg;
  while (root.firstChild) root.removeChild(root.firstChild);

  const container = document.createElement('div');
  container.className =
    'w-[360px] min-h-[320px] bg-white dark:bg-[#141416] text-gray-900 dark:text-gray-100 flex flex-col font-sans select-none antialiased px-4 py-4 gap-3';

  const title = document.createElement('h1');
  title.className = 'text-[17px] font-bold tracking-tight leading-tight';
  title.textContent = view.kind === 'waiting' ? t.waitTitle : t.committedTitle;

  const text = document.createElement('p');
  text.className = 'text-[12.5px] leading-relaxed text-gray-700 dark:text-gray-200';
  text.textContent = view.kind === 'waiting' ? t.waitText(view.when) : t.committedText(view.until);

  container.appendChild(title);
  container.appendChild(text);

  if (view.kind === 'waiting') {
    const claim = document.createElement('p');
    claim.className = 'text-[12px] leading-relaxed text-gray-500 dark:text-gray-400';
    claim.textContent = t.waitClaim;
    container.appendChild(claim);
  }

  const actions = document.createElement('div');
  actions.className = 'mt-auto flex flex-col gap-1.5';

  const button = (label: string, primary: boolean, onClick: () => void) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-full h-10 rounded-lg text-[12.5px] font-semibold cursor-pointer ${FOCUS_RING} ${
      primary
        ? 'bg-[#4d7c0f] dark:bg-[#d4ff3a] text-white dark:text-[#0f0f11]'
        : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
    }`;
    btn.textContent = label;
    btn.onclick = onClick;
    actions.appendChild(btn);
  };

  if (view.kind === 'waiting') button(t.waitCancel, true, deps.onCancelRequest);
  button(t.waitBack, view.kind !== 'waiting', deps.onBack);

  container.appendChild(actions);
  root.appendChild(container);
}
