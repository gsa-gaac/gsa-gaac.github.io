(() => {
 'use strict';

 const integration = document.currentScript;
 const site = integration.dataset.goatcounterSite;
 if (!site || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(site)) return;

 const base = 'https://' + site + '.goatcounter.com';
 const counter = document.querySelector('#guide-visit-counter');
 const video = document.querySelector('#explainer');
 const clickEvents = [
  ['[data-route], [data-help-route]', 'contact-finder', 'Contact finder used'],
  ['[data-office]', 'role-chart', 'Role selected'],
  ['#question-list .question-card:not([open]) > summary', 'question-open', 'Question opened'],
  ['a[href$=".pdf"], a[href*=".pdf#"], a[href*=".pdf?"], a[download]', 'download-link', 'Download or PDF link clicked'],
  ['.route-contact a[href^="https:"], .official-link, #question-list a[target="_blank"]', 'resource-link', 'Resource link clicked']
 ];

 function referralSource() {
  if (new URLSearchParams(location.search).get('utm_source') === 'myumbc') return 'myUMBC';
  if (!document.referrer) return '';
  const referrer = new URL(document.referrer);
  return referrer.origin === location.origin || !['http:', 'https:'].includes(referrer.protocol)
   ? '' : referrer.origin;
 }

 // The guide has a single page. Keep search and concern selections out of analytics.
 window.goatcounter = {
  no_onload: true,
  endpoint: base + '/count',
  path: '/',
  referrer: referralSource
 };

 async function showVisitorCount() {
  try {
   const response = await fetch(base + '/counter/' + encodeURIComponent('/') + '.json', {
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
   });
   if (!response.ok && response.status !== 404) return;
   const { count } = await response.json();
   if (typeof count !== 'string' || !/^[0-9][0-9,\s]*$/.test(count)) return;
   counter.querySelector('strong').textContent = count;
   counter.hidden = false;
  } catch {
   // The guide works independently when the analytics endpoint is unreachable.
  }
 }

 const tracker = document.createElement('script');
 tracker.src = 'https://gc.zgo.at/count.js';
 tracker.async = true;
 tracker.referrerPolicy = 'no-referrer';
 tracker.addEventListener('load', () => {
  const { count, get_data: getData } = window.goatcounter;
  if (typeof count !== 'function' || typeof getData !== 'function') return;
  window.goatcounter.get_data = (values) => {
   const data = getData(values);
   delete data.q;
   return data;
  };
  const track = (path, title) => count({ path, title, event: true, no_session: true, referrer: () => '' });
  count({ path: '/', title: 'GAAC guide' });
  showVisitorCount();
  document.addEventListener('click', event => {
   if (!(event.target instanceof Element)) return;
   const match = clickEvents.find(([selector]) => event.target.closest(selector));
   if (match) track(match[1], match[2]);
  }, { capture: true });
  video.addEventListener('play', () => track('video-start', 'Video started'), { once: true });
 }, { once: true });
 document.head.append(tracker);
})();
