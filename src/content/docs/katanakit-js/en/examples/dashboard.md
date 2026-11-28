---
title: Dashboard example
description: Every documented UI component composed into one working admin screen.
group: 'Examples'
order: 7010
---

# Dashboard example

A complete admin dashboard built **only** with the documented katanakit-js
pieces: the `@katanakit/ui` component factories, the toolkit helpers for DOM,
theme, timing and observers, and the KatanaKit CSS framework. The component
factories create the markup; the helpers own platform access and lifecycle
wiring.

The page structure takes its cues from the common admin-template groups
(products, users, orders, settings…) but every line of markup, copy and mock
data here is written for this repository. No third-party template code or
assets are vendored.

## What it demonstrates

| Section                                        | katanakit-js pieces                                                                                         |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Overview stat cards                            | `onCard()`, `onBadge()`, badge variants                                                                     |
| Overview alert                                 | `onAlert()` with `dismissible` + `onDismiss`                                                                |
| Overview tabs (Revenue / Customers / Activity) | `onTabs()` with node content                                                                                |
| Buttons                                        | `onButton()` — 4 variants, 3 sizes, `loading`, `disabled`                                                   |
| Badges                                         | `onBadge()` — neutral, info, success, warning, danger                                                       |
| Alerts                                         | `onAlert()` — all variants, `role="alert"` for danger                                                       |
| Forms                                          | `onInput()` (help/error/required/disabled, plus `autocomplete`/`inputmode`/`spellCheck`), `onSelect()`      |
| Tabs                                           | `onTabs()` with a disabled tab, roving tabindex                                                             |
| Cards                                          | `onCard()` — default and `elevated`, footer slot                                                            |
| Modal                                          | `modal.open()` — simple, small, and a form dialog with focus traps                                          |
| Toasts                                         | `toast.info/success/warning/error/loading`, `handle.update()`                                               |
| Orders table                                   | `onInput()` search filter, badges, row actions in a modal                                                   |
| Utilities                                      | Spacing, colours, typography, grid and effects classes                                                      |
| Settings                                       | `onInitTheme()` / `onToggleTheme()` (theme + storage helpers), destructive flow in a modal                  |
| Sidebar scrollspy                              | `onObserverCreate()` / `onObserverObserveAll()` (observer helpers)                                          |
| Orders filter                                  | `onDebounce()` (TimingService)                                                                              |
| Loading toast timer                            | `onSetTimeout()` (TimingService)                                                                            |
| DOM assembly                                   | `onCreateElement()`, `onAppend()`, `onSetAttribute()`, `onSetText()`, `onSetHtml()`, `onOn()` (DOM helpers) |

