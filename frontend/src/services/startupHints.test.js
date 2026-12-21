import { expect, it, vi } from 'vitest';
import { runInNewContext } from 'node:vm';
import { startupHints } from '../../build/startupHints';

it('warms only the lightweight liveness endpoint before app startup without consuming API quota', async () => {
  const tags = startupHints({ apiBase: 'https://api.example.test/', base: '/Tripseek-AI/' });
  expect(tags.find(t => t.attrs?.rel === 'preload').attrs.href).toBe('/Tripseek-AI/images/valley-sunset-4k.webp');
  expect(tags.find(t => t.attrs?.rel === 'preconnect').attrs.href).toBe('https://api.example.test');
  const fetch = vi.fn().mockRejectedValue(new Error('offline'));
  const clearTimeout = vi.fn();
  const script = tags.find(t => t.tag === 'script').children;
  await runInNewContext(script, { document: { visibilityState: 'visible' }, fetch, AbortController, setTimeout: () => 1, clearTimeout });
  expect(fetch).toHaveBeenCalledExactlyOnceWith('https://api.example.test/api/live', expect.objectContaining({ mode: 'no-cors', credentials: 'omit' }));
  expect(clearTimeout).toHaveBeenCalledWith(1);
  fetch.mockClear();
  runInNewContext(script, { document: { visibilityState: 'hidden' }, fetch });
  expect(fetch).not.toHaveBeenCalled();
});
it('does not contact a backend in demo mode or without a valid backend URL', () => {
  for (const options of [{demo:true,apiBase:'https://api.example.test'}, {}, {apiBase:'javascript:alert(1)'}, {apiBase:'https://user:secret@api.example.test'}]) {
    expect(startupHints(options).some(t => t.tag === 'script')).toBe(false);
  }
});
