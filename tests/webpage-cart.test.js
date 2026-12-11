const fs = require('fs');
const path = require('path');
const vm = require('vm');

function createElementMock(id) {
  const listeners = {};
  const element = {
    id,
    style: {},
    textContent: '',
    classList: {
      add() {},
      remove() {},
      contains() { return false; }
    },
    setAttribute() {},
    getAttribute() { return null; },
    addEventListener(type, handler) { listeners[type] = handler; },
    dispatchEvent(type) { if (listeners[type]) listeners[type]({ target: element, preventDefault() {}, stopPropagation() {} }); },
    closest() { return { querySelector: () => ({ src: 'https://example.com/product.png' }) }; },
    querySelector() { return { src: 'https://example.com/product.png' }; },
    appendChild() {},
    innerHTML: ''
  };
  return element;
}

const elements = new Map();
function getElementById(id) {
  if (!elements.has(id)) elements.set(id, createElementMock(id));
  return elements.get(id);
}

function querySelector(selector) {
  if (selector === '.cart-digits') return getElementById('cart-digits');
  if (selector === '.cart-box') return getElementById('cart-box');
  if (selector === '.cart-items') return getElementById('cart-items');
  if (selector === '.cart-box') return getElementById('cart-box');
  if (selector === '.LS-box img') return null;
  if (selector === '.carousel-wrapper') return null;
  if (selector === '#text') return null;
  if (selector === '.cart-digits') return getElementById('cart-digits');
  return null;
}

const sharedAddCartButton = createElementMock('add-cart');
function querySelectorAll(selector) {
  if (selector === '.reveal') return [];
  if (selector === '.add-cart') return [sharedAddCartButton];
  if (selector === 'header a') return [];
  if (selector === '.carousel-wrapper') return [];
  return [];
}

const documentMock = {
  addEventListener(type, handler) {
    if (type === 'DOMContentLoaded') handler();
  },
  getElementById,
  querySelector,
  querySelectorAll,
  body: createElementMock('body'),
  createElement: () => createElementMock('created')
};

const windowMock = {
  addEventListener() {},
  location: { pathname: '/2-shop.html' },
  navigator: { userAgent: 'Mozilla/5.0' },
  opera: '',
  removeFromCart() {}
};

const storage = {};
const localStorageMock = {
  getItem(key) { return storage[key] || null; },
  setItem(key, value) { storage[key] = value; }
};

const consoleMock = console;

const context = {
  window: windowMock,
  document: documentMock,
  localStorage: localStorageMock,
  console: consoleMock,
  navigator: windowMock.navigator,
  IntersectionObserver: class {
    constructor(callback) {
      this.callback = callback;
    }
    observe(target) {
      if (!target) throw new Error('observe called without element');
      this.callback([{ isIntersecting: true, target }]);
    }
    unobserve() {}
    disconnect() {}
  },
  setTimeout,
  clearTimeout,
  alert() {},
  fetch: async () => ({ blob: async () => new Blob(['x']) }),
  Blob,
  JSZip: class {},
  saveAs() {},
  Event: function Event() {}
};

context.window.document = documentMock;
context.window.localStorage = localStorageMock;
context.window.console = consoleMock;

const script = fs.readFileSync(path.join(__dirname, '..', 'js', 'webpage.js'), 'utf8');

try {
  vm.createContext(context);
  vm.runInContext(script, context);

  const addButton = querySelectorAll('.add-cart')[0];
  addButton.dispatchEvent('click');
  const savedCart = JSON.parse(localStorageMock.getItem('cart') || '[]');

  if (!Array.isArray(savedCart) || savedCart.length !== 1) {
    throw new Error('cart was not updated after clicking add button');
  }

  console.log('PASS');
} catch (error) {
  console.error('FAIL');
  console.error(error && error.stack ? error.stack : error);
  process.exit(1);
}
