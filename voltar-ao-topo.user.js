// ==UserScript==
// @name         Voltar ao Topo
// @namespace    https://example.com/
// @version      1.7
// @description  Adiciona um botão arrastável com design personalizado para voltar ao topo da página e memoriza sua posição
// @author       PAULO PACHECO
// @match        http://*/*
// @match        https://*/*
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/voltar-ao-topo.user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/voltar-ao-topo.user.js
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
    'use strict';

    function criarBotao() {
        if (document.getElementById('vm-top-button')) return;

        const botao = document.createElement('button');
        botao.id = 'vm-top-button';
        botao.innerHTML = '<span style="color: white; font-size: 18px; line-height: 1;">↑</span>';

        const savedLeft = localStorage.getItem('vm_top_button_left');
        const savedTop = localStorage.getItem('vm_top_button_top');

        const estilosBase = {
            position: 'fixed',
            width: '37.5px',
            height: '37.5px',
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
            transition: 'background-color 0.2s'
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

        const aplicarCorBase = () => {
            botao.style.setProperty('background-color', '#ff00ff', 'important');
            botao.style.setProperty('border', '2px solid #ffffff', 'important');
            botao.style.setProperty('opacity', '1', 'important');
        };

        aplicarCorBase();

        botao.onmouseover = () => {
            botao.style.setProperty('background-color', '#c800c8', 'important');
        };
        botao.onmouseout = aplicarCorBase;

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
