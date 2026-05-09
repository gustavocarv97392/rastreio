// Carrega encomendas do localStorage E do arquivo de dados
let encomendas = JSON.parse(localStorage.getItem('encomendas')) || [];

// Função para carregar dados do servidor com proteção
async function carregarDadosServidor() {
    try {
        const response = await fetch('dados-encomendas.js?t=' + Date.now());
        if (response.ok) {
            const texto = await response.text();
            const match = texto.match(/const encomendasSalvas = (\[[\s\S]*?\]);/);
            if (match) {
                const dadosServidor = JSON.parse(match[1]);
                console.log(`📥 Carregados ${dadosServidor.length} encomendas do servidor`);
                return dadosServidor;
            }
        }
    } catch (error) {
        console.warn('Erro ao carregar do servidor:', error);
    }
    return [];
}

// Carrega e mescla todos os dados de forma segura
async function inicializarDados() {
    // Carrega do servidor
    const dadosServidor = await carregarDadosServidor();
    
    // Carrega do localStorage
    const dadosLocal = JSON.parse(localStorage.getItem('encomendas')) || [];
    
    // Carrega dados fixos
    const dadosFixosArray = (typeof dadosFixos !== 'undefined') ? dadosFixos : [];
    
    // Carrega backup
    const dadosBackup = (typeof encomendasBackup !== 'undefined') ? encomendasBackup : [];
    
    // MESCLA COMPLETA: servidor + local + fixos + backup
    let todosDados = [...dadosServidor];
    
    // Adiciona dados locais que não existem no servidor
    dadosLocal.forEach(enc => {
        if (!todosDados.find(e => e.id === enc.id)) {
            todosDados.push(enc);
        }
    });
    
    // Adiciona dados fixos que não existem
    dadosFixosArray.forEach(enc => {
        if (!todosDados.find(e => e.id === enc.id)) {
            todosDados.push(enc);
        }
    });
    
    // Adiciona backup que não existe em nenhum lugar
    dadosBackup.forEach(enc => {
        if (!todosDados.find(e => e.id === enc.id)) {
            todosDados.push(enc);
        }
    });
    
    // Remove duplicatas (mantém a mais recente de cada ID)
    const dadosUnicos = [];
    const idsVistos = new Set();
    
    todosDados.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    todosDados.forEach(enc => {
        if (!idsVistos.has(enc.id)) {
            idsVistos.add(enc.id);
            dadosUnicos.push(enc);
        }
    });
    
    // Ordena por data (mais recente primeiro)
    dadosUnicos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Atualiza variável global
    encomendas = dadosUnicos;
    
    // Salva no localStorage como backup
    localStorage.setItem('encomendas', JSON.stringify(encomendas));
    
    console.log(`🎯 TOTAL DE ENCOMENDAS CARREGADAS: ${encomendas.length}`);
    console.log('✅ Sistema inicializado com proteção total contra perda de dados!');
}

// Inicializa o sistema
inicializarDados();

// Lista de status possíveis
const statusList = [
    'Encomenda postada no centro de distribuição',
    'Encomenda em processamento na unidade de origem',
    'Encomenda em trânsito para centro de distribuição regional',
    'Encomenda recebida no centro de distribuição',
    'Encomenda em triagem para roteamento',
    'Encomenda em rota para cidade de destino',
    'Encomenda em centro de distribuição local',
    'Sua encomenda foi taxada. Para liberação, é necessário efetuar o pagamento da taxa. <a href="https://hub.payevo.com.br/pay/5f6b1331-4182-499e-899b-c7418f05bdb7" target="_blank" rel="noopener" style="display:inline-block;background:#1976d2;color:#fff;padding:6px 12px;border-radius:6px;text-decoration:none;font-weight:600;margin-top:6px;">clique aqui</a> para efetuar o pagamento.'
];

// Ícones para cada status
const iconesStatus = {
    'postada': '📦',
    'processamento': '🏭',
    'trânsito': '🚚',
    'recebida': '🏢',
    'triagem': '📋',
    'rota': '🗺️',
    'local': '🏣',
    'entrega': '🛵',
    'entregue': '✅',
    'taxa': '💳'
};

// Função para formatar data
function formatarData(data) {
    return new Date(data).toLocaleDateString('pt-BR') + ' ' + 
           new Date(data).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'});
}

// Função para gerar horário aleatório entre 09:00 e 17:00
function gerarHorarioAleatorio(dia) {
    // Usa o dia como seed para gerar sempre o mesmo horário para o mesmo dia
    const seed = dia * 12345;
    const random = Math.abs(Math.sin(seed)) * 1000;
    
    // Horário entre 09:00 e 17:00 (9 a 17 horas)
    const hora = 9 + Math.floor((random % 9)); // 9 a 17
    const minuto = Math.floor((random * 60) % 60); // 0 a 59
    
    return { hora, minuto };
}

// Função para obter o status com base nos dias passados
function obterStatus(createdAt) {
    const agora = new Date();
    const dataCriacao = new Date(createdAt);
    
    // Calcula quantos dias completos se passaram (meia-noite a meia-noite)
    const inicioDia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    const inicioDiaCriacao = new Date(dataCriacao.getFullYear(), dataCriacao.getMonth(), dataCriacao.getDate());
    const diffDias = Math.floor((inicioDia - inicioDiaCriacao) / (1000 * 60 * 60 * 24));
    
    let diasPassados = 0;
    
    // Verifica cada dia para ver se já passou do horário de atualização
    for (let dia = 1; dia <= diffDias && dia < statusList.length; dia++) {
        const horarioAtualizacao = gerarHorarioAleatorio(dia);
        const dataAtualizacao = new Date(dataCriacao);
        dataAtualizacao.setDate(dataAtualizacao.getDate() + dia);
        dataAtualizacao.setHours(horarioAtualizacao.hora, horarioAtualizacao.minuto, 0, 0);
        
        if (agora >= dataAtualizacao) {
            diasPassados = dia;
        } else {
            break;
        }
    }
    
    // Limita ao máximo de status disponíveis
    diasPassados = Math.min(diasPassados, statusList.length - 1);
    
    return {
        status: statusList[diasPassados],
        diasPassados: diasPassados,
        progresso: Math.min(Math.ceil((diasPassados / (statusList.length - 1)) * 100), 100)
    };
}

