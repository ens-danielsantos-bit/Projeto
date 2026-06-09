const gerarId = () => '_' + Math.random().toString(36).substr(2, 9);
const formatarData = (ms) => new Date(ms).toLocaleString('pt-BR');
const getUsers = () => JSON.parse(localStorage.getItem('wh_users') || '[]');
const getChamados = () => JSON.parse(localStorage.getItem('wh_chamados') || '[]');
const getEstoque = () => JSON.parse(localStorage.getItem('wh_estoque') || '[]');
const getSession = () => JSON.parse(localStorage.getItem('wh_session') || 'null');
const save = (key, data) => localStorage.setItem(key, JSON.stringify(data));

function init() {
    if (!localStorage.getItem('wh_users')) {
        save('wh_users', [
            { id: 'u1', nome: 'Aluno Teste', email: 'aluno@faculdade.com', senha: 'aluno123', role: 'aluno', matricula: '2024001' },
            { id: 'u2', nome: 'Funcionário Teste', email: 'funcionario@faculdade.com', senha: 'func123', role: 'funcionario', matricula: 'F001' },
            { id: 'u3', nome: 'Administrador', email: 'admin@faculdade.com', senha: 'admin123', role: 'administrador', matricula: 'ADM001' }
        ]);

       save('wh_chamados', []);

        save('wh_estoque', [
            { id: 'e1', nome: 'Projetor', quantidade: 5, situacao: 'Disponível', localizacao: 'Sala 101', observacao: 'Marcas: Epson' },
            { id: 'e2', nome: 'Notebook', quantidade: 10, situacao: 'Disponível', localizacao: 'Lab 3', observacao: 'Lenovo i5' },
            { id: 'e3', nome: 'Mouse USB', quantidade: 20, situacao: 'Disponível', localizacao: 'Almoxarifado', observacao: '' },
            { id: 'e4', nome: 'Teclado', quantidade: 15, situacao: 'Em manutenção', localizacao: 'Almoxarifado', observacao: 'Limpeza geral' }
        ]);
    }
    verificarSessao();
}

function verificarSessao() {
    const session = getSession();
    if (session) {
        document.getElementById('login-section').classList.remove('active');
        document.getElementById('navbar').classList.remove('hidden');
        renderizarMenu();
        navegar('dashboard');
    } else {
        document.getElementById('login-section').classList.add('active');
        document.getElementById('navbar').classList.add('hidden');
    }
}

function login(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const user = getUsers().find(u => u.email === email && u.senha === senha);
    if (user) {
    save('wh_session', user);
    verificarSessao();
} else {
    alert('Credenciais inválidas');
    location.reload();
}
}

function logout() {
    localStorage.removeItem('wh_session');
    location.reload();
}

function navegar(pagina) {
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.getElementById(pagina + '-section').classList.add('active');

    if (pagina === 'dashboard') renderizarDashboard();
    if (pagina === 'chamados') renderizarChamados();
    if (pagina === 'usuarios') renderizarUsuarios();
    if (pagina === 'estoque') renderizarEstoque();
    if (pagina === 'notificacoes') renderizarNotificacoes();
}

function renderizarMenu() {
    const user = getSession();
    const menu = document.getElementById('menu-items');
    const links = [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'chamados', label: 'Chamados' },
        { id: 'novo-chamado', label: 'Novo Chamado' },
        { id: 'notificacoes', label: 'Notificações' }
    ];

    if (user.role === 'administrador') {
        links.push({ id: 'usuarios', label: 'Usuários' });
        links.push({ id: 'estoque', label: 'Estoque' });
    }

    menu.innerHTML = links.map(l =>
        `<li><a href="#" onclick="navegar('${l.id}')">${l.label}</a></li>`
    ).join('');
}

