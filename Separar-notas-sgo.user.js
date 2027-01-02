// ==UserScript==
// @name         SEPARAR NOTAS SGO
// @namespace    separar-notas
// @version      1.5
// @description  Extrai os números das notas, sem zeros à esquerda, sem repetir, em ordem crescente
// @include      http://10.1.1.80:8083/*
// @grant        GM_setClipboard
// @grant        GM_registerMenuCommand
// @grant        GM_setValue
// @grant        GM_getValue
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Separar-notas-sgo.user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Separar-notas-sgo.user.js
// @author       PAULO PACHECO
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  // Pega só o número no início de cada linha (ignora o que está em CT-UNR-...-1109863315)
  function extrairNotas(texto) {
    const achados = texto.match(/^[ \t]*\d{8,15}(?=\s|$)/gm) || [];
    const unicos = new Set(achados.map(n => n.trim().replace(/^0+/, '')).filter(Boolean));
    return [...unicos].sort((a, b) => Number(a) - Number(b));
  }

  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: system-ui, sans-serif; font-size: 13px; }
      #abrir, #painel { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; }
      button { cursor: pointer; border: 1px solid #1d4e89; border-radius: 4px; padding: 7px 12px;
               background: #1d4e89; color: #fff; }
      #abrir { border-radius: 24px; padding: 12px 18px; font-weight: 600; cursor: grab;
               touch-action: none; user-select: none; box-shadow: 0 4px 14px rgba(0,0,0,.35); }
      #abrir[hidden] { display: none; }
      #abrir { height: 30px; padding: 0 16px; border-radius: 15px; font-weight: 500; line-height: 1; }
      button.sec { background: #fff; color: #1d4e89; }
      #painel { width: 340px; max-width: calc(100vw - 32px); padding: 12px; background: #fff;
                color: #111; border: 1px solid #9aa7b5; border-radius: 6px;
                box-shadow: 0 6px 24px rgba(0,0,0,.25); }
      #painel[hidden] { display: none; }
      textarea { width: 100%; height: 110px; margin: 4px 0 8px; padding: 6px; resize: vertical;
                 background: #fff; color: #111; border: 1px solid #9aa7b5; border-radius: 4px; }
      .linha { display: flex; gap: 8px; margin-bottom: 8px; }
      #status { min-height: 18px; }
      #aviso { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 2147483647;
               padding: 10px 18px; border-radius: 6px; background: #1b7f3a; color: #fff; font-weight: 600;
               box-shadow: 0 4px 14px rgba(0,0,0,.35); pointer-events: none; }
      #aviso:empty { display: none; }
    </style>
    <div id="aviso" role="status"></div>
    <button id="abrir">Separar notas</button>
    <div id="painel" hidden>
      <label for="entrada">Cole as linhas aqui</label>
      <textarea id="entrada"></textarea>
      <label for="saida">Notas em ordem crescente</label>
      <textarea id="saida" readonly></textarea>
      <div class="linha">
        <button id="copiar">Copiar notas</button>
        <button id="limpar" class="sec">Limpar</button>
        <button id="fechar" class="sec">Fechar</button>
      </div>
      <div id="status" role="status"></div>
    </div>`;
  document.documentElement.appendChild(host);

  const $ = id => root.getElementById(id);
  const status = msg => { $('status').textContent = msg; };

  function processar() {
    const notas = extrairNotas($('entrada').value);
    $('saida').value = notas.join('\n');
    status($('entrada').value.trim() ? `${notas.length} nota(s) encontrada(s)` : '');
  }

  function abrir() {
    const selecionado = String(window.getSelection());
    $('painel').hidden = false;
    $('abrir').hidden = true;
    if (selecionado.trim()) {
      $('entrada').value = selecionado;
      processar();
    }
    $('entrada').focus();
  }

  // Evita que o clique no botão apague o texto selecionado na página
  $('abrir').addEventListener('mousedown', e => e.preventDefault());

  // Arrastar o botão; um clique sem arrastar abre o painel
  const botao = $('abrir');

  // Mantém o botão dentro da tela
  function posicionar(x, y) {
    x = Math.max(0, Math.min(x, window.innerWidth - botao.offsetWidth));
    y = Math.max(0, Math.min(y, window.innerHeight - botao.offsetHeight));
    Object.assign(botao.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
  }

  // Recupera a posição salva
  function restaurar() {
    const salva = GM_getValue('posicaoBotao', null);
    if (salva && !botao.hidden) posicionar(salva.x, salva.y);
  }
  restaurar();
  window.addEventListener('resize', restaurar);
  let inicio = null;
  let arrastou = false;

  botao.addEventListener('pointerdown', e => {
    const r = botao.getBoundingClientRect();
    inicio = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
    arrastou = false;
    botao.setPointerCapture(e.pointerId);
  });

  botao.addEventListener('pointermove', e => {
    if (!inicio) return;
    if (!arrastou && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 5) return;
    arrastou = true;
    const x = Math.max(0, Math.min(e.clientX - inicio.dx, window.innerWidth - botao.offsetWidth));
    const y = Math.max(0, Math.min(e.clientY - inicio.dy, window.innerHeight - botao.offsetHeight));
    posicionar(x, y);
  });

  // Salva a posição ao soltar o botão
  function soltar() {
    if (inicio && arrastou) {
      const r = botao.getBoundingClientRect();
      GM_setValue('posicaoBotao', { x: r.left, y: r.top });
    }
    inicio = null;
  }
  botao.addEventListener('pointerup', soltar);
  botao.addEventListener('pointercancel', soltar);
  botao.addEventListener('click', () => {
    if (!arrastou) abrir();
    arrastou = false;
  });
  $('entrada').addEventListener('input', processar);

  $('copiar').addEventListener('click', () => {
    if (!$('saida').value) return status('Nenhuma nota para copiar. Cole as linhas primeiro.');
    GM_setClipboard($('saida').value, 'text');
    fecharPainel();
    avisar('Copiado!');
  });

  $('limpar').addEventListener('click', () => {
    $('entrada').value = '';
    processar();
    $('entrada').focus();
  });

  function fecharPainel() {
    $('painel').hidden = true;
    $('abrir').hidden = false;
    restaurar();
  }
  $('fechar').addEventListener('click', fecharPainel);

  // Pop-up que some sozinho
  let relogioAviso = null;
  function avisar(texto) {
    $('aviso').textContent = texto;
    clearTimeout(relogioAviso);
    relogioAviso = setTimeout(() => { $('aviso').textContent = ''; }, 2000);
  }

  // Mostra somente na tela de gestão de obras (o site troca de tela sem recarregar)
  const naTelaCerta = () => location.hash.startsWith('#/gestaoObras');
  let visivel = null;

  function atualizarVisibilidade() {
    if (naTelaCerta() === visivel) return;
    visivel = naTelaCerta();
    host.style.display = visivel ? '' : 'none';
    if (visivel) restaurar();
  }
  atualizarVisibilidade();
  setInterval(atualizarVisibilidade, 500);

  GM_registerMenuCommand('Separar notas', () => { if (naTelaCerta()) abrir(); });
})();
