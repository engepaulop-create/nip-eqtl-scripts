// ==UserScript==
// @name         OneDrive - Baixar .kmz e fechar aba
// @namespace    https://github.com/engepaulop-create/nip-eqtl-scripts
// @version      2.5
// @description  Clica em Baixar para arquivos .kmz e fecha a aba.
// @match        https://*.sharepoint.com/*
// @match        https://onedrive.live.com/*
// @match        https://*.onedrive.com/*
// @icon         data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2228%22%20fill%3D%22%231a73e8%22%2F%3E%3Cpath%20d%3D%22M23%2014c2-2%206-3%209-3s7%201%209%203M12%2022c3-4%2010-7%2020-7s17%203%2020%207M6%2032c3-5%2012-10%2026-10s23%205%2026%2010M6%2032c3%205%2012%2010%2026%2010s23-5%2026-10M12%2042c3%204%2010%207%2020%207s17-3%2020-7M23%2050c2%202%206%203%209%203s7-1%209-3%22%20fill%3D%22none%22%20stroke%3D%22%23a0d8f1%22%20stroke-width%3D%221.2%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M32%204v56M4%2032h56%22%20stroke%3D%22%23a0d8f1%22%20stroke-width%3D%221%22%20opacity%3D%220.5%22%2F%3E%3Cpath%20d%3D%22M20%2020c-1-1-3-2-5-2c-4%200-7%203-7%206s2%205%204%205c4%200%204%203%206%204s5%203%205%206c0%204-3%206-7%206s-6-1-7-3M38%2015c1%201%204%201%206%202s3%203%204%205c0%204-4%206-7%206s-5%203-5%205c0%204%203%205%206%205s6-1%208-3M16%2036c1%201%202%204%203%206c1%203%203%205%206%205s5-1%206-3c2-3%201-6-1-8M46%2028c2%201%204%203%205%205c1%203%200%205-3%207c-2%202-4%204-3%206%22%20fill%3D%22none%22%20stroke%3D%22%23a0d8f1%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2248%22%20r%3D%2211%22%20fill%3D%22%230d47a1%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M17%2042v11M13%2049l4%204%204-4%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%222.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E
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
