// Dados das encomendas (armazenados no localStorage)
let encomendas = JSON.parse(localStorage.getItem('encomendas')) || [];

// Lista de status possíveis
const statusList = [
    'Encomenda postada no centro de distribuição',
    'Encomenda em processamento na unidade de origem',
    'Encomenda em trânsito para centro de distribuição regional',
    'Encomenda recebida no centro de distribuição',
    'Encomenda em triagem para roteamento',
    'Encomenda em rota para cidade de destino',
    'Encomenda em centro de distribuição local',
    'Encomenda saiu para entrega',
    'Objeto em rota de entrega',
    'Encomenda entregue ao destinatário'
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
    'entregue': '✅'
};

// Função para alternar entre as abas
function openTab(tabName) {
    // Esconde todas as abas
    const tabContents = document.getElementsByClassName('tab-content');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }
    
    // Remove a classe 'active' de todas as abas
    const tabs = document.getElementsByClassName('tab');
    for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
    }
    
    // Ativa a aba clicada
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
}

// Função para formatar data
function formatarData(data) {
    return new Date(data).toLocaleDateString('pt-BR') + ' ' + 
           new Date(data).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'});
}

// Função para obter o status com base nos dias passados
function obterStatus(createdAt) {
    const agora = new Date();
    const dataCriacao = new Date(createdAt);
    const diffTempo = agora - dataCriacao;
    const diffDias = Math.floor(diffTempo / (1000 * 60 * 60 * 24));
    
    // Limita o número de dias ao tamanho da lista de status
    const diasPassados = Math.min(diffDias, statusList.length - 1);
    
    return {
        status: statusList[diasPassados],
        diasPassados: diasPassados,
        progresso: Math.min(Math.ceil((diasPassados / (statusList.length - 1)) * 100), 100)
    };
}

// Função para obter o ícone do status
function obterIconeStatus(status) {
    const statusLower = status.toLowerCase();
    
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
        <div style="margin-bottom: 20px;">
            <h3>Encomenda: ${encomenda.id}</h3>
            <p>Destinatário: ${encomenda.nome}</p>
            <p>Endereço: ${encomenda.endereco}</p>
            <div class="status-timeline">
    `;
    
    // Mostra todos os status até o atual
    for (let i = 0; i <= statusIndex; i++) {
        const dataStatus = new Date(encomenda.createdAt);
        dataStatus.setDate(dataStatus.getDate() + i);
        
        html += `
            <div class="status-item ${i === statusIndex ? 'active' : ''}">
                <div class="status-icon">${obterIconeStatus(statusList[i])}</div>
                <div class="status-text">${statusList[i]}</div>
                <div class="status-date">${formatarData(dataStatus)}</div>
                ${i === statusIndex ? '<div class="current-status">Status atual</div>' : ''}
            </div>
        `;
    }
    
    html += `
            </div>
            <div class="progress-container">
                <div class="progress-bar">
                    <div class="progress" style="width: ${statusAtual.progresso}%;"></div>
                </div>
                <div class="progress-text">${statusAtual.progresso}% concluído</div>
            </div>
        </div>
    `;
    
    document.getElementById('resultadoConsulta').innerHTML = html;
}

// Função para consultar uma encomenda
function consultarEncomenda() {
    const codigo = document.getElementById('codigoRastreio').value.trim();
    const resultadoDiv = document.getElementById('resultadoConsulta');
    
    if (!codigo) {
        resultadoDiv.innerHTML = '<div class="error-message" style="display:block;">Por favor, digite um código de rastreio.</div>';
        return;
    }
    
    // Procura a encomenda pelo ID
    const encomenda = encomendas.find(e => e.id === codigo);
    
    if (encomenda) {
        exibirLinhaDoTempo(encomenda);
    } else {
        resultadoDiv.innerHTML = '<div class="error-message" style="display:block;">Encomenda não encontrada. Verifique o código digitado.</div>';
    }
}

// Função para cadastrar uma nova encomenda
function cadastrarEncomenda() {
    const nome = document.getElementById('nome').value.trim();
    const endereco = document.getElementById('endereco').value.trim();
    const resultadoDiv = document.getElementById('resultadoCadastro');
    const erroDiv = document.getElementById('erroCadastro');
    
    // Esconde as mensagens anteriores
    resultadoDiv.style.display = 'none';
    erroDiv.style.display = 'none';
    
    // Validação
    if (!nome || !endereco) {
        erroDiv.textContent = 'Por favor, preencha todos os campos.';
        erroDiv.style.display = 'block';
        return;
    }
    
    // Cria um ID único (timestamp atual)
    const id = Date.now().toString();
    const createdAt = new Date().toISOString();
    
    // Cria o objeto da encomenda
    const novaEncomenda = {
        id: id,
        nome: nome,
        endereco: endereco,
        createdAt: createdAt
    };
    
    // Adiciona à lista de encomendas
    encomendas.push(novaEncomenda);
    
    // Salva no localStorage
    localStorage.setItem('encomendas', JSON.stringify(encomendas));
    
    // Limpa os campos
    document.getElementById('nome').value = '';
    document.getElementById('endereco').value = '';
    
    // Exibe mensagem de sucesso
    resultadoDiv.innerHTML = `
        Encomenda cadastrada com sucesso!<br>
        <strong>Código de rastreio: ${id}</strong><br>
        Anote este código para acompanhar sua encomenda.
    `;
    resultadoDiv.style.display = 'block';
    
    // Rola para a mensagem de sucesso
    resultadoDiv.scrollIntoView({ behavior: 'smooth' });
    
    // Muda para a aba de consulta após 3 segundos
    setTimeout(() => {
        openTab('consulta');
        document.getElementById('codigoRastreio').value = id;
        consultarEncomenda();
    }, 3000);
}

// Permite pressionar Enter para consultar
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        if (event.target.id === 'codigoRastreio') {
            consultarEncomenda();
        } else if (event.target.id === 'nome' || event.target.id === 'endereco') {
            cadastrarEncomenda();
        }
    }
}

// Adiciona os event listeners quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    // Adiciona os listeners de teclado
    document.getElementById('codigoRastreio').addEventListener('keypress', handleKeyPress);
    document.getElementById('nome').addEventListener('keypress', handleKeyPress);
    document.getElementById('endereco').addEventListener('keypress', handleKeyPress);
    
    // Verifica se há um código na URL para consulta automática
    const urlParams = new URLSearchParams(window.location.search);
    const codigo = urlParams.get('codigo');
    
    if (codigo) {
        document.getElementById('codigoRastreio').value = codigo;
        // Muda para a aba de consulta
        document.querySelector('.tab').click();
        // Faz a consulta após um pequeno atraso para garantir que a aba foi trocada
        setTimeout(() => consultarEncomenda(), 100);
    }
});
