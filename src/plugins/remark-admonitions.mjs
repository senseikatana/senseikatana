import { visit } from 'unist-util-visit';

const names = new Set(['tip', 'info', 'warning', 'danger', 'note', 'code-group']);
const titles = { tip: 'Tip', info: 'Info', warning: 'Warning', danger: 'Danger', note: 'Note' };

function textOf(node) {
  if (!node) return '';
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(textOf).join('');
  return '';
}

export function remarkAdmonitions() {
  return (tree) => {
    visit(tree, 'containerDirective', (node) => {
      if (!names.has(node.name)) return;

      let label = '';
      const head = node.children?.[0];

      if (head && head.type === 'containerDirectiveLabel') {
        label = textOf(head).trim();
        node.children.shift();
      }

      const data = node.data || (node.data = {});
      data.hName = 'div';
      data.hProperties = { className: ['admonition', `admonition-${node.name}`] };

      if (node.name !== 'code-group') {
        node.children.unshift({
          type: 'paragraph',
          data: { hName: 'p', hProperties: { className: ['admonition-title'] } },
          children: [{ type: 'text', value: label || titles[node.name] || '' }],
        });
      }
    });
  };
}
