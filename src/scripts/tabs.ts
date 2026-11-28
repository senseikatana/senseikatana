export function initCodeTabs() {
  document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((root) => {
    if (root.dataset.tabsReady === 'true') return;

    root.dataset.tabsReady = 'true';

    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

    if (tabs.length === 0) return;

    const activate = (tab: HTMLButtonElement) => {
      for (const other of tabs) {
        const selected = other === tab;

        other.setAttribute('aria-selected', String(selected));
        other.tabIndex = selected ? 0 : -1;

        const panelId = other.getAttribute('aria-controls');

        if (!panelId) continue;

        const panel = document.getElementById(panelId);

        if (panel) panel.hidden = !selected;
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));

      tab.addEventListener('keydown', (event) => {
        let targetIndex: number;

        switch (event.key) {
          case 'ArrowLeft':
            targetIndex = (index - 1 + tabs.length) % tabs.length;
            break;
          case 'ArrowRight':
            targetIndex = (index + 1) % tabs.length;
            break;
          case 'Home':
            targetIndex = 0;
            break;
          case 'End':
            targetIndex = tabs.length - 1;
            break;
          default:
            return;
        }

        event.preventDefault();
        activate(tabs[targetIndex]);
        tabs[targetIndex].focus();
      });
    });
  });
}
