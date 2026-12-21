// Start connection setup while the application modules are still downloading.
export function startupHints({ apiBase = '', base = '/', demo = false } = {}) {
  const tags = [{
    tag: 'link',
    attrs: { rel: 'preload', as: 'image', href: base + 'images/valley-sunset-4k.webp', fetchpriority: 'high' },
    injectTo: 'head',
  }];
  if (demo || !apiBase) return tags;
  let url;
  try { url = new URL(apiBase); } catch { return tags; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return tags;
  tags.push({ tag: 'link', attrs: { rel: 'preconnect', href: url.origin, crossorigin: 'anonymous' }, injectTo: 'head-prepend' });
  const endpoint = JSON.stringify(url.href.replace(/\/$/, '') + '/api/live').replace(/</g, '\\u003c');
  tags.push({
    tag: 'script', injectTo: 'head',
    children: '(function(){if(document.visibilityState==="hidden")return;var c=new AbortController(),t=setTimeout(function(){c.abort()},60000);return fetch(' + endpoint + ',{mode:"no-cors",credentials:"omit",cache:"no-store",signal:c.signal}).catch(function(){}).finally(function(){clearTimeout(t)})})();',
  });
  return tags;
}
