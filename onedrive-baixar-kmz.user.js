// ==UserScript==
// @name         OneDrive - Baixar .kmz e fechar aba
// @namespace    http://tampermonkey.net/
// @version      2.2
// @description  Clica em Baixar para arquivos .kmz e fecha a aba.
// @match        https://*.sharepoint.com/*
// @match        https://onedrive.live.com/*
// @match        https://*.onedrive.com/*
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/onedrive-baixar-kmz.user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/onedrive-baixar-kmz.user.js
// @author       PAULO PACHECO
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // Se não for um arquivo .kmz (na URL ou Título), cancela a execução
    const eKMZ = decodeURIComponent(location.href).toLowerCase().includes('.kmz') ||
                 document.title.toLowerCase().includes('.kmz');

    if (!eKMZ) return;

    const intervalo = setInterval(() => {
        // Busca o botão direto pelos atributos identificados
        const btn = document.querySelector('button[aria-label="Baixar"], button.ms-Button--primary, [data-automationid="splitbuttonprimary"]');

        if (btn) {
            clearInterval(intervalo);

            // Garante o clique no elemento <button>
            (btn.tagName === 'BUTTON' ? btn : btn.closest('button'))?.click();

            // Fecha a aba após 1 segundo
            setTimeout(() => window.close(), 1000);
        }
    }, 500);
})();
