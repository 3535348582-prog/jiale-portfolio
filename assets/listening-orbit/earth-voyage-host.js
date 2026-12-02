// Load this file with <script defer> beside earth-voyage.html.
(() => {
  'use strict';
  const open = document.getElementById('voyageOpen');
  const panel = document.getElementById('voyagePanel');
  const status = panel.querySelector('[role="status"]');
  const back = panel.querySelector('.voyage-close');
  const frameURL = new URL(document.currentScript.dataset.voyageUrl || 'earth-voyage.html', document.currentScript.src);
  if (!/^https?:$/.test(frameURL.protocol)) throw new Error('Unsupported voyage URL');
  frameURL.searchParams.set('embed','1');
  frameURL.searchParams.set('parentOrigin',location.origin);
  frameURL.hash='brake';
  const historyKey = 'jialeEarthVoyage';
  const english = () => document.documentElement.lang.startsWith('en');
  let frame = null;
  let awaitingBack = false;
  let loadTimer = null;

  function closePanel() {
    clearTimeout(loadTimer);
    if (panel.open) panel.close();
    frame?.remove();
    frame = null;
    status.hidden = false;
    back.hidden = false;
    open.focus({preventScroll:true});
  }

  function reveal(child) {
    if(frame !== child) return;
    clearTimeout(loadTimer);
    child.hidden=false;
    status.hidden=true;
    back.hidden=true;
    child.focus();
  }

  function requestClose() {
    if (awaitingBack) return;
    if (history.state?.[historyKey]) {
      awaitingBack = true;
      history.back();
    } else closePanel();
  }

  function showPanel(writeHistory) {
    if (panel.open) return;
    if (writeHistory) {
      history.pushState({...history.state, [historyKey]:true}, '');
    }
    const child = document.createElement('iframe');
    child.title = english() ? 'The Wandering Earth · Chinese interactive voyage' : '流浪地球互动航程';
    child.src = frameURL.href;
    frame = child;
    status.textContent = english() ? 'Loading voyage…' : '正在载入航程…';
    back.textContent = english() ? 'Back to portfolio' : '返回主页';
    status.hidden = false;
    back.hidden = false;
    child.hidden = true;
    const failed = () => {
      if (frame !== child || !child.hidden) return;
      clearTimeout(loadTimer);
      status.textContent = english() ? 'Voyage could not load. Return and try again.' : '航程加载失败，可返回主页再试。';
    };
    const slow = () => {
      if (frame !== child || !child.hidden) return;
      status.textContent = english()
        ? 'Loading the voyage. This may take longer on a slow connection.'
        : '正在载入航程，网络较慢时可能需要稍候。';
    };
    loadTimer = setTimeout(slow, 8000);
    child.addEventListener('error', failed);
    child.addEventListener('load', () => {
      if(frame !== child) return;
      clearTimeout(loadTimer);
      if(frameURL.origin === location.origin){
        try {
          if(typeof child.contentWindow.voyageInspect === 'function'){
            reveal(child); return;
          }
        } catch {}
        failed(); return;
      }
      loadTimer=setTimeout(slow,8000);
    });
    panel.showModal();
    panel.append(child);
  }

  open.addEventListener('click', () => showPanel(true));
  back.addEventListener('click', requestClose);
  panel.addEventListener('cancel', event => {event.preventDefault(); requestClose();});
  window.addEventListener('popstate', () => {
    awaitingBack = false;
    if (history.state?.[historyKey]) showPanel(false);
    else if (panel.open) closePanel();
  });
  window.addEventListener('message', event => {
    if (!panel.open || !frame || event.origin !== frameURL.origin ||
        event.source !== frame.contentWindow) return;
    if(event.data?.type === 'earth-voyage:ready') reveal(frame);
    else if(event.data?.type === 'earth-voyage:close') requestClose();
  });
  if (history.state?.[historyKey]) showPanel(false);
})();
