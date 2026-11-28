export function initCopyButtons() {
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((root) => {
    if (root.dataset.copyReady === 'true') return;

    root.dataset.copyReady = 'true';

    const button = root.querySelector<HTMLButtonElement>('[data-copy-button]');
    const source = root.querySelector<HTMLElement>('[data-copy-source]');
    const label = root.querySelector<HTMLElement>('[data-copy-label]');
    const status = root.querySelector<HTMLElement>('[data-copy-status]');

    if (!button || !source || !label || !status) return;

    const copiedLabel = root.dataset.copyCopiedLabel ?? 'Copied';
    const restoreLabel = root.dataset.copyRestoreLabel ?? 'Copy';
    const successMessage = root.dataset.copySuccess ?? 'Copied to clipboard.';
    const errorMessage =
      root.dataset.copyError ?? 'Copy failed. Select the command and copy it manually.';

    let resetTimer: number | undefined;

    button.addEventListener('click', async () => {
      const text = source.textContent?.trim() ?? '';

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        status.textContent = errorMessage;
        return;
      }

      label.textContent = copiedLabel;
      status.textContent = successMessage;

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        label.textContent = restoreLabel;
        status.textContent = '';
      }, 1500);
    });
  });
}
