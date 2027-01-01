// ==UserScript==
// @name         Enter Turbo
// @namespace    enter-turbo
// @version      2.2
// @description  Escolha a quantidade no menu e clique no campo: dispara vários Enter
// @match        *://*/*
// @icon         data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='2' y='2' width='60' height='60' rx='12' fill='%2317324d' stroke='white' stroke-width='3'/%3E%3Cpath d='M22 14h26a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4h4V18a4 4 0 0 1 4-4z' fill='none' stroke='white' stroke-width='3.5' stroke-linejoin='round'/%3E%3Ctext x='24' y='27' fill='white' font-family='system-ui,sans-serif' font-size='10' font-weight='700'%3EEnter%3C/text%3E%3Cpath d='M44 31v9H23M29 35l-6 5 6 5' fill='none' stroke='white' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Enter-turbo-user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Enter-turbo-user.js
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// @author       PAULO PACHECO
// ==/UserScript==

(() => {
  'use strict';
  const TOPO = window === window.top;
  let aviso = () => {};

  // Elemento realmente focado (inclusive dentro de shadow DOM)
  const focado = () => {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el;
  };

  function darEnter(el) {
    const op = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13,
                 bubbles: true, cancelable: true, composed: true };
    let livre = el.dispatchEvent(new KeyboardEvent('keydown', op));
    if (livre) livre = el.dispatchEvent(new KeyboardEvent('keypress', { ...op, charCode: 13 }));
    // Enter por script não executa a ação nativa, então ela é feita aqui
    if (livre) {
      if (el.tagName === 'TEXTAREA') document.execCommand('insertLineBreak');
      else if (el.isContentEditable) document.execCommand('insertParagraph');
      else if (el.tagName === 'INPUT' && el.form) {
        const b = el.form.querySelector('[type=submit], [type=image], button:not([type])');
        b ? b.click() : el.form.requestSubmit();
      } else if (el.tagName === 'BUTTON' || el.tagName === 'A') el.click();
    }
    el.dispatchEvent(new KeyboardEvent('keyup', op));
  }

  // Cede a vez ao navegador sem a espera mínima de 4 ms do setTimeout
  const respiro = () => new Promise(r => {
    const c = new MessageChannel();
    c.port1.onmessage = () => r();
    c.port2.postMessage(0);
  });

  async function disparar({ qtd, pausa }) {
    const inicio = Date.now();
    for (let i = 0; i < qtd; i++) {
      if (GM_getValue('parar', 0) >= inicio) break;
      const el = focado();            // segue o cursor se o site pular de campo
      if (!el || el === document.body) break;
      darEnter(el);
      await (pausa > 0 ? new Promise(r => setTimeout(r, pausa)) : respiro());
    }
  }

  // Clique no campo depois de escolher no menu = dispara (funciona em iframes)
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    const tarefa = GM_getValue('armado', null);
    if (!tarefa || Date.now() - tarefa.em > 30000) return;
    GM_setValue('armado', null);
    setTimeout(() => disparar(tarefa), 60);
  }, true);

  document.addEventListener('keydown', e => {
    if (e.isTrusted && e.key === 'Escape') {
      GM_setValue('armado', null);
      GM_setValue('parar', Date.now());
      aviso('Parado');
    }
  }, true);

  if (!TOPO) return;
  GM_setValue('armado', null);

  // ---------- Comandos no menu do Violentmonkey ----------
  aviso = texto => {
    const d = document.createElement('div');
    d.textContent = texto;
    d.style.cssText = 'position:fixed;z-index:2147483647;top:12px;left:50%;transform:translateX(-50%);' +
      'background:#17324d;color:#fff;padding:8px 14px;border-radius:8px;' +
      'font:14px system-ui,sans-serif;pointer-events:none';
    document.documentElement.appendChild(d);
    setTimeout(() => d.remove(), 3000);
  };

  function perguntar(mensagem, chave, padrao, min, max) {
    const r = prompt(mensagem, GM_getValue(chave, padrao));
    if (r === null) return null;            // cancelou
    const n = Math.min(max, Math.max(min, parseInt(r, 10) || padrao));
    GM_setValue(chave, n);
    return n;
  }

  GM_registerMenuCommand('⏎ Dar vários Enter', () => {
    const qtd = perguntar('Quantos Enter?', 'qtd', 10, 1, 10000);
    if (qtd === null) return;
    GM_setValue('armado', { qtd, pausa: GM_getValue('pausa', 0), em: Date.now() });
    aviso('Clique no campo onde o cursor deve ficar (Esc cancela)');
  });

  GM_registerMenuCommand('⏱ Ajustar pausa (ms)', () => {
    perguntar('Pausa entre os Enter, em milissegundos (0 = máximo):', 'pausa', 0, 0, 5000);
  });
})();
