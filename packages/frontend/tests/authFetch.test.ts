import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AUTH_LOGIN_HREF,
  AUTH_LOGOUT_HREF,
  beginLoginRedirect,
  buildLoginHref,
  clearLoginRedirect,
  createAuthAwareFetch,
} from '../src/authFetch';
import { parseAuthErrorReason } from '../src/authStatusSearch';

describe('buildLoginHref', () => {
  it('defaults return_to to the UI base path', () => {
    const href = buildLoginHref();
    assert.equal(href.startsWith(`${AUTH_LOGIN_HREF}?`), true);
    assert.equal(new URL(href, 'http://example.test').searchParams.get('return_to'), '/');
  });

  it('encodes an explicit return_to path', () => {
    const href = buildLoginHref('/trueforge/sessions/abc');
    assert.equal(new URL(href, 'http://example.test').searchParams.get('return_to'), '/trueforge/sessions/abc');
  });
});

describe('beginLoginRedirect', () => {
  it('starts login once per stored flag', () => {
    const storage = memoryStorage();
    assert.equal(beginLoginRedirect(storage), true);
    assert.equal(beginLoginRedirect(storage), false);
    clearLoginRedirect(storage);
    assert.equal(beginLoginRedirect(storage), true);
  });
});

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const values = new Map<string, string>();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: key => {
      values.delete(key);
    },
  };
}

describe('createAuthAwareFetch', () => {
  it('passes through non-401 responses', async () => {
    const wrapped = createAuthAwareFetch(async () => new Response('ok', { status: 200 }));
    const response = await wrapped('/api/v1/models');
    assert.equal(response.status, 200);
  });

  it('does not redirect on 401 when window is undefined', async () => {
    const wrapped = createAuthAwareFetch(async () => new Response('nope', { status: 401 }));
    const response = await wrapped('/api/v1/models');
    assert.equal(response.status, 401);
  });

  it('redirects once on 401 and does not return the failing response', async () => {
    const originalWindow = globalThis.window;
    const assigns: string[] = [];
    // Minimal browser stub for the redirect path.
    (globalThis as { window: Window }).window = {
      location: {
        pathname: '/sessions/abc',
        search: '?tab=1',
        assign: (href: string) => {
          assigns.push(href);
        },
      },
    } as Window;

    const expectedLogin = buildLoginHref('/sessions/abc?tab=1');

    try {
      const wrapped = createAuthAwareFetch(async () => new Response('nope', { status: 401 }));
      let settled = false;
      void wrapped('/api/v1/models').then(() => {
        settled = true;
      });
      await new Promise(resolve => setTimeout(resolve, 20));
      assert.deepEqual(assigns, [expectedLogin]);
      assert.equal(settled, false);
      // Second 401 must not double-redirect.
      void wrapped('/api/v1/models');
      await new Promise(resolve => setTimeout(resolve, 20));
      assert.deepEqual(assigns, [expectedLogin]);
    } finally {
      if (originalWindow === undefined) {
        // node --test has no window by default
        Reflect.deleteProperty(globalThis, 'window');
      } else {
        (globalThis as { window: Window }).window = originalWindow;
      }
    }
  });

  it('exports browser auth entry paths', () => {
    assert.equal(AUTH_LOGIN_HREF, '/api/v1/auth/login');
    assert.equal(AUTH_LOGOUT_HREF, '/api/v1/auth/logout');
  });
});

describe('auth status landings', () => {
  it('reads error reason for sign-in failures', () => {
    assert.equal(parseAuthErrorReason('?error=access_denied'), 'access_denied');
    assert.equal(parseAuthErrorReason('?other=1'), null);
  });
});
