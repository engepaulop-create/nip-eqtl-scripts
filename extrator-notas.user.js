// ==UserScript==
// @name         Extrator de Notas - SharePoint Equatorial MA 1.7
// @namespace    local.extrator.notas.sharepoint
// @version      1.7
// @description  Extrai Nota CCS ou Nota SGO na lista do SharePoint mantendo ordem e duplicatas.
// @match        https://igneos.sharepoint.com/sites/201011700-Equatorial-MA/*
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/extrator-notas.user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/extrator-notas.user.js
// @grant        GM_setClipboard
// @grant        GM_registerMenuCommand
// @author       PAULO PACHECO
// ==/UserScript==

(function () {
  'use strict';

  const STORAGE_KEY = 'vm_extrator_modo_nota';
  let modoAtual = localStorage.getItem(STORAGE_KEY) === 'SGO' ? 'SGO' : 'CCS';

  function normalizarTexto(s) {
    return (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function extrairDeGradesSharePoint(alvo) {
    const alvoNorm = normalizarTexto(alvo); // "nota ccs" ou "nota sgo"
    const resultados = [];

    // 1) Layout DetailsList / ARIA grid (SharePoint moderno)
    const grids = document.querySelectorAll('[role="grid"], [data-automationid="DetailsList"]');
    for (const grid of grids) {
      const headers = Array.from(grid.querySelectorAll('[role="columnheader"]'));
      const colIdx = headers.findIndex(h => normalizarTexto(h.innerText).includes(alvoNorm));
      if (colIdx === -1) continue;

      const rows = grid.querySelectorAll('[role="row"]');
      for (const row of rows) {
        if (row.querySelector('[role="columnheader"]')) continue;
        const cells = row.querySelectorAll('[role="gridcell"]');
        const cell = cells[colIdx];
        if (!cell) continue;
        const val = (cell.innerText || '').trim();
        if (/^\d+$/.test(val)) resultados.push(val);
      }
    }

    // 2) Fallback para tabelas HTML clássicas
    if (resultados.length === 0) {
      const tables = document.querySelectorAll('table');
      for (const table of tables) {
        const ths = Array.from(table.querySelectorAll('th'));
        const colIdx = ths.findIndex(th => normalizarTexto(th.innerText).includes(alvoNorm));
        if (colIdx === -1) continue;

        const trs = table.querySelectorAll('tr');
        for (const tr of trs) {
          const tds = tr.querySelectorAll('td');
          const cell = tds[colIdx];
          if (!cell) continue;
          const val = (cell.innerText || '').trim();
          if (/^\d+$/.test(val)) resultados.push(val);
        }
      }
    }

    return resultados;
  }

  function extrairDeTextoFallback(modo) {
    const sel = window.getSelection()?.toString() || '';
    const fonte = sel.trim().length > 0 ? sel : (document.body?.innerText || '');
    const linhas = fonte
      .split(/\r?\n/)
      .flatMap(l => l.split(/\t+/))
      .map(t => t.trim())
      .filter(Boolean);

    const idxSgoHeader = linhas.findIndex(l => normalizarTexto(l) === 'nota sgo');
    if (modo === 'SGO' && idxSgoHeader !== -1) {
      return linhas.slice(idxSgoHeader + 1).filter(l => /^\d+$/.test(l));
    }

    const nums = linhas.filter(l => /^\d+$/.test(l));
    if (modo === 'CCS') {
      return nums.filter(n => n.length >= 10);
    }
    return nums.filter(n => n.length > 0 && n.length < 10);
  }

  function extrairNotas(modo) {
    const label = modo === 'SGO' ? 'Nota SGO' : 'Nota CCS';
    const daGrade = extrairDeGradesSharePoint(label);
    if (daGrade.length > 0) return daGrade;
    return extrairDeTextoFallback(modo);
  }

  function copiarTexto(texto) {
    if (typeof GM_setClipboard === 'function') {
      GM_setClipboard(texto, { type: 'text', mimetype: 'text/plain' });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(texto).catch(() => {});
    }
  }

  function alternarModo() {
    modoAtual = modoAtual === 'CCS' ? 'SGO' : 'CCS';
    localStorage.setItem(STORAGE_KEY, modoAtual);
    abrirModal();
  }

  function abrirModal() {
    const existente = document.getElementById('vm-extrator-notas-modal');
    if (existente) existente.remove();

    const tituloModo = modoAtual === 'SGO' ? 'Nota SGO' : 'Nota CCS';
    const notas = extrairNotas(modoAtual);
    const resultado = notas.join('\n');

    const box = document.createElement('div');
    box.id = 'vm-extrator-notas-modal';
    box.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 20px;
      z-index: 2147483647;
      width: 300px;
      background: transparent;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      color: #111827;
      border: 1px solid rgba(17, 24, 39, 0.35);
      border-radius: 10px;
      padding: 12px;
      font-family: monospace;
      font-size: 13px;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
    `;

    const topo = document.createElement('div');
    topo.style.cssText = 'display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 8px;';

    const titulo = document.createElement('div');
    titulo.textContent = `${tituloModo}: ${notas.length}`;
    titulo.style.cssText = 'font-weight: bold; text-shadow: 0 0 6px rgba(255,255,255,0.9);';

    const btnAlternar = document.createElement('button');
    btnAlternar.textContent = modoAtual === 'CCS' ? 'Ver Nota SGO' : 'Ver Nota CCS';
    btnAlternar.style.cssText = `
      padding: 4px 8px;
      cursor: pointer;
      background: rgba(15, 118, 110, 0.85);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.45);
      border-radius: 6px;
      font-size: 12px;
      font-weight: bold;
    `;
    btnAlternar.onclick = () => alternarModo();

    topo.append(titulo, btnAlternar);

    const textarea = document.createElement('textarea');
    textarea.value = resultado;
    textarea.readOnly = true;
    textarea.style.cssText = `
      width: 100%;
      height: 190px;
      box-sizing: border-box;
      background: transparent;
      color: #064e3b;
      border: 1px solid rgba(17, 24, 39, 0.35);
      border-radius: 6px;
      padding: 8px;
      resize: vertical;
      font-family: monospace;
      font-size: 13px;
      font-weight: 600;
      text-shadow: 0 0 6px rgba(255, 255, 255, 0.92);
    `;

    const acoes = document.createElement('div');
    acoes.style.cssText = 'display: flex; gap: 8px; margin-top: 8px;';

    const btnCopiar = document.createElement('button');
    btnCopiar.textContent = 'Copiar';
    btnCopiar.style.cssText = `
      flex: 1;
      padding: 6px 10px;
      cursor: pointer;
      background: rgba(37, 99, 235, 0.85);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.45);
      border-radius: 6px;
      font-weight: bold;
    `;
    btnCopiar.onclick = () => {
      copiarTexto(resultado);
      btnCopiar.textContent = 'Copiado!';
      setTimeout(() => (btnCopiar.textContent = 'Copiar'), 1200);
    };

    const btnAtualizar = document.createElement('button');
    btnAtualizar.textContent = 'Atualizar';
    btnAtualizar.style.cssText = `
      padding: 6px 10px;
      cursor: pointer;
      background: rgba(55, 65, 81, 0.82);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.35);
      border-radius: 6px;
    `;
    btnAtualizar.onclick = () => abrirModal();

    const btnFechar = document.createElement('button');
    btnFechar.textContent = 'X';
    btnFechar.style.cssText = `
      padding: 6px 10px;
      cursor: pointer;
      background: rgba(127, 29, 29, 0.85);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.35);
      border-radius: 6px;
    `;
    btnFechar.onclick = () => box.remove();

    acoes.append(btnCopiar, btnAtualizar, btnFechar);
    box.append(topo, textarea, acoes);
    document.body.appendChild(box);
  }

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Abrir extrator de notas', abrirModal);
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      abrirModal();
    }
  });
})();
