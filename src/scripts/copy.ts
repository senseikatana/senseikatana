export function initCopyButtons() {
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((root) => {
    if (root.dataset.copyReady === 'true') return;

    root.dataset.copyReady = 'true';

    const button = root.querySelector<HTMLButtonElement>('[data-copy-button]');
    const source = root.querySelector<HTMLElement>('[data-copy-source]');
    const label = root.querySelector<HTMLElement>('[data-copy-label]');
    const status = root.querySelector<HTMLElement>('[data-copy-status]');

    if (!button || !source || !label || !status) return;

    let resetTimer: number | undefined;

    button.addEventListener('click', async () => {
      const text = source.textContent?.trim() ?? '';

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        status.textContent = 'Copy failed. Select the command and copy it manually.';
        return;
      }

      label.textContent = 'Copied';
      status.textContent = 'Copied to clipboard.';

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        label.textContent = 'Copy';
        status.textContent = '';
      }, 1500);
    });
  });
}
