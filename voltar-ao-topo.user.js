// ==UserScript==
// @name         Voltar ao Topo
// @namespace    https://example.com/
// @version      2.1
// @description  Adiciona um botão arrastável com design personalizado para voltar ao topo da página e memoriza sua posição
// @author       PAULO PACHECO
// @icon         data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='29' fill='%23ff00ff' stroke='white' stroke-width='4'/%3E%3Cpath d='M32 48V18M19 30L32 17L45 30' fill='none' stroke='white' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E
// @match        http://*/*
// @match        https://*/*
// @homepageURL  https://github.com/engepaulop-create/nip-eqtl-scripts/blob/main/voltar-ao-topo.user.js
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/voltar-ao-topo.user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/voltar-ao-topo.user.js
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
    'use strict';

    const ICONE_SVG_COR_BASE = '#ff00ff';
    const ICONE_SVG_COR_HOVER = '#c800c8';
    const TAMANHO_BOTAO_PX = 26.25; // ~70% de 37.5px

    function montarIconeSvg(corFundo) {
        const svg =
            `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>` +
            `<circle cx='32' cy='32' r='29' fill='${corFundo}' stroke='white' stroke-width='4'/>` +
            `<path d='M32 48V18M19 30L32 17L45 30' fill='none' stroke='white' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/>` +
            `</svg>`;
        return `data:image/svg+xml,${encodeURIComponent(svg)}`;
    }

    function criarBotao() {
        if (document.getElementById('vm-top-button')) return;

        const botao = document.createElement('button');
        botao.id = 'vm-top-button';
        botao.type = 'button';
        botao.setAttribute('aria-label', 'Voltar ao topo');

        const img = document.createElement('img');
        img.src = montarIconeSvg(ICONE_SVG_COR_BASE);
        img.alt = '';
        img.draggable = false;
        img.style.cssText = 'width: 100%; height: 100%; display: block; pointer-events: none; border-radius: 50%;';
        botao.appendChild(img);

        const savedLeft = localStorage.getItem('vm_top_button_left');
        const savedTop = localStorage.getItem('vm_top_button_top');

        const estilosBase = {
            position: 'fixed',
            width: `${TAMANHO_BOTAO_PX}px`,
            height: `${TAMANHO_BOTAO_PX}px`,
            borderRadius: '50%',
            cursor: 'move',
            zIndex: '2147483647',
            display: 'none',
            boxShadow: '0 3px 8px rgba(0,0,0,0.5)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0',
            margin: '0',
            boxSizing: 'border-box',
            touchAction: 'none',
            transition: 'transform 0.15s ease'
        };

        if (savedLeft !== null && savedTop !== null) {
            estilosBase.left = savedLeft;
            estilosBase.top = savedTop;
            estilosBase.bottom = 'auto';
            estilosBase.right = 'auto';
        } else {
            estilosBase.bottom = '20px';
            estilosBase.right = '75px';
        }

        Object.assign(botao.style, estilosBase);

        const aplicarEstiloBase = () => {
            botao.style.setProperty('background-color', 'transparent', 'important');
            botao.style.setProperty('border', 'none', 'important');
            botao.style.setProperty('opacity', '1', 'important');
            img.src = montarIconeSvg(ICONE_SVG_COR_BASE);
        };

        aplicarEstiloBase();

        botao.onmouseover = () => {
            img.src = montarIconeSvg(ICONE_SVG_COR_HOVER);
        };
        botao.onmouseout = aplicarEstiloBase;

        let agendandoClique = true;
        botao.addEventListener('pointerdown', (e) => {
            agendandoClique = true;
            const rect = botao.getBoundingClientRect();
            const offsetX = e.clientX - rect.left;
            const offsetY = e.clientY - rect.top;

            const mover = (ev) => {
                agendandoClique = false;

                botao.style.left = `${ev.clientX - offsetX}px`;
                botao.style.top = `${ev.clientY - offsetY}px`;
                botao.style.bottom = 'auto';
                botao.style.right = 'auto';
            };

            const soltar = () => {
                document.removeEventListener('pointermove', mover);

                if (!agendandoClique) {
                    localStorage.setItem('vm_top_button_left', botao.style.left);
                    localStorage.setItem('vm_top_button_top', botao.style.top);
                }
            };

            document.addEventListener('pointermove', mover);
            document.addEventListener('pointerup', soltar, { once: true });
        });

        botao.onclick = () => {
            if (!agendandoClique) return;
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        };

        document.body.appendChild(botao);

        window.addEventListener('scroll', () => {
            botao.style.display = window.scrollY > 300 ? 'flex' : 'none';
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', criarBotao);
    } else {
        criarBotao();
    }
})();
