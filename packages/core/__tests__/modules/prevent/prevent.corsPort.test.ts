import { IPreventCheckData, PreventCheck } from '../../../src/defs';
import { Prevent } from '../../../src/modules/Prevent';

const prevent = new Prevent(false);
let check: PreventCheck;
const el = document.createElement('a');
const start = window.location.href;

beforeEach(() => {
  check = jest.fn(data => prevent.tests.get('corsPort')(data));
  [].slice.call(el.attributes).forEach(attr => el.removeAttribute(attr.name));
});

afterEach(() => {
  window.history.replaceState(null, '', start);
});

it('pass', () => {
  el.href = 'http://localhost';

  check({ el } as IPreventCheckData);

  expect(check).toHaveReturnedWith(false);
});

it('allows same-origin links to and from paths containing a colon and digits', () => {
  el.href = '/blog/tag:2013';
  expect(check({ el } as IPreventCheckData)).toBe(false);

  window.history.replaceState(null, '', el.href);
  el.href = '/blog';
  expect(check({ el } as IPreventCheckData)).toBe(false);
});

it('prevent with different port', () => {
  el.href = 'https://localhost:8888';

  check({ el } as IPreventCheckData);

  expect(check).toHaveReturnedWith(true);
});

it('prevents a different port even if it matches digits in the current path', () => {
  window.history.replaceState(null, '', '/blog/tag:8443');
  el.href = 'http://localhost:8443/blog';
  expect(check({ el } as IPreventCheckData)).toBe(true);
});