function renderizarDashboard() {
    const chamados = getChamados();
    const total = chamados.length;
    const abertos = chamados.filter(c => c.status === 'Aberto').length;
    const emAnalise = chamados.filter(c => c.status === 'Em análise').length;
    const emAtendimento = chamados.filter(c => c.status === 'Em atendimento').length;
    const resolvidos = chamados.filter(c => c.status === 'Resolvido').length;
    const cancelados = chamados.filter(c => c.status === 'Cancelado').length;

    document.getElementById('stats-cards').innerHTML = `
        <div class="card stat-card"><div class="stat-number">${total}</div><div class="stat-label">Total de Chamados</div></div>
        <div class="card stat-card"><div class="stat-number">${abertos}</div><div class="stat-label">Abertos</div></div>
        <div class="card stat-card"><div class="stat-number">${emAnalise}</div><div class="stat-label">Em Análise</div></div>
        <div class="card stat-card"><div class="stat-number">${emAtendimento}</div><div class="stat-label">Em Atendimento</div></div>
        <div class="card stat-card"><div class="stat-number">${resolvidos}</div><div class="stat-label">Resolvidos</div></div>
        <div class="card stat-card"><div class="stat-number">${cancelados}</div><div class="stat-label">Cancelados</div></div>
    `;

    // --- Gráfico de Barras: por Categoria ---
    const categorias = [
        'Problema com laboratório',
        'Acesso a sistema',
        'Solicitação acadêmica',
        'Problema com equipamento',
        'Dúvida administrativa'
    ];
    const coresBarras = ['#3498db','#2ecc71','#e67e22','#9b59b6','#1abc9c'];
    const contagemCat = categorias.map(cat => chamados.filter(c => c.categoria === cat).length);

    const maxCat = Math.max(...contagemCat, 5);

    const canvasCat = document.getElementById('grafico-categorias');
    const W = canvasCat.parentElement.clientWidth - 40;
    const H = 280;
    canvasCat.width = W;
    canvasCat.height = H;
    const ctx = canvasCat.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const labels = ['Lab.','Acesso','Acadêm.','Equip.','Admin.'];
    const padLeft = 45, padRight = 15, padTop = 20, padBot = 40;
    const areaW = W - padLeft - padRight;
    const areaH = H - padTop - padBot;
    const baseY = padTop + areaH;

    const stepY = maxCat <= 5 ? 1 : maxCat <= 10 ? 2 : maxCat <= 20 ? 5 : 10;
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    for (let v = 0; v <= maxCat; v += stepY) {
        const y = baseY - (v / maxCat) * areaH;
        ctx.beginPath(); ctx.moveTo(padLeft, y); ctx.lineTo(W - padRight, y); ctx.stroke();
        ctx.fillStyle = '#7f8c8d'; ctx.font = '11px Segoe UI'; ctx.textAlign = 'right';
        ctx.fillText(v, padLeft - 6, y + 4);
    }

    const gap = 12;
    const barW = Math.floor((areaW / categorias.length) - gap);
    contagemCat.forEach((val, i) => {
        const barH = (val / maxCat) * areaH;
        const x = padLeft + i * (barW + gap) + gap / 2;
        const y = baseY - barH;
        ctx.fillStyle = coresBarras[i];
        ctx.fillRect(x, y, barW, Math.max(barH, 2));
        ctx.fillStyle = '#2c3e50'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(val, x + barW / 2, y - 6);
        ctx.fillStyle = '#555'; ctx.font = '11px Segoe UI';
        ctx.fillText(labels[i], x + barW / 2, baseY + 18);
    });

        // --- Gráfico de Rosca: por Status ---
    const statusDados = [
        { label: 'Aberto',          valor: abertos,       cor: '#e74c3c' },
        { label: 'Em análise',      valor: emAnalise,     cor: '#f39c12' },
        { label: 'Em atendimento',  valor: emAtendimento, cor: '#3498db' },
        { label: 'Resolvido',       valor: resolvidos,    cor: '#27ae60' },
        { label: 'Cancelado',       valor: cancelados,    cor: '#95a5a6' },
    ].filter(s => s.valor > 0);

    const canvasPie = document.getElementById('grafico-status');
    const PW = 200; const PH = 200;
    canvasPie.width = PW; canvasPie.height = PH;
    const ctxP = canvasPie.getContext('2d');
    ctxP.clearRect(0, 0, PW, PH);

    const cx = PW / 2, cy = PH / 2, r = 80, rInner = 45;
    const totalPie = statusDados.reduce((s, d) => s + d.valor, 0);

    if (totalPie === 0) {
        ctxP.fillStyle = '#ecf0f1';
        ctxP.beginPath(); ctxP.arc(cx, cy, r, 0, Math.PI * 2); ctxP.fill();
        ctxP.fillStyle = '#bdc3c7'; ctxP.font = '13px Segoe UI'; ctxP.textAlign = 'center';
        ctxP.fillText('Sem dados', cx, cy + 5);
    } else {
        let startAngle = -Math.PI / 2;
        statusDados.forEach(d => {
            const slice = (d.valor / totalPie) * Math.PI * 2;
            ctxP.beginPath();
            ctxP.moveTo(cx, cy);
            ctxP.arc(cx, cy, r, startAngle, startAngle + slice);
            ctxP.closePath();
            ctxP.fillStyle = d.cor; ctxP.fill();
            ctxP.strokeStyle = '#fff'; ctxP.lineWidth = 2; ctxP.stroke();
            startAngle += slice;
        });
        ctxP.beginPath(); ctxP.arc(cx, cy, rInner, 0, Math.PI * 2);
        ctxP.fillStyle = '#fff'; ctxP.fill();
        ctxP.fillStyle = '#2c3e50'; ctxP.font = 'bold 20px Segoe UI'; ctxP.textAlign = 'center';
        ctxP.fillText(totalPie, cx, cy + 2);
        ctxP.fillStyle = '#7f8c8d'; ctxP.font = '11px Segoe UI';
        ctxP.fillText('total', cx, cy + 16);
    }

    document.getElementById('legenda-status').innerHTML = statusDados.map(d => `
        <div style="display:flex;align-items:center;gap:5px;font-size:0.82rem;">
            <span style="width:12px;height:12px;border-radius:3px;background:${d.cor};display:inline-block;"></span>
            <span style="color:#555;">${d.label} <strong>(${d.valor})</strong></span>
        </div>
    `).join('') || '<span style="color:#bdc3c7;font-size:0.85rem;">Sem chamados ainda</span>';
}

