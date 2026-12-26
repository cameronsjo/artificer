import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Alert,
  ButtonGroup,
  ListGroup,
  ListGroupItem,
  Button,
  Tabs,
  Listbox,
  Menu,
  Tree,
} from '../../dist/react/index.js';

const h = React.createElement;

test('Alert, ButtonGroup, ListGroup emit canonical Artificer classes', () => {
  const alertHtml = renderToStaticMarkup(h(Alert, { tier: 'urgent', title: 'Disk full' }, 'Free 2 GB to continue.'));
  assert.match(alertHtml, /class="alert alert--urgent"/);
  assert.match(alertHtml, /role="alert"/);
  assert.match(alertHtml, /class="alert__title"/);

  const bgHtml = renderToStaticMarkup(
    h(ButtonGroup, { label: 'View' }, h(Button, null, 'List'), h(Button, null, 'Grid')),
  );
  assert.match(bgHtml, /class="btn-group"/);
  assert.match(bgHtml, /role="group"/);

  const lgHtml = renderToStaticMarkup(
    h(ListGroup, null, h(ListGroupItem, { active: true }, 'Alpha'), h(ListGroupItem, null, 'Beta')),
  );
  assert.match(lgHtml, /class="list-group"/);
  assert.match(lgHtml, /class="list-group__item list-group__item--active"/);
});

test('Tabs renders APG tablist/tab/tabpanel roles and hidden inactive panels', () => {
  const html = renderToStaticMarkup(
    h(Tabs, {
      label: 'Views',
      items: [
        { id: 'a', label: 'Overview', content: 'A' },
        { id: 'b', label: 'Logs', content: 'B' },
      ],
    }),
  );
  assert.match(html, /role="tablist"/);
  assert.match(html, /role="tab"/);
  assert.match(html, /aria-selected="true"/);
  assert.match(html, /role="tabpanel"[^>]*hidden=""/);
});

test('Listbox and Menu render canonical roles and classes', () => {
  const lb = renderToStaticMarkup(
    h(Listbox, {
      label: 'Environments',
      selectedId: 'prod',
      items: [
        { id: 'dev', label: 'Dev' },
        { id: 'prod', label: 'Prod' },
      ],
    }),
  );
  assert.match(lb, /role="listbox"/);
  assert.match(lb, /class="listbox__option"/);
  assert.match(lb, /aria-selected="true"/);

  const menu = renderToStaticMarkup(
    h(Menu, {
      label: 'Actions',
      items: [{ id: 'del', label: 'Delete', danger: true }],
    }),
  );
  assert.match(menu, /role="menu"/);
  assert.match(menu, /class="menu__option menu__option--danger"/);
});

test('Tree renders APG tree/treeitem/group roles with expanded children', () => {
  const html = renderToStaticMarkup(
    h(Tree, {
      label: 'Files',
      defaultExpandedIds: ['src'],
      selectedId: 'index',
      nodes: [
        { id: 'src', label: 'src', children: [{ id: 'index', label: 'index.ts' }] },
      ],
    }),
  );
  assert.match(html, /role="tree"/);
  assert.match(html, /role="treeitem"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /role="group"/);
  assert.match(html, /aria-selected="true"/);
});

// ─── forwardRef (#605) ──────────────────────────────────────────────────
//
// No DOM in this suite (SSR only), so React never attaches the ref. Instead
// we run each component's forwardRef render inside a real SSR render (hooks
// need a dispatcher), unwrap any forwardRef layers (Menu → Listbox), and
// assert the host element it returns as its ROOT carries the caller's ref.

const FORWARD_REF = Symbol.for('react.forward_ref');

function rootElementFor(Comp, props, ref) {
  let root;
  function Probe() {
    let el = h(Comp, props);
    let r = ref;
    while (typeof el.type === 'object' && el.type?.$$typeof === FORWARD_REF) {
      const { ref: inner, ...rest } = el.props;
      el = el.type.render(rest, inner ?? r);
      r = undefined;
    }
    root = el;
    return el;
  }
  const html = renderToStaticMarkup(h(Probe));
  return { root, html };
}

const refFixtures = [
  ['Tabs', Tabs, { label: 'Views', items: [{ id: 'a', label: 'A', content: 'a' }], className: 'tabs-root' }, 'div', /^<div class="tabs-root"><div class="tabs" role="tablist"/],
  ['Listbox', Listbox, { label: 'Envs', items: [{ id: 'dev', label: 'Dev' }] }, 'div', /^<div role="listbox"/],
  ['Menu', Menu, { label: 'Actions', items: [{ id: 'x', label: 'Delete' }] }, 'div', /^<div role="menu"/],
  ['Tree', Tree, { label: 'Files', nodes: [{ id: 'f', label: 'file.txt' }] }, 'ul', /^<ul role="tree"/],
];

for (const [name, Comp, props, tag, rootMarkup] of refFixtures) {
  test(`${name} forwards its ref to the root <${tag}> (#605)`, () => {
    assert.equal(Comp.$$typeof, FORWARD_REF, `${name} should use React.forwardRef`);
    const ref = React.createRef();
    const { root, html } = rootElementFor(Comp, props, ref);
    assert.equal(root.type, tag, `${name} root element should be <${tag}>`);
    assert.equal(root.props.ref, ref, `${name} should attach the forwarded ref to its root <${tag}>`);
    assert.match(html, rootMarkup);
  });
}
