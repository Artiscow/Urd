/**
 * The smallest document the block render tests need: elements that keep their children, text, classes, attributes and listeners, with no layout and no parsing.
 */

/** A plain text node, as document.createTextNode gives. */
class StubText {
  constructor(text) {
    this.textContent = String(text);
  }
}

export class StubElement {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.parent = null;
    this.className = '';
    this.hidden = false;
    this.isConnected = true;
    this.ownText = '';
    this.attributes = {};
    this.dataset = {};
    this.value = '';
    this.listeners = {};
    this.style = { setProperty(name, value) { this[name] = value; }, removeProperty(name) { delete this[name]; } };
    const names = () => this.className.split(' ').filter(Boolean);
    this.classList = {
      contains: (name) => names().includes(name),
      add: (...more) => { this.className = [...new Set([...names(), ...more])].join(' '); },
      remove: (...gone) => { this.className = names().filter((name) => !gone.includes(name)).join(' '); },
      toggle: (name, on = !names().includes(name)) => this.classList[on ? 'add' : 'remove'](name),
    };
  }

  get textContent() { return this.ownText + this.children.map((c) => c.textContent).join(''); }

  set textContent(value) {
    this.children = [];
    this.ownText = value == null ? '' : String(value);
  }

  get firstChild() { return this.children[0] ?? null; }

  get lastChild() { return this.children.at(-1) ?? null; }

  get childElementCount() { return this.children.filter((c) => c instanceof StubElement).length; }

  appendChild(child) {
    child.parent = this;
    this.children.push(child);
    return child;
  }

  append(...children) { for (const child of children) this.appendChild(typeof child === 'string' ? new StubText(child) : child); }

  prepend(child) {
    child.parent = this;
    this.children.unshift(child);
  }

  replaceChildren(...children) {
    this.textContent = '';
    this.append(...children);
  }

  removeAttribute(name) { delete this.attributes[name]; }

  setAttribute(name, value) { this.attributes[name] = String(value); }

  getAttribute(name) { return this.attributes[name] ?? null; }

  addEventListener(type, fn) { this.listeners[type] = fn; }

  closest() { return null; }

  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }

  /** The elements under this one with a class: `.name` is the only selector the stub knows. */
  querySelectorAll(selector) {
    const name = selector.slice(1);
    const below = this.children.filter((c) => c instanceof StubElement);
    return below.flatMap((c) => [...(c.classList.contains(name) ? [c] : []), ...c.querySelectorAll(selector)]);
  }
}

/** The stub's document object. */
export const stubDocument = () => ({
  createElement: (tag) => new StubElement(tag),
  createElementNS: (_, tag) => new StubElement(tag),
  createTextNode: (text) => new StubText(text),
  addEventListener() {},
});

/**
 * Puts globals in place for a render; the returned function takes them away again.
 * @param {Record<string, unknown>} globals
 */
export function holdGlobals(globals) {
  const before = new Map(Object.keys(globals).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  return () => {
    for (const [name, descriptor] of before) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  };
}