function renderizarChamados() {
    const chamados = getChamados();
    const user = getSession();

    const statusFiltro = `<select id="filtro-status" onchange="aplicarFiltros()"><option value="">Todos os status</option><option>Aberto</option><option>Em análise</option><option>Em atendimento</option><option>Resolvido</option><option>Cancelado</option></select>`;
    const prioridadeFiltro = `<select id="filtro-prioridade" onchange="aplicarFiltros()"><option value="">Todas as prioridades</option><option>Baixa</option><option>Média</option><option>Alta</option><option>Urgente</option></select>`;
    const categoriaFiltro = `<select id="filtro-categoria" onchange="aplicarFiltros()"><option value="">Todas as categorias</option><option>Problema com laboratório</option><option>Acesso a sistema</option><option>Solicitação acadêmica</option><option>Problema com equipamento</option><option>Dúvida administrativa</option></select>`;
    document.getElementById('filtros-chamados').innerHTML = `<div>${statusFiltro}</div><div>${prioridadeFiltro}</div><div>${categoriaFiltro}</div><div><button onclick="limparFiltros()">Limpar</button></div>`;

    aplicarFiltros();
}

function aplicarFiltros() {
    let chamados = getChamados();
    const user = getSession();
    const fStatus = document.getElementById('filtro-status')?.value || '';
    const fPrioridade = document.getElementById('filtro-prioridade')?.value || '';
    const fCategoria = document.getElementById('filtro-categoria')?.value || '';

    if (user.role === 'aluno') {
        chamados = chamados.filter(c => c.solicitanteId === user.id);
    } else if (user.role === 'funcionario') {
        chamados = chamados.filter(c => c.responsavelId === user.id || c.status === 'Aberto');
    }

    if (fStatus) chamados = chamados.filter(c => c.status === fStatus);
    if (fPrioridade) chamados = chamados.filter(c => c.prioridade === fPrioridade);
    if (fCategoria) chamados = chamados.filter(c => c.categoria === fCategoria);

    const finalizados = chamados.filter(c => c.status === 'Resolvido' || c.status === 'Cancelado');
    const ativos = chamados.filter(c => c.status !== 'Resolvido' && c.status !== 'Cancelado');

    const container = document.getElementById('lista-chamados');

    const renderCard = (c) => {
        let acoes = `<button onclick="verDetalheChamado('${c.id}')">Ver Detalhes</button>`;
        if (user.role === 'funcionario' && c.status === 'Aberto') {
            acoes += ` <button class="btn-success" onclick="assumirChamado('${c.id}')">Assumir</button>`;
        }
        if ((user.role === 'funcionario' && c.responsavelId === user.id) || user.role === 'administrador') {
            acoes += ` <button class="btn-warning" onclick="verDetalheChamado('${c.id}')">Responder</button>`;
        }
        if ((c.solicitanteId === user.id || user.role === 'administrador') && c.status !== 'Cancelado' && c.status !== 'Resolvido') {
            acoes += ` <button class="btn-danger" onclick="cancelarChamado('${c.id}')">Cancelar</button>`;
        }
        if (user.role === 'administrador' && (c.status === 'Resolvido' || c.status === 'Cancelado')) {
            acoes += ` <button class="btn-danger" onclick="excluirChamado('${c.id}')">Excluir</button>`;
        }
        return `
        <div class="chamado-card">
            <div class="chamado-header">
                <div>
                    <div class="chamado-title">${c.titulo}</div>
                    <div class="chamado-meta">#${c.id} | ${c.categoria} | aberto em ${formatarData(c.dataAbertura)}</div>
                </div>
                <div>
                    <span class="badge status-${c.status.replace(/\s/g, '-')}">${c.status}</span>
                    <span class="badge prioridade-${c.prioridade.replace(/\s/g, '-')}">${c.prioridade}</span>
                </div>
            </div>
            <p>${c.descricao}</p>
            <div class="chamado-meta">
                <strong>Solicitante:</strong> ${c.solicitanteNome} |
                <strong>Responsável:</strong> ${c.responsavelNome || 'Não atribuído'}
            </div>
            <div class="chamado-actions">${acoes}</div>
        </div>`;
    };

    let html = '';

    if (ativos.length === 0 && finalizados.length === 0) {
        html = '<p>Nenhum chamado encontrado.</p>';
    } else {
        if (ativos.length > 0) {
            html += ativos.map(renderCard).join('');
        } else {
            html += '<p style="color:#7f8c8d;margin-bottom:20px;">Nenhum chamado ativo no momento.</p>';
        }

        if (finalizados.length > 0) {
            html += `
            <div style="margin-top:30px;">
                <div onclick="toggleFinalizados()" style="cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 16px;background:#ecf0f1;border-radius:8px;margin-bottom:10px;user-select:none;">
                    <span style="font-weight:bold;color:#2c3e50;">📋 Chamados Finalizados</span>
                    <span style="background:#95a5a6;color:white;border-radius:12px;padding:2px 10px;font-size:0.85rem;">${finalizados.length}</span>
                    <span id="seta-finalizados" style="margin-left:auto;color:#7f8c8d;font-size:0.9rem;">▼ mostrar</span>
                </div>
                <div id="lista-finalizados" style="display:none;">
                    ${finalizados.map(renderCard).join('')}
                </div>
            </div>`;
        }
    }

    container.innerHTML = html;
}

