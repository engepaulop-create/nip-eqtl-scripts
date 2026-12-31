// ==UserScript==
// @name         Voltar ao Topo
// @namespace    https://example.com/
// @version      1.5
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
        botao.innerHTML = '<span style="color: white; font-size: 18px; line-height: 1; text-shadow: 0 1px 3px rgba(0,0,0,0.85);">↑</span>';

        // Recupera a posição salva do localStorage, se existir
        const savedLeft = localStorage.getItem('vm_top_button_left');
        const savedTop = localStorage.getItem('vm_top_button_top');

        // Estilo base combinado com os botões de busca (37.5px, fundo transparente, borda branca)
        const estilosBase = {
            position: 'fixed',
            width: '37.5px',
            height: '37.5px',
            borderRadius: '50%',
            backgroundColor: 'transparent',
            border: '2px solid rgba(255, 255, 255, 0.85)',
            cursor: 'move',
            zIndex: '999999',
            display: 'none', // Controlado pelo evento de scroll
            boxShadow: '0 3px 8px rgba(0,0,0,0.35)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0',
            margin: '0',
            boxSizing: 'border-box',
            touchAction: 'none',
            transition: 'background-color 0.2s, border-color 0.2s'
        };

        // Se houver posição salva, aplica ela; senão, usa a padrão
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

        botao.onmouseover = () => {
            botao.style.backgroundColor = 'rgba(0, 0, 0, 0.28)';
            botao.style.borderColor = '#ffffff';
        };
        botao.onmouseout = () => {
            botao.style.backgroundColor = 'transparent';
            botao.style.borderColor = 'rgba(255, 255, 255, 0.85)';
        };

        // Lógica de Arrasto e Salvamento
        let agendandoClique = true;
        botao.addEventListener('pointerdown', (e) => {
            agendandoClique = true;
            const rect = botao.getBoundingClientRect();
            const offsetX = e.clientX - rect.left;
            const offsetY = e.clientY - rect.top;

            const mover = (ev) => {
                agendandoClique = false; // Cancela a ação de clique se o botão for movido

                botao.style.left = `${ev.clientX - offsetX}px`;
                botao.style.top = `${ev.clientY - offsetY}px`;
                botao.style.bottom = 'auto';
                botao.style.right = 'auto';
            };

            const soltar = () => {
                document.removeEventListener('pointermove', mover);

                // Se o botão foi movido, salva a nova posição
                if (!agendandoClique) {
                    localStorage.setItem('vm_top_button_left', botao.style.left);
                    localStorage.setItem('vm_top_button_top', botao.style.top);
                }
            };

            document.addEventListener('pointermove', mover);
            document.addEventListener('pointerup', soltar, { once: true });
        });

        // Ação do Clique (Só rola se não tiver sido arrastado)
        botao.onclick = () => {
            if (!agendandoClique) return;
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        };

        document.body.appendChild(botao);

        // Controla se o botão aparece ou some baseado na rolagem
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
