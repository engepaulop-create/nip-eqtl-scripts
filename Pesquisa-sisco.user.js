// ==UserScript==
// @name         Pesquisa Sisco
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  Abre popup de pesquisa e redireciona para projetos do SISCO com botão flutuante móvel e compacto.
// @match        https://portalsisco.equatorialenergia.com.br/*
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Pesquisa-sisco.user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Pesquisa-sisco.user.js
// @author       PAULO PACHECO
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // Base da URL para consulta
    const BASE_URL = "https://portalsisco.equatorialenergia.com.br/gestao-proj-update/";

    // --- ESTILOS CSS ---
    const style = document.createElement('style');
    style.innerHTML = `
        /* Botão Flutuante (reduzido em ~30%: de 50px para 35px) */
        #sisco-float-btn {
            position: fixed;
            z-index: 999999;
            width: 35px;
            height: 35px;
            background-color: #0056b3;
            color: #ffffff;
            border: none;
            border-radius: 50%;
            box-shadow: 0 3px 8px rgba(0,0,0,0.3);
            cursor: move;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 15px;
            user-select: none;
            transition: background-color 0.2s, transform 0.1s;
        }
        #sisco-float-btn:hover {
            background-color: #003d82;
            transform: scale(1.05);
        }
        #sisco-float-btn:active {
            transform: scale(0.95);
        }

        /* Overlay e Modal Popup */
        #sisco-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.5);
            z-index: 999998;
            display: none;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(2px);
        }
        #sisco-modal-card {
            background: #ffffff;
            padding: 24px;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            width: 320px;
            font-family: Arial, sans-serif;
            text-align: center;
            position: relative;
            animation: siscoFadeIn 0.2s ease-out;
        }
        @keyframes siscoFadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        #sisco-modal-card h3 {
            margin: 0 0 16px 0;
            color: #333;
            font-size: 18px;
        }
        #sisco-input-num {
            width: 100%;
            padding: 10px;
            margin-bottom: 16px;
            border: 2px solid #ccc;
            border-radius: 6px;
            font-size: 16px;
            box-sizing: border-box;
            outline: none;
            transition: border-color 0.2s;
        }
        #sisco-input-num:focus {
            border-color: #0056b3;
        }
        .sisco-btn-group {
            display: flex;
            gap: 10px;
        }
        .sisco-btn-group button {
            flex: 1;
            padding: 10px;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: bold;
            cursor: pointer;
            transition: background 0.2s;
        }
        #sisco-btn-search {
            background: #0056b3;
            color: white;
        }
        #sisco-btn-search:hover {
            background: #003d82;
        }
        #sisco-btn-cancel {
            background: #e0e0e0;
            color: #333;
        }
        #sisco-btn-cancel:hover {
            background: #d0d0d0;
        }
    `;
    document.head.appendChild(style);

    // --- CRIAÇÃO DOS ELEMENTOS HTML ---
    // 1. Botão Flutuante
    const floatBtn = document.createElement('div');
    floatBtn.id = 'sisco-float-btn';
    floatBtn.innerHTML = '🔍';
    floatBtn.title = 'Pesquisar ID de Projeto';
    document.body.appendChild(floatBtn);

    // 2. Popup Modal
    const modalOverlay = document.createElement('div');
    modalOverlay.id = 'sisco-modal-overlay';
    modalOverlay.innerHTML = `
        <div id="sisco-modal-card">
            <h3>Buscar e Editar ID de Projeto</h3>
            <input type="text" id="sisco-input-num" placeholder="Digite o número (ex: 820812)" autocomplete="off">
            <div class="sisco-btn-group">
                <button id="sisco-btn-cancel">Cancelar</button>
                <button id="sisco-btn-search">Buscar</button>
            </div>
        </div>
    `;
    document.body.appendChild(modalOverlay);

    const inputNum = document.getElementById('sisco-input-num');
    const btnSearch = document.getElementById('sisco-btn-search');
    const btnCancel = document.getElementById('sisco-btn-cancel');

    // --- POSIÇÃO DO BOTÃO COM MEMÓRIA (localStorage) ---
    const savedTop = localStorage.getItem('sisco_btn_top');
    const savedLeft = localStorage.getItem('sisco_btn_left');

    if (savedTop && savedLeft) {
        floatBtn.style.top = savedTop;
        floatBtn.style.left = savedLeft;
    } else {
        floatBtn.style.bottom = '20px';
        floatBtn.style.right = '20px';
    }

    // --- SISTEMA DE ARRASTAR E SOLTAR (DRAG & DROP) ---
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;
    let hasMoved = false;

    floatBtn.addEventListener('mousedown', (e) => {
        isDragging = true;
        hasMoved = false;
        startX = e.clientX;
        startY = e.clientY;

        const rect = floatBtn.getBoundingClientRect();
        initialLeft = rect.left;
        initialTop = rect.top;

        // Limpa posições de bottom/right fixas se houver
        floatBtn.style.bottom = 'auto';
        floatBtn.style.right = 'auto';

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });

    function onMouseMove(e) {
        if (!isDragging) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
            hasMoved = true;
        }

        let newLeft = initialLeft + dx;
        let newTop = initialTop + dy;

        const maxLeft = window.innerWidth - floatBtn.offsetWidth;
        const maxTop = window.innerHeight - floatBtn.offsetHeight;

        newLeft = Math.max(0, Math.min(newLeft, maxLeft));
        newTop = Math.max(0, Math.min(newTop, maxTop));

        floatBtn.style.left = `${newLeft}px`;
        floatBtn.style.top = `${newTop}px`;
    }

    function onMouseUp() {
        if (isDragging) {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);

            localStorage.setItem('sisco_btn_top', floatBtn.style.top);
            localStorage.setItem('sisco_btn_left', floatBtn.style.left);
        }
    }

    // --- LÓGICA DE ABRIR E FECHAR O POPUP ---
    floatBtn.addEventListener('click', () => {
        if (!hasMoved) {
            modalOverlay.style.display = 'flex';
            inputNum.focus();
            inputNum.select();
        }
    });

    function closeModal() {
        modalOverlay.style.display = 'none';
        inputNum.value = '';
    }

    function executeSearch() {
        const num = inputNum.value.trim();
        if (num) {
            window.location.href = BASE_URL + encodeURIComponent(num);
        }
    }

    btnCancel.addEventListener('click', closeModal);
    btnSearch.addEventListener('click', executeSearch);

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    inputNum.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            executeSearch();
        } else if (e.key === 'Escape') {
            closeModal();
        }
    });

})();