function toggleFinalizados() {
    const lista = document.getElementById('lista-finalizados');
    const seta = document.getElementById('seta-finalizados');
    if (lista.style.display === 'none') {
        lista.style.display = 'block';
        seta.textContent = '▲ ocultar';
    } else {
        lista.style.display = 'none';
        seta.textContent = '▼ mostrar';
    }
}

function limparFiltros() {
    document.getElementById('filtro-status').value = '';
    document.getElementById('filtro-prioridade').value = '';
    document.getElementById('filtro-categoria').value = '';
    aplicarFiltros();
}

function abrirChamado(e) {
    e.preventDefault();
    const user = getSession();
    const titulo = document.getElementById('chamado-titulo').value;
    const descricao = document.getElementById('chamado-descricao').value;
    const categoria = document.getElementById('chamado-categoria').value;
    const prioridade = document.getElementById('chamado-prioridade').value;

    const novo = {
        id: gerarId(), titulo, descricao, categoria, prioridade,
        dataAbertura: Date.now(),
        solicitanteId: user.id, solicitanteNome: user.nome,
        status: 'Aberto', responsavelId: '', responsavelNome: '',
        resposta: '',
        historico: [
            { data: Date.now(), acao: 'Chamado aberto', autorId: user.id, autorNome: user.nome, observacao: descricao }
        ]
    };

    const chamados = getChamados();
    chamados.push(novo);
    save('wh_chamados', chamados);

    document.getElementById('form-novo-chamado').reset();
    alert('Chamado aberto com sucesso!');
    navegar('chamados');
}

