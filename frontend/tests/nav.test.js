const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const script = readFileSync(`${__dirname}/../scripts/nav.js`, 'utf8');

function setup(fetch, hideSignOut = false) {
    const elements = new Map();
    const errors = [];
    const location = { href: '/account' };
    let Nav;
    let focused = null;

    class FakeHTMLElement {
        set innerHTML(markup) {
            for (const match of markup.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)) {
                const id = match[1];
                elements.set(id, {
                    hidden: /\bhidden\b/.test(match[0]),
                    disabled: false,
                    listeners: {},
                    addEventListener(event, handler) { this.listeners[event] = handler; },
                    focus() { focused = id; },
                    remove() { elements.delete(id); }
                });
            }
        }

        querySelector(selector) {
            return elements.get(selector.slice(1)) ?? null;
        }

        hasAttribute(name) {
            return name === 'hide-sign-out' && hideSignOut;
        }
    }

    vm.runInNewContext(script, {
        HTMLElement: FakeHTMLElement,
        customElements: { define(name, element) { Nav = element; } },
        window: { location },
        console: { error: error => errors.push(error) },
        fetch
    });
    const nav = new Nav();
    nav.connectedCallback();
    return { elements, errors, location, focused: () => focused };
}

test('server failure shows the overlay and retry succeeds without flashing', async () => {
    let resolveRetry;
    const requests = [];
    const { elements, errors, location, focused } = setup((url, options) => {
        requests.push({ url, options });
        if (requests.length === 1) {
            return Promise.resolve({ ok: false, status: 503 });
        }
        return new Promise(resolve => { resolveRetry = resolve; });
    });
    const signOut = elements.get('sign-out-button');
    const retry = elements.get('retry-sign-out');
    const overlay = elements.get('sign-out-error');

    await signOut.listeners.click();
    assert.equal(overlay.hidden, false);
    assert.equal(location.href, '/account');
    assert.equal(focused(), 'retry-sign-out');
    assert.equal(errors.length, 1);

    const pending = retry.listeners.click();
    assert.equal(overlay.hidden, false);
    assert.equal(retry.disabled, true);
    assert.equal(signOut.disabled, true);
    await retry.listeners.click();
    assert.equal(requests.length, 2);
    assert.equal(requests[1].url, '/auth/session/logout');
    assert.equal(requests[1].options.method, 'POST');

    resolveRetry({ ok: true, status: 204 });
    await pending;
    assert.equal(location.href, '/login');
});

test('network failures and failed retries keep the overlay open and retryable', async () => {
    const networkError = new Error('Network unavailable');
    const { elements, errors, location } = setup(async () => { throw networkError; });
    const signOut = elements.get('sign-out-button');
    const retry = elements.get('retry-sign-out');
    const overlay = elements.get('sign-out-error');

    await signOut.listeners.click();
    assert.equal(overlay.hidden, false);
    assert.equal(retry.disabled, false);
    await retry.listeners.click();
    assert.equal(overlay.hidden, false);
    assert.equal(retry.disabled, false);
    assert.equal(signOut.disabled, false);
    assert.equal(location.href, '/account');
    assert.deepEqual(errors, [networkError, networkError]);
});

test('successful sign-out redirects without showing an error', async () => {
    const { elements, location } = setup(async () => ({ ok: true, status: 204 }));

    await elements.get('sign-out-button').listeners.click();

    assert.equal(location.href, '/login');
    assert.equal(elements.get('sign-out-error').hidden, true);
});

test('the login navigation omits the sign-out button', () => {
    const { elements } = setup(() => { throw new Error('Unexpected request'); }, true);

    assert.equal(elements.has('sign-out-button'), false);
});
