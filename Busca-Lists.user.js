// ==UserScript==
// @name         Busca Lists
// @namespace    Violentmonkey Scripts
// @match        https://igneos.sharepoint.com/sites/201011700-Equatorial-MA/Lists/201011700_EquatorialMA%20%20Controle%20de%20projetos/*.aspx*
// @icon         data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='29' fill='white' stroke='%230078d4' stroke-width='4'/%3E%3Ccircle cx='28' cy='28' r='11' fill='none' stroke='%230078d4' stroke-width='5'/%3E%3Cpath d='M36 36L48 48' fill='none' stroke='%230078d4' stroke-width='5' stroke-linecap='round'/%3E%3C/svg%3E
// @updateURL    https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Busca-Lists.user.js
// @downloadURL  https://raw.githubusercontent.com/engepaulop-create/nip-eqtl-scripts/main/Busca-Lists.user.js
// @grant        none
// @version      3.4
// @author       PAULO PACHECO
// ==/UserScript==

(function() {
    'use strict';

    const URL_BASE = "https://igneos.sharepoint.com/sites/201011700-Equatorial-MA/Lists/201011700_EquatorialMA%20%20Controle%20de%20projetos/AllItems.aspx?viewid=4b2d32b5-5b4e-4324-a925-cbb5b8708ebd&env=WebViewList&isSPOFile=1";
    const [notasPendentes, tipoPendente] = [sessionStorage.getItem('busca_notas_pendente'), sessionStorage.getItem('busca_tipo_pendente')];

    if (notasPendentes && tipoPendente) {
        sessionStorage.removeItem('busca_notas_pendente');
        sessionStorage.removeItem('busca_tipo_pendente');

        if (tipoPendente === 'ccs') {
            const notas = JSON.parse(notasPendentes);
            if (notas.length === 1) {
                const url = new URL(window.location.href);
                url.searchParams.set('q', notas[0]);
                window.location.href = url.toString();
            } else {
                window.location.href = `${URL_BASE}&FilterFields1=N%5Fx00b0%5Fdanota&FilterValues1=${encodeURIComponent(notas.map(n => `${n}.00000000000`).join(';#'))}&FilterTypes1=Number`;
            }
        } else if (tipoPendente === 'sgo') {
            const notas = JSON.parse(notasPendentes);
            window.location.href = `${URL_BASE}&FilterFields1=field%5F1&FilterValues1=${encodeURIComponent(notas.map(n => `${n}.000000`).join(';#'))}&FilterTypes1=Number`;
        } else if (tipoPendente === 'geral') {
            const termo = notasPendentes;
            const url = new URL(window.location.href);
            url.searchParams.set('q', termo);
            window.location.href = url.toString();
        }
        return;
    }

    // Modal personalizado para inserção e busca
    function abrirModalBusca() {
        if (document.getElementById('modal-busca-inteligente')) return;

        const overlay = document.createElement('div');
        overlay.id = 'modal-busca-inteligente';
        Object.assign(overlay.style, {
            position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: '1000000',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Segoe UI, sans-serif'
        });

        const box = document.createElement('div');
        Object.assign(box.style, {
            backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)', width: '380px', display: 'flex',
            flexDirection: 'column', gap: '12px'
        });

        box.innerHTML = `
            <h3 style="margin: 0; font-size: 16px; color: #333; font-weight: 600;">Busca Inteligente</h3>
            <label style="font-size: 12px; color: #666;">
                <b>NOTA CCS / SGO:</b> Separe por vírgula, espaço ou linha.<br>
                <b>GERAL:</b> Busca direta simples de texto ou nota.
            </label>
            <textarea id="input-notas-busca" rows="4" placeholder="Cole aqui..." style="width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #ccc; border-radius: 4px; resize: vertical; font-family: inherit; font-size: 13px;"></textarea>
            <div style="display: flex; gap: 6px; margin-top: 5px;">
                <button id="btn-busca-ccs" style="flex: 1; padding: 8px 4px; background: #0078d4; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px;">📝 NOTA CCS</button>
                <button id="btn-busca-sgo" style="flex: 1; padding: 8px 4px; background: #107c41; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px;">⚙️ SGO</button>
                <button id="btn-busca-geral" style="flex: 1; padding: 8px 4px; background: #004e8c; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px;">🔍 GERAL</button>
            </div>
            <button id="btn-fechar-modal" style="background: transparent; border: none; color: #888; cursor: pointer; font-size: 12px; text-decoration: underline; align-self: center; margin-top: 2px;">Cancelar</button>
        `;

        overlay.appendChild(box);
        document.body.appendChild(overlay);

        // Campo já focado: basta apertar Ctrl+V
        document.getElementById('input-notas-busca').focus();

        const processarBusca = (tipo) => {
            const entrada = document.getElementById('input-notas-busca').value.trim();

            if (!entrada) {
                alert('Por favor, informe um termo ou número válido.');
                return;
            }

            if (tipo === 'geral') {
                sessionStorage.setItem('busca_notas_pendente', entrada);
                sessionStorage.setItem('busca_tipo_pendente', 'geral');
                window.location.href = URL_BASE;
            } else {
                const itens = entrada.split(/[\s,;\n\r]+/).map(n => n.trim()).filter(n => n && !isNaN(n));

                if (itens.length) {
                    // Adiciona a nota extra '0' ao final da lista para CCS e SGO
                    itens.push('0');

                    sessionStorage.setItem('busca_notas_pendente', JSON.stringify(itens));
                    sessionStorage.setItem('busca_tipo_pendente', tipo);
                    window.location.href = URL_BASE;
                } else {
                    alert('Por favor, informe números de notas válidos.');
                }
            }
        };

        document.getElementById('btn-busca-ccs').onclick = () => processarBusca('ccs');
        document.getElementById('btn-busca-sgo').onclick = () => processarBusca('sgo');
        document.getElementById('btn-busca-geral').onclick = () => processarBusca('geral');
        document.getElementById('btn-fechar-modal').onclick = () => overlay.remove();
        overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    }

    function criarBotao() {
        if (document.getElementById('container-busca-inteligente')) return;

        const container = document.createElement('div');
        container.id = 'container-busca-inteligente';

        const posSalva = JSON.parse(localStorage.getItem('busca_inteligente_pos'));

        Object.assign(container.style, {
            position: 'fixed', zIndex: '999999', display: 'flex', gap: '8px',
            touchAction: 'none', padding: '4px',
            left: posSalva ? posSalva.left : 'auto',
            top: posSalva ? posSalva.top : '0px',
            right: posSalva ? 'auto' : '505px'
        });

        let agendandoClique = true;

        const btn = document.createElement('button');
        btn.innerHTML = `<span style="font-size: 18px;">🔍</span>`;
        btn.title = 'Busca Inteligente';
        Object.assign(btn.style, {
            width: '37.5px', height: '37.5px', borderRadius: '50%', backgroundColor: 'white',
            border: '2px solid #ccc', cursor: 'move', boxShadow: '0 3px 8px rgba(0,0,0,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0', boxSizing: 'border-box'
        });

        btn.onmouseover = () => btn.style.backgroundColor = '#f0f0f0';
        btn.onmouseout = () => btn.style.backgroundColor = 'white';
        btn.onclick = (e) => {
            if (!agendandoClique) return;
            e.stopPropagation();
            abrirModalBusca();
        };

        container.appendChild(btn);

        // Arraste do botão
        container.addEventListener('pointerdown', (e) => {
            agendandoClique = true;
            const rect = container.getBoundingClientRect();
            const [offsetX, offsetY] = [e.clientX - rect.left, e.clientY - rect.top];

            const mover = (ev) => {
                agendandoClique = false;
                const newLeft = `${ev.clientX - offsetX}px`;
                const newTop = `${ev.clientY - offsetY}px`;

                container.style.left = newLeft;
                container.style.top = newTop;
                container.style.bottom = container.style.right = 'auto';

                localStorage.setItem('busca_inteligente_pos', JSON.stringify({
                    left: newLeft,
                    top: newTop
                }));
            };

            document.addEventListener('pointermove', mover);
            document.addEventListener('pointerup', () => document.removeEventListener('pointermove', mover), { once: true });
        });

        document.body.appendChild(container);
    }

    criarBotao();
    new MutationObserver(() => {
        if (!document.getElementById('container-busca-inteligente')) criarBotao();
    }).observe(document.body, { childList: true, subtree: true });
})();
(function() {
    'use strict';

    const URL_BASE = "https://igneos.sharepoint.com/sites/201011700-Equatorial-MA/Lists/201011700_EquatorialMA%20%20Controle%20de%20projetos/AllItems.aspx?viewid=4b2d32b5-5b4e-4324-a925-cbb5b8708ebd&env=WebViewList&isSPOFile=1";
    const [notasPendentes, tipoPendente] = [sessionStorage.getItem('busca_notas_pendente'), sessionStorage.getItem('busca_tipo_pendente')];

    if (notasPendentes && tipoPendente) {
        sessionStorage.removeItem('busca_notas_pendente');
        sessionStorage.removeItem('busca_tipo_pendente');

        if (tipoPendente === 'ccs') {
            const notas = JSON.parse(notasPendentes);
            if (notas.length === 1) {
                const url = new URL(window.location.href);
                url.searchParams.set('q', notas[0]);
                window.location.href = url.toString();
            } else {
                window.location.href = `${URL_BASE}&FilterFields1=N%5Fx00b0%5Fdanota&FilterValues1=${encodeURIComponent(notas.map(n => `${n}.00000000000`).join(';#'))}&FilterTypes1=Number`;
            }
        } else if (tipoPendente === 'sgo') {
            const notas = JSON.parse(notasPendentes);
            window.location.href = `${URL_BASE}&FilterFields1=field%5F1&FilterValues1=${encodeURIComponent(notas.map(n => `${n}.000000`).join(';#'))}&FilterTypes1=Number`;
        } else if (tipoPendente === 'geral') {
            const termo = notasPendentes;
            const url = new URL(window.location.href);
            url.searchParams.set('q', termo);
            window.location.href = url.toString();
        }
        return;
    }

    // Modal personalizado para inserção e busca
    function abrirModalBusca() {
        if (document.getElementById('modal-busca-inteligente')) return;

        const overlay = document.createElement('div');
        overlay.id = 'modal-busca-inteligente';
        Object.assign(overlay.style, {
            position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: '1000000',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Segoe UI, sans-serif'
        });

        const box = document.createElement('div');
        Object.assign(box.style, {
            backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)', width: '380px', display: 'flex',
            flexDirection: 'column', gap: '12px'
        });

        box.innerHTML = `
            <h3 style="margin: 0; font-size: 16px; color: #333; font-weight: 600;">Busca Inteligente</h3>
            <label style="font-size: 12px; color: #666;">
                <b>NOTA CCS / SGO:</b> Separe por vírgula, espaço ou linha.<br>
                <b>GERAL:</b> Busca direta simples de texto ou nota.
            </label>
            <textarea id="input-notas-busca" rows="4" placeholder="Cole aqui..." style="width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #ccc; border-radius: 4px; resize: vertical; font-family: inherit; font-size: 13px;"></textarea>
            <div style="display: flex; gap: 6px; margin-top: 5px;">
                <button id="btn-busca-ccs" style="flex: 1; padding: 8px 4px; background: #0078d4; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px;">📝 NOTA CCS</button>
                <button id="btn-busca-sgo" style="flex: 1; padding: 8px 4px; background: #107c41; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px;">⚙️ SGO</button>
                <button id="btn-busca-geral" style="flex: 1; padding: 8px 4px; background: #004e8c; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px;">🔍 GERAL</button>
            </div>
            <button id="btn-fechar-modal" style="background: transparent; border: none; color: #888; cursor: pointer; font-size: 12px; text-decoration: underline; align-self: center; margin-top: 2px;">Cancelar</button>
        `;

        overlay.appendChild(box);
        document.body.appendChild(overlay);

        // Campo já focado: basta apertar Ctrl+V
        document.getElementById('input-notas-busca').focus();

        const processarBusca = (tipo) => {
            const entrada = document.getElementById('input-notas-busca').value.trim();

            if (!entrada) {
                alert('Por favor, informe um termo ou número válido.');
                return;
            }

            if (tipo === 'geral') {
                sessionStorage.setItem('busca_notas_pendente', entrada);
                sessionStorage.setItem('busca_tipo_pendente', 'geral');
                window.location.href = URL_BASE;
            } else {
                const itens = entrada.split(/[\s,;\n\r]+/).map(n => n.trim()).filter(n => n && !isNaN(n));

                if (itens.length) {
                    // Adiciona a nota extra '0' ao final da lista para CCS e SGO
                    itens.push('0');

                    sessionStorage.setItem('busca_notas_pendente', JSON.stringify(itens));
                    sessionStorage.setItem('busca_tipo_pendente', tipo);
                    window.location.href = URL_BASE;
                } else {
                    alert('Por favor, informe números de notas válidos.');
                }
            }
        };

        document.getElementById('btn-busca-ccs').onclick = () => processarBusca('ccs');
        document.getElementById('btn-busca-sgo').onclick = () => processarBusca('sgo');
        document.getElementById('btn-busca-geral').onclick = () => processarBusca('geral');
        document.getElementById('btn-fechar-modal').onclick = () => overlay.remove();
        overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    }

    function criarBotao() {
        if (document.getElementById('container-busca-inteligente')) return;

        const container = document.createElement('div');
        container.id = 'container-busca-inteligente';

        const posSalva = JSON.parse(localStorage.getItem('busca_inteligente_pos'));

        Object.assign(container.style, {
            position: 'fixed', zIndex: '999999', display: 'flex', gap: '8px',
            touchAction: 'none', padding: '4px',
            left: posSalva ? posSalva.left : 'auto',
            top: posSalva ? posSalva.top : '0px',
            right: posSalva ? 'auto' : '505px'
        });

        let agendandoClique = true;

        const btn = document.createElement('button');
        btn.innerHTML = `<span style="font-size: 18px;">🔍</span>`;
        btn.title = 'Busca Inteligente';
        Object.assign(btn.style, {
            width: '37.5px', height: '37.5px', borderRadius: '50%', backgroundColor: 'white',
            border: '2px solid #ccc', cursor: 'move', boxShadow: '0 3px 8px rgba(0,0,0,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0', boxSizing: 'border-box'
        });

        btn.onmouseover = () => btn.style.backgroundColor = '#f0f0f0';
        btn.onmouseout = () => btn.style.backgroundColor = 'white';
        btn.onclick = (e) => {
            if (!agendandoClique) return;
            e.stopPropagation();
            abrirModalBusca();
        };

        container.appendChild(btn);

        // Arraste do botão
        container.addEventListener('pointerdown', (e) => {
            agendandoClique = true;
            const rect = container.getBoundingClientRect();
            const [offsetX, offsetY] = [e.clientX - rect.left, e.clientY - rect.top];

            const mover = (ev) => {
                agendandoClique = false;
                const newLeft = `${ev.clientX - offsetX}px`;
                const newTop = `${ev.clientY - offsetY}px`;

                container.style.left = newLeft;
                container.style.top = newTop;
                container.style.bottom = container.style.right = 'auto';

                localStorage.setItem('busca_inteligente_pos', JSON.stringify({
                    left: newLeft,
                    top: newTop
                }));
            };

            document.addEventListener('pointermove', mover);
            document.addEventListener('pointerup', () => document.removeEventListener('pointermove', mover), { once: true });
        });

        document.body.appendChild(container);
    }

    criarBotao();
    new MutationObserver(criarBotao).observe(document.body, { childList: true, subtree: true });
})();