function assumirChamado(id) {
    const user = getSession();
    const chamados = getChamados();
    const c = chamados.find(x => x.id === id);
    c.responsavelId = user.id;
    c.responsavelNome = user.nome;
    c.status = 'Em análise';
    c.historico.push({
        data: Date.now(), acao: 'Chamado assumido', autorId: user.id, autorNome: user.nome,
        observacao: 'Funcionário assumiu o atendimento'
    });
    save('wh_chamados', chamados);
    renderizarChamados();
}

function cancelarChamado(id) {
    if (!confirm('Deseja cancelar este chamado?')) return;
    const user = getSession();
    const chamados = getChamados();
    const c = chamados.find(x => x.id === id);
    c.status = 'Cancelado';
    c.historico.push({
        data: Date.now(), acao: 'Chamado cancelado', autorId: user.id, autorNome: user.nome,
        observacao: 'Cancelado pelo usuário'
    });
    save('wh_chamados', chamados);
    renderizarChamados();
}

function excluirChamado(id) {
    if (!confirm('Deseja excluir este chamado permanentemente?')) return;
    let chamados = getChamados();
    chamados = chamados.filter(c => c.id !== id);
    save('wh_chamados', chamados);
    renderizarChamados();
}

function verDetalheChamado(id) {
    const chamados = getChamados();
    const c = chamados.find(x => x.id === id);
    const user = getSession();

    let historicoHtml = '<div class="timeline">';
    if (c.historico && c.historico.length > 0) {
        historicoHtml += c.historico.map(h => `
            <div class="timeline-item">
                <div class="timeline-data">${formatarData(h.data)}</div>
                <div class="timeline-autor">${h.autorNome}</div>
                <div class="timeline-acao"><strong>${h.acao}</strong></div>
                <div class="timeline-acao">${h.observacao}</div>
            </div>
        `).join('');
    } else {
        historicoHtml += '<p>Sem movimentações.</p>';
    }
    historicoHtml += '</div>';

    let respostaHtml = '';
    const podeResponder = (user.role === 'funcionario' && c.responsavelId === user.id) || user.role === 'administrador';
    const alunoPodeResponder = user.role === 'aluno' && c.solicitanteId === user.id && c.status === 'Em atendimento';

    if (podeResponder && c.status !== 'Resolvido' && c.status !== 'Cancelado') {
        respostaHtml = `
            <div class="card" style="margin-top:20px;">
                <h3>Responder / Atualizar</h3>
                <textarea id="resposta-input" placeholder="Digite sua resposta ou andamento">${c.resposta || ''}</textarea>
                <select id="status-input">
                    <option value="Aberto" ${c.status === 'Aberto' ? 'selected' : ''}>Aberto</option>
                    <option value="Em análise" ${c.status === 'Em análise' ? 'selected' : ''}>Em análise</option>
                    <option value="Em atendimento" ${c.status === 'Em atendimento' ? 'selected' : ''}>Em atendimento</option>
                    <option value="Resolvido" ${c.status === 'Resolvido' ? 'selected' : ''}>Resolvido</option>
                    <option value="Cancelado" ${c.status === 'Cancelado' ? 'selected' : ''}>Cancelado</option>
                </select>
                <button onclick="responderChamado('${c.id}')">Salvar Atualização</button>
            </div>
        `;
    } else if (alunoPodeResponder) {
        respostaHtml = `
            <div class="card" style="margin-top:20px;">
                <h3>💬 Enviar Mensagem ao Atendente</h3>
                <p style="color:#7f8c8d;font-size:0.9rem;margin-bottom:8px;">Seu chamado está em atendimento. Você pode enviar informações adicionais ou tirar dúvidas com o atendente.</p>
                <textarea id="mensagem-aluno-input" placeholder="Digite sua mensagem..."></textarea>
                <button class="btn-success" onclick="enviarMensagemAluno('${c.id}')">Enviar Mensagem</button>
            </div>
        `;
        if (c.resposta) {
            respostaHtml += `<div class="card" style="margin-top:10px;"><h3>Última Resposta do Atendente</h3><p>${c.resposta}</p></div>`;
        }
    } else if (c.resposta) {
        respostaHtml = `<div class="card" style="margin-top:20px;"><h3>Resposta do Atendente</h3><p>${c.resposta}</p></div>`;
    }

    document.getElementById('detalhe-content').innerHTML = `
        <div class="card">
            <div class="chamado-header">
                <div>
                    <div class="chamado-title">${c.titulo}</div>
                    <div class="chamado-meta">${c.categoria} | aberto em ${formatarData(c.dataAbertura)}</div>
                </div>
                <div>
                    <span class="badge status-${c.status.replace(/\s/g, '-')}">${c.status}</span>
                    <span class="badge prioridade-${c.prioridade.replace(/\s/g, '-')}">${c.prioridade}</span>
                </div>
            </div>
            <p><strong>Descrição:</strong> ${c.descricao}</p>
            <p><strong>Solicitante:</strong> ${c.solicitanteNome} (${c.solicitanteId})</p>
            <p><strong>Responsável:</strong> ${c.responsavelNome || 'Não atribuído'}</p>
        </div>
        <div class="card">
            <h3>Histórico de Movimentações</h3>
            ${historicoHtml}
        </div>
        ${respostaHtml}
        <button onclick="navegar('chamados')">← Voltar para lista</button>
    `;
    navegar('detalhe-chamado');
}

