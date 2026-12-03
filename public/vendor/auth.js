/**
 * MailCheck Admin API Authentication Helper
 * Ensures all browser fetch requests to /api/* include the required x-api-key header.
 */
(function() {
  let promptCancelledThisLoad = false;

  function getApiKey() {
    let key = localStorage.getItem('mailcheck_api_key');
    if (!key && !promptCancelledThisLoad) {
      key = prompt('Enter MailCheck Admin API Key (found in data/.admin_key or your .env file):');
      if (key && key.trim()) {
        key = key.trim();
        localStorage.setItem('mailcheck_api_key', key);
      } else {
        promptCancelledThisLoad = true;
      }
    }
    return key || '';
  }

  function setApiKeyHeader(init, key) {
    init.headers = init.headers || {};
    if (init.headers instanceof Headers) {
      if (!init.headers.has('x-api-key') && !init.headers.has('Authorization')) {
        init.headers.set('x-api-key', key);
      }
    } else if (Array.isArray(init.headers)) {
      init.headers.push(['x-api-key', key]);
    } else {
      if (!init.headers['x-api-key'] && !init.headers['Authorization']) {
        init.headers['x-api-key'] = key;
      }
    }
  }

  const originalFetch = window.fetch;
  window.fetch = async function(resource, init = {}) {
    if (typeof resource === 'string' && resource.startsWith('/api/')) {
      setApiKeyHeader(init, getApiKey());
    }

    const res = await originalFetch(resource, init);

    // If 401 Unauthorized, prompt user once to re-enter key
    if (res.status === 401 && typeof resource === 'string' && resource.startsWith('/api/') && !promptCancelledThisLoad) {
      localStorage.removeItem('mailcheck_api_key');
      const retryKey = prompt('Invalid API Key. Please re-enter your MailCheck Admin API Key:');
      if (retryKey && retryKey.trim()) {
        const clean = retryKey.trim();
        localStorage.setItem('mailcheck_api_key', clean);
        if (init.headers instanceof Headers) {
          init.headers.set('x-api-key', clean);
        } else if (Array.isArray(init.headers)) {
          init.headers.push(['x-api-key', clean]);
        } else {
          init.headers['x-api-key'] = clean;
        }
        return originalFetch(resource, init);
      } else {
        promptCancelledThisLoad = true;
      }
    }

    return res;
  };

  // 6.2 HTML escaping helper for dashboard templates
  window.escapeHtml = function(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
})();