Docs: [components](https://senseikatana.com/docs/ui-kit/components/button) ·
[CSS framework](https://senseikatana.com/docs/ui-kit/css/) ·
[Tailwind & presets](https://senseikatana.com/docs/ui-kit/css/integrations/tailwind).

## Compose it

Create a `dashboard/` folder in this repository with the three files below. The
HTML provides the shell and the mount points; the module composes every section;
the CSS covers only the shell (sidebar, top bar, table chrome). Components,
tokens and utilities come from the kit.

<details>
<summary>Example: dashboard/index.html</summary>

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f5f5f4" />
    <title>Katana Admin — katanakit-js dashboard</title>
  </head>
  <body>
    <a class="skip-link" href="#content">Skip to content</a>

    <div class="shell">
      <aside class="sidebar">
        <a class="brand" href="#overview">
          <span class="brand__mark" aria-hidden="true">K</span>
          <span class="brand__name">Katana Admin</span>
        </a>

        <nav class="nav" aria-label="Dashboard sections">
          <a class="nav__link" href="#overview">Dashboard</a>
          <a class="nav__link" href="#forms">New order</a>
          <a class="nav__link" href="#orders">Orders</a>
          <a class="nav__link" href="#settings">Settings</a>
        </nav>

        <div class="sidebar__footer">
          <button id="theme-toggle" class="btn btn--secondary btn--sm" type="button">
            Toggle theme
          </button>
        </div>
      </aside>

      <div class="main">
        <header class="topbar">
          <div>
            <p class="eyebrow">Operations</p>
            <h1>Dashboard</h1>
          </div>
          <div id="toast-actions" class="row"></div>
        </header>

        <main id="content" class="content">
          <section id="overview" class="section">
            <h2>This month</h2>
            <p class="section__note">
              Stat cards, alerts and tabs composed from the documented foundations.
            </p>
            <div id="stats" class="stats"></div>
            <div id="overview-alert" class="stack"></div>
            <div id="overview-tabs"></div>
          </section>

          <section id="forms" class="section">
            <h2>New order</h2>
            <form id="order-form" class="form-grid"></form>
          </section>

          <section id="orders" class="section">
            <h2>Orders</h2>
            <div id="orders-filter"></div>
            <table class="table">
              <thead>
                <tr>
                  <th>Id</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody id="orders-body"></tbody>
            </table>
          </section>

          <section id="settings" class="section">
            <h2>Settings</h2>
            <p class="section__note">Destructive actions stay behind a confirmation dialog.</p>
            <div id="modal-actions" class="row"></div>
          </section>
        </main>
      </div>
    </div>

    <script type="module" src="./dashboard.js"></script>
  </body>
</html>
```

</details>

<details>
<summary>Example: dashboard/dashboard.js</summary>

```js
import '@katanakit/ui/styles.css';
import {
  modal,
  onAlert,
  onBadge,
  onButton,
  onCard,
  onInput,
  onSelect,
  onTabs,
  toast,
} from '@katanakit/ui';
import {
  onAddClass,
  onAppend,
  onCreateElement,
  onDebounce,
  onGetElementById,
  onInitTheme,
  onObserverCreate,
  onObserverObserveAll,
  onOn,
  onQuerySelector,
  onRemoveClass,
  onSetAttribute,
  onSetHtml,
  onSetText,
  onSetTimeout,
  onToggleTheme,
} from 'katanakit-js';

onInitTheme();
onOn('theme-toggle', 'click', () => onToggleTheme());

/* DOM assembly through the DOM helpers, not raw querySelector. */
const el = (tag, className, text) => {
  const node = onCreateElement(tag);
  if (className) onSetAttribute(node, 'class', className);
  if (text !== undefined) onSetText(node, text);
  return node;
};

const mount = (id, ...nodes) => {
  const host = onGetElementById(id);
  if (!host) throw new Error(`[dashboard] missing mount point #${id}`);
  onSetHtml(host, '');
  for (const node of nodes) onAppend(host, node);
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/* Overview: stat cards, alert and tabs. */
const stats = [
  { label: 'Revenue', value: 48290, delta: '+12.4%', variant: 'success' },
  { label: 'Orders', value: 1284, delta: '+3.1%', variant: 'info' },
  { label: 'Customers', value: 8731, delta: '+0.8%', variant: 'warning' },
  { label: 'Refunds', value: 1120, delta: '-2.4%', variant: 'danger' },
];

mount(
  'stats',
  ...stats.map((stat) =>
    onCard({
      elevated: true,
      children: [
        el('p', 'stat-label', stat.label),
        el(
          'p',
          'stat-value',
          stat.label === 'Orders' || stat.label === 'Customers'
            ? String(stat.value)
            : money.format(stat.value),
        ),
        onBadge({ label: stat.delta, variant: stat.variant }),
      ],
    }),
  ),
);

mount(
  'overview-alert',
  onAlert({
    variant: 'info',
    title: 'Demo data',
    message: 'Figures are mocked. Only components, tokens and services come from katanakit-js.',
    dismissible: true,
    onDismiss: () => toast.success('Alert dismissed.'),
  }),
);

const tabs = onTabs({
  label: 'Overview panels',
  tabs: [
    {
      id: 'revenue',
      label: 'Revenue',
      content: el('p', null, 'Indexed to the best month of the year.'),
    },
    {
      id: 'customers',
      label: 'Customers',
      content: el('p', null, 'Ada Lovelace · Grace Hopper · Alan Turing'),
    },
    {
      id: 'activity',
      label: 'Activity',
      content: el('p', null, 'Order ORD-1042 paid; refund issued for ORD-1031.'),
    },
  ],
  onChange: (id) => toast.info(`Showing ${id}.`),
});
mount('overview-tabs', tabs.root);

/* Form: inputs, combobox and submit. */
const customer = onInput({
  label: 'Customer name',
  name: 'customer',
  required: true,
  autocomplete: 'name',
  help: 'Shown on the invoice.',
});
const email = onInput({
  label: 'Email',
  name: 'email',
  type: 'email',
  autocomplete: 'email',
  spellCheck: false,
});
const status = onSelect({
  label: 'Status',
  name: 'status',
  options: [
    { value: 'open', label: 'Open' },
    { value: 'paid', label: 'Paid' },
    { value: 'refunded', label: 'Refunded' },
  ],
  value: 'open',
  onChange: (value) => toast.info(`Status set to ${value}.`),
});
const submit = onButton({ label: 'Create order', type: 'submit' });

const orderForm = onGetElementById('order-form');
mount('order-form', customer.root, email.root, status.root, submit);

if (orderForm) {
  onOn(orderForm, 'submit', (event) => {
    event.preventDefault();
    if (!customer.input.value.trim()) {
      customer.input.focus();
      toast.error('Customer name is required.');
      return;
    }
    toast.success(`Order created for ${customer.input.value.trim()}.`);
  });
}

/* Orders table with a debounced filter. */
const orders = [
  { id: 'ORD-1042', customer: 'Ada Lovelace', status: 'paid', total: 129 },
  { id: 'ORD-1041', customer: 'Grace Hopper', status: 'pending', total: 74.5 },
  { id: 'ORD-1040', customer: 'Alan Turing', status: 'paid', total: 240 },
  { id: 'ORD-1039', customer: 'Margaret Hamilton', status: 'refunded', total: 58.2 },
];

const statusVariant = { paid: 'success', pending: 'warning', refunded: 'info' };

const renderOrders = (filter = '') => {
  const body = onGetElementById('orders-body');
  if (!body) return;
  onSetHtml(body, '');

  for (const order of orders) {
    if (!order.customer.toLowerCase().includes(filter.toLowerCase())) continue;
    const row = el('tr');
    onAppend(row, el('td', null, order.id));
    onAppend(row, el('td', null, order.customer));
    const statusCell = el('td');
    onAppend(statusCell, onBadge({ label: order.status, variant: statusVariant[order.status] }));
    onAppend(row, statusCell);
    onAppend(row, el('td', null, money.format(order.total)));
    onAppend(body, row);
  }
};

const search = onInput({
  label: 'Filter orders',
  type: 'search',
  autocomplete: 'off',
  onInput: onDebounce((value) => renderOrders(value), 250),
});
mount('orders-filter', search.root);
renderOrders();

/* Destructive action behind a modal. */
mount(
  'modal-actions',
  onButton({
    label: 'Delete project',
    variant: 'danger',
    onClick: () => {
      const footer = el('div', 'row');
      onAppend(
        footer,
        onButton({ label: 'Cancel', variant: 'ghost', onClick: () => modal.close() }),
      );
      onAppend(
        footer,
        onButton({
          label: 'Delete',
          variant: 'danger',
          onClick: () => {
            modal.close();
            toast.success('Project deleted (demo).');
          },
        }),
      );
      modal.open({ title: 'Delete project?', message: 'This cannot be undone.', footer });
    },
  }),
);

/* Toasts, including a loading handle that resolves into success. */
mount(
  'toast-actions',
  onButton({
    label: 'Sync orders',
    variant: 'primary',
    onClick: () => {
      const handle = toast.loading('Syncing orders…');
      onSetTimeout(() => {
        handle.update({
          type: 'success',
          title: 'Sync complete',
          message: '128 orders refreshed.',
        });
      }, 1400);
    },
  }),
  onButton({
    label: 'Error toast',
    variant: 'secondary',
    onClick: () => toast.error('Upload failed.'),
  }),
);

/* Sidebar scrollspy through the observer helpers. */
let activeLink = null;
onObserverCreate(
  'sections',
  (entry) => {
    const link = onQuerySelector(`.nav__link[href="#${entry.target.id}"]`);
    if (!link) return;
    if (activeLink) onRemoveClass(activeLink, 'nav__link--active');
    onAddClass(link, 'nav__link--active');
    activeLink = link;
  },
  { threshold: 0.5 },
  false,
);
onObserverObserveAll('sections', '#content section');
```

</details>

<details>
<summary>Example: dashboard/dashboard.css</summary>

```css
/* Only the shell: the kit ships components, tokens and utilities. */
*,
*::before,
*::after {
  box-sizing: border-box;
}

@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}

body {
  margin: 0;
  background-color: var(--neutral-100);
  color: var(--neutral-900);
  font-family: var(--font-sans-serif);
}

.skip-link {
  position: absolute;
  top: -3rem;
  left: var(--spacing-4);
  padding: var(--spacing-2) var(--spacing-4);
  background-color: var(--purple-600);
  color: var(--neutral-50);
}

.skip-link:focus-visible {
  top: var(--spacing-4);
}

.shell {
  display: grid;
  grid-template-columns: 16rem minmax(0, 1fr);
  min-height: 100vh;
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  padding: var(--spacing-4);
  border-right: 1px solid var(--neutral-200);
  background-color: var(--neutral-50);
}

.main {
  min-width: 0;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-4);
  border-bottom: 1px solid var(--neutral-200);
  background-color: var(--neutral-50);
}

.content {
  padding: var(--spacing-6);
}

.section {
  margin-bottom: var(--spacing-8);
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: var(--spacing-4);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-2);
}

.nav {
  display: grid;
  gap: var(--spacing-1);
  margin-top: var(--spacing-4);
}

.nav__link {
  padding: var(--spacing-2);
  border-radius: var(--radius-md);
  color: inherit;
  text-decoration: none;
}

.nav__link--active {
  background-color: var(--neutral-200);
}

.nav__link:focus-visible {
  outline: 2px solid var(--purple-600);
  outline-offset: 2px;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: var(--spacing-2);
  border-bottom: 1px solid var(--neutral-200);
  text-align: left;
}

.table th:last-child,
.table td:last-child {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
```

</details>

## Run it

From the repository root, after the workspace build:

```bash
bun install
bun run build
bunx vite dashboard
```

Open `http://localhost:5173/`. Vite resolves `@katanakit/ui` from the workspace
and `katanakit-js` through its package exports, so the page always reflects the
source instead of a published copy. Adapt the same files in a consumer app once
`@katanakit/ui` is published.

## Notes

- Components, tokens and utilities come from the kit; only the shell
  (sidebar, sticky top bar, table chrome) is local CSS.
- Mock records store numbers and ISO dates; `Intl.NumberFormat` and
  `Intl.DateTimeFormat` render them. Currency, counts and dates therefore read
  correctly per locale instead of being baked into the data as strings.
- The form fields set `autocomplete` (and `spellCheck: false` on the email
  field) so password managers and mobile keyboards behave. The search filter
  opts out of autocomplete entirely.
- The shell respects `prefers-reduced-motion` for smooth scrolling, keeps
  `font-variant-numeric: tabular-nums` on the stat cards and the orders table so
  figures line up, and gives the sidebar links the same visible focus ring as
  the kit's components.
- Dark mode is the kit's `:root[data-theme="dark"]` token override; the toggle
  writes the attribute, nothing recompiles.
- To compose the same CSS with a Tailwind 4 pipeline (optionally FlyonUI or
  daisyUI), follow
  [Tailwind & presets](https://senseikatana.com/docs/ui-kit/css/integrations/tailwind).
- `@katanakit/ui` is not published yet (roadmap phase 5); the example imports
  the workspace build on purpose.