function responderChamado(id) {
    const user = getSession();
    const resposta = document.getElementById('resposta-input').value;
    const status = document.getElementById('status-input').value;

    const chamados = getChamados();
    const c = chamados.find(x => x.id === id);
    c.resposta = resposta;
    c.status = status;
    c.historico.push({
        data: Date.now(), acao: `Status alterado para ${status}`,
        autorId: user.id, autorNome: user.nome, observacao: resposta
    });
    save('wh_chamados', chamados);
    alert('Chamado atualizado com sucesso!');
    verDetalheChamado(id);
}

function enviarMensagemAluno(id) {
    const user = getSession();
    const mensagem = document.getElementById('mensagem-aluno-input').value.trim();
    if (!mensagem) {
        alert('Digite uma mensagem antes de enviar.');
        return;
    }

    const chamados = getChamados();
    const c = chamados.find(x => x.id === id);
    c.historico.push({
        data: Date.now(),
        acao: 'Mensagem do aluno',
        autorId: user.id,
        autorNome: user.nome,
        observacao: mensagem
    });
    save('wh_chamados', chamados);
    alert('Mensagem enviada com sucesso!');
    verDetalheChamado(id);
}

function renderizarUsuarios() {
    const users = getUsers();
    const session = getSession();

    let html = '';
    users.forEach(u => {
        let acaoExcluir = '';
        if (session.role === 'administrador' && u.id !== session.id) {
            acaoExcluir = `<button class="btn-danger" onclick="excluirUsuario('${u.id}')">Excluir</button>`;
        }
        html += `
            <tr>
                <td>${u.nome}</td>
                <td>${u.email}</td>
                <td>${u.role}</td>
                <td>${u.matricula}</td>
                <td>${acaoExcluir}</td>
            </tr>
        `;
    });
    document.getElementById('tabela-usuarios').innerHTML = html;
}