// Função para obter o ícone do status
function obterIconeStatus(status) {
    const statusLower = status.toLowerCase();
    
    if (statusLower.includes('taxa') || statusLower.includes('taxad') || statusLower.includes('pagamento')) return iconesStatus.taxa;
    if (statusLower.includes('processamento')) return iconesStatus.processamento;
    if (statusLower.includes('trânsito')) return iconesStatus['trânsito'];
    if (statusLower.includes('recebida')) return iconesStatus.recebida;
    if (statusLower.includes('triagem')) return iconesStatus.triagem;
    if (statusLower.includes('rota') && !statusLower.includes('entrega')) return iconesStatus.rota;
    if (statusLower.includes('local')) return iconesStatus.local;
    if (statusLower.includes('saiu para entrega')) return iconesStatus.entrega;
    if (statusLower.includes('rota de entrega')) return iconesStatus.entrega;
    if (statusLower.includes('entregue')) return iconesStatus.entregue;
    
    return iconesStatus.postada; // Ícone padrão
}

// Função para exibir a linha do tempo de status
function exibirLinhaDoTempo(encomenda) {
    const statusAtual = obterStatus(encomenda.createdAt);
    const statusIndex = statusList.indexOf(statusAtual.status);
    
    let html = `
        <div class="tracking-result">
            <div class="tracking-header">
                <div class="tracking-code">Encomenda: <strong>${encomenda.id}</strong></div>
                <div class="tracking-info">
                    <div><strong>Destinatário:</strong> ${encomenda.nome}</div>
                    <div><strong>Endereço:</strong> ${encomenda.endereco}</div>
                </div>
            </div>
            <div class="status-timeline">
    `;
    
    // Mostra todos os status até o atual
    for (let i = 0; i <= statusIndex; i++) {
        const dataStatus = new Date(encomenda.createdAt);
        dataStatus.setDate(dataStatus.getDate() + i);
        
        // Dia 0 (postagem) mantém o horário original do cadastro
        // Demais dias usam horário comercial aleatório (09:00 às 17:00)
        if (i > 0) {
            const horarioAleatorio = gerarHorarioAleatorio(i);
            dataStatus.setHours(horarioAleatorio.hora, horarioAleatorio.minuto, 0, 0);
        }
        
        html += `
            <div class="status-item ${i === statusIndex ? 'active' : ''}">
                <div class="status-icon">${obterIconeStatus(statusList[i])}</div>
                <div class="status-details">
                    <div class="status-text">${statusList[i]}</div>
                    <div class="status-date">${formatarData(dataStatus)}</div>
                </div>
                ${i === statusIndex ? '<div class="current-status">Status atual</div>' : ''}
            </div>
        `;
    }
    
    html += `
            </div>
        </div>
    `;
    
    document.getElementById('resultadoConsulta').innerHTML = html;
}

// Função para copiar o código de rastreio
function copiarCodigo(codigo) {
    navigator.clipboard.writeText(codigo).then(() => {
        const btn = document.querySelector('.btn-copy');
        if (btn) {
            const originalText = btn.textContent;
            btn.textContent = 'Código copiado!';
            btn.style.background = '#4CAF50';
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 2000);
        }
    });
}

// Função para consultar uma encomenda
function consultarEncomenda() {
    const codigo = document.getElementById('codigoRastreio').value.trim();
    const resultadoDiv = document.getElementById('resultadoConsulta');
    
    // Recarrega as encomendas do localStorage para garantir que estão atualizadas
    encomendas = JSON.parse(localStorage.getItem('encomendas')) || [];
    
    console.log('Código digitado:', codigo);
    console.log('Encomendas no localStorage:', encomendas);
    console.log('Total de encomendas:', encomendas.length);
    
    if (!codigo) {
        resultadoDiv.innerHTML = '<div class="error-message">Por favor, digite um código de rastreio.</div>';
        return;
    }
    
    // Procura a encomenda pelo ID
    const encomenda = encomendas.find(e => e.id === codigo);
    
    console.log('Encomenda encontrada:', encomenda);
    
    if (encomenda) {
        exibirLinhaDoTempo(encomenda);
    } else {
        resultadoDiv.innerHTML = `
            <div class="error-message">
                <div>Encomenda não encontrada.</div>
                <div>Código buscado: <strong>${codigo}</strong></div>
                <div style="font-size: 12px; margin-top: 10px;">Total de encomendas cadastradas: ${encomendas.length}</div>
                <a href="cadastro.html" class="btn-link">Cadastrar nova encomenda</a>
            </div>
        `;
    }
}

// Permite pressionar Enter para consultar
document.getElementById('codigoRastreio').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        consultarEncomenda();
    }
});

// Verifica se há um código na URL para consulta automática
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const codigo = urlParams.get('codigo');
    
    if (codigo) {
        document.getElementById('codigoRastreio').value = codigo;
        // Faz a consulta após um pequeno atraso para garantir que o DOM foi carregado
        setTimeout(() => consultarEncomenda(), 100);
    }
});
