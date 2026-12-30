/* A Gathering of Flowers: optional, consent-first readership statistics. */
(() => {
  'use strict';
  const id = 'G-01HRCN0JZF';
  const key = 'agof-analytics-choice-v1';
  const path = '/a-gathering-of-flowers/';
  const disable = 'ga-disable-' + id;
  let choice = null;
  let started = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  window[disable] = choice !== 'allow';

  function startAnalytics() {
    if (started || choice !== 'allow') return;
    started = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('set', {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_path: path, cookie_prefix: 'agof', cookie_expires: 7776000,
      cookie_update: false
    });
    gtag('config', id);
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(tag);
  }

  function stopAnalytics() {
    window[disable] = true;
    if (started && window.gtag) {
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (/^agof_?_*ga(?:_|$)/.test(name)) {
        const expiration = name + '=; Max-Age=0; Path=' + path + '; SameSite=Lax; Secure';
        document.cookie = expiration;
        document.cookie = expiration + '; Domain=' + location.hostname;
      }
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    #agof-privacy-banner { position: fixed; bottom: 14px; left: 50%; transform: translateX(-50%); z-index: 10000; width: min(680px, calc(100% - 28px)); max-height: calc(100vh - 28px); overflow: auto; padding: 18px 22px; color: #392b21; background: #faf6eb; border: 1px solid #cbbda3; border-radius: 5px; box-shadow: 0 4px 20px #392b2126; font: 16px/1.5 Georgia, 'Times New Roman', serif; text-align: left; }
    #agof-privacy-banner[hidden] { display: none !important; }
    #agof-privacy-banner p { font: inherit; margin: 7px 0 12px; }
    #agof-privacy-banner strong { color: #30465c; font-size: 18px; }
    #agof-privacy-banner a { color: #30465c; text-decoration: underline; }
    #agof-privacy-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    #agof-privacy-actions button { font: bold 15px/1.4 Georgia, serif; padding: 9px 14px; background: #30465c; color: #fff; border: 1px solid #30465c; border-radius: 3px; cursor: pointer; }
    #agof-privacy-settings { font: 14px/1.5 Georgia, serif; color: #30465c; background: transparent; border: 0; padding: 5px; text-decoration: underline; cursor: pointer; }
    #agof-privacy-banner button:focus-visible, #agof-privacy-settings:focus-visible { outline: 2px solid #800020; outline-offset: 3px; }
  `;
  document.head.appendChild(style);

  const banner = document.createElement('section');
  banner.id = 'agof-privacy-banner';
  banner.setAttribute('aria-label', 'Optional readership analytics');
  banner.hidden = choice === 'allow' || choice === 'decline';
  banner.innerHTML = '<strong>Privacy &amp; readership</strong><p>With your permission, Google Analytics uses cookies to measure visits, pages read and approximate location. Advertising features are disabled. You can enjoy every flower without analytics, and change your choice at any time. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy information</a>.</p><div id="agof-privacy-actions"><button type="button" data-choice="allow">Allow analytics</button><button type="button" data-choice="decline">Decline analytics</button></div>';
  document.body.appendChild(banner);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.id = 'agof-privacy-settings';
  settings.textContent = 'Privacy choices';
  const footer = document.querySelector('footer');
  if (footer) footer.append(document.createElement('br'), settings);
  else document.body.appendChild(settings);
  settings.addEventListener('click', () => {
    banner.hidden = false;
    banner.querySelector('button').focus();
  });
  banner.querySelectorAll('button[data-choice]').forEach(button => {
    button.addEventListener('click', () => {
      choice = button.dataset.choice;
      try { localStorage.setItem(key, choice); } catch (_) {}
      banner.hidden = true;
      if (choice === 'allow') {
        if (started) {
          window[disable] = false;
          window.gtag('consent', 'update', { analytics_storage: 'granted' });
        } else startAnalytics();
      } else stopAnalytics();
      settings.focus({ preventScroll: true });
    });
  });
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    choice = event.newValue;
    if (choice !== 'allow') stopAnalytics();
    banner.hidden = choice === 'allow' || choice === 'decline';
  });
  if (choice === 'allow') startAnalytics();
})();