function cadastrarUsuario(e) {
    e.preventDefault();
    const nome = document.getElementById('user-nome').value;
    const email = document.getElementById('user-email').value;
    const senha = document.getElementById('user-senha').value;
    const role = document.getElementById('user-role').value;
    const matricula = document.getElementById('user-matricula').value;

    const users = getUsers();
    users.push({ id: gerarId(), nome, email, senha, role, matricula });
    save('wh_users', users);

    document.getElementById('form-usuario').reset();
    renderizarUsuarios();
    alert('Usuário cadastrado!');
}

function excluirUsuario(id) {
    const session = getSession();
    if (id === session.id) {
        alert('Você não pode excluir o próprio usuário.');
        return;
    }
    const chamados = getChamados();
    const temChamados = chamados.some(c => c.solicitanteId === id || c.responsavelId === id);
    if (temChamados) {
        alert('Este usuário possui chamados associados. Exclua os chamados primeiro.');
        return;
    }
    if (!confirm('Deseja excluir este usuário permanentemente?')) return;
    let users = getUsers();
    users = users.filter(u => u.id !== id);
    save('wh_users', users);
    renderizarUsuarios();
    alert('Usuário excluído com sucesso!');
}

function renderizarEstoque() {
    const estoque = getEstoque();
    document.getElementById('tabela-estoque').innerHTML = estoque.map(item => `
        <tr>
            <td>${item.nome}</td>
            <td>${item.quantidade}</td>
            <td><span class="badge" style="background:#7f8c8d">${item.situacao}</span></td>
            <td>${item.localizacao}</td>
            <td><button class="btn-danger" onclick="excluirItemEstoque('${item.id}')">Excluir</button></td>
        </tr>
    `).join('');
}

function cadastrarItemEstoque(e) {
    e.preventDefault();
    const nome = document.getElementById('estoque-nome').value;
    const quantidade = parseInt(document.getElementById('estoque-qtd').value);
    const situacao = document.getElementById('estoque-situacao').value;
    const localizacao = document.getElementById('estoque-local').value;
    const observacao = document.getElementById('estoque-obs').value;

    const estoque = getEstoque();
    estoque.push({ id: gerarId(), nome, quantidade, situacao, localizacao, observacao });
    save('wh_estoque', estoque);

    document.getElementById('form-estoque').reset();
    renderizarEstoque();
    alert('Item adicionado ao estoque!');
}

function excluirItemEstoque(id) {
    if (!confirm('Deseja excluir este item?')) return;
    let estoque = getEstoque();
    estoque = estoque.filter(i => i.id !== id);
    save('wh_estoque', estoque);
    renderizarEstoque();
}

function renderizarNotificacoes() {
    const user = getSession();
    const chamados = getChamados().filter(c => c.solicitanteId === user.id && c.resposta);

    const container = document.getElementById('lista-notificacoes');
    if (chamados.length === 0) {
        container.innerHTML = '<p>Sem notificações no momento.</p>';
        return;
    }

    container.innerHTML = chamados.map(c => `
        <div class="card chamado-card">
            <h4>${c.titulo}</h4>
            <p><strong>Status:</strong> <span class="badge status-${c.status.replace(/\s/g, '-')}">${c.status}</span></p>
            <p><strong>Resposta:</strong> ${c.resposta}</p>
            <button onclick="verDetalheChamado('${c.id}')">Ver Detalhes</button>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    init();
    document.getElementById('login-form').addEventListener('submit', login);
    document.getElementById('form-novo-chamado').addEventListener('submit', abrirChamado);
    document.getElementById('form-usuario').addEventListener('submit', cadastrarUsuario);
    document.getElementById('form-estoque').addEventListener('submit', cadastrarItemEstoque);
});