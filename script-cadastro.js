// ============================================
// CONFIGURAÇÃO - EDITE AQUI
// ============================================
// Coloque a URL do seu site WordPress
const SITE_URL = 'https://www.logitrack.shop'; // MUDE PARA SEU SITE
const CAMINHO_ARQUIVO = '/rastreio/dados-encomendas.js'; // Caminho do arquivo no servidor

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

// Função para recuperar dados do backup em caso de perda
function recuperarDadosBackup() {
    if (typeof encomendasBackup !== 'undefined' && encomendasBackup.length > 0) {
        console.warn('🔄 Recuperando dados do backup...');
        encomendas = [...encomendasBackup];
        localStorage.setItem('encomendas', JSON.stringify(encomendas));
        return true;
    }
    return false;
}

// Função para verificar integridade dos dados
function verificarIntegridade() {
    // Se não há encomendas no arquivo nem no localStorage, tenta recuperar do backup
    if (encomendas.length === 0) {
        if (recuperarDadosBackup()) {
            console.log('✅ Dados recuperados do backup com sucesso!');
        }
    }
}

// Verifica integridade ao carregar
verificarIntegridade();

// Senha de acesso
const SENHA_CORRETA = '123';

// Função para verificar a senha
function verificarSenha() {
    const senhaDigitada = document.getElementById('senha').value;
    const erroDiv = document.getElementById('erroSenha');
    
    if (senhaDigitada === SENHA_CORRETA) {
        // Senha correta - mostra o formulário de cadastro
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('cadastroSection').style.display = 'block';
        
        // Foca no primeiro campo do formulário
        setTimeout(() => {
            document.getElementById('nome').focus();
        }, 100);
    } else {
        // Senha incorreta - mostra mensagem de erro
        erroDiv.textContent = 'Senha incorreta. Tente novamente.';
        erroDiv.style.display = 'block';
        document.getElementById('senha').value = '';
        document.getElementById('senha').focus();
        
        // Esconde a mensagem de erro após 3 segundos
        setTimeout(() => {
            erroDiv.style.display = 'none';
        }, 3000);
    }
}

// Função para formatar data
function formatarData(data) {
    return new Date(data).toLocaleDateString('pt-BR') + ' ' + 
           new Date(data).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'});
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
    
    // Exibe mensagem de sucesso com o código de rastreio
    resultadoDiv.innerHTML = `
        <div class="success-box">
            <strong>✅ Encomenda cadastrada com sucesso!</strong><br><br>
            <div class="tracking-code">
                <div class="tracking-title">Código de Rastreio:</div>
                <div class="tracking-number">${id}</div>
                <div class="tracking-info">Anote este código para acompanhar sua encomenda</div>
            </div>
            <p class="tracking-date">Data do cadastro: ${formatarData(createdAt)}</p>
            <button class="btn-copy" onclick="copiarCodigo('${id}')">Copiar Código</button>
            <div id="statusSalvamento" style="margin-top: 15px; padding: 10px; background: #fff3cd; border-radius: 8px; font-size: 14px;">
                ⏳ <strong>Salvando no servidor...</strong>
            </div>
        </div>
    `;
    
    resultadoDiv.style.display = 'block';
    
    // Rola para a mensagem de sucesso
    resultadoDiv.scrollIntoView({ behavior: 'smooth' });
    
    // Salva automaticamente no servidor (assíncrono)
    salvarAutomaticamente().then(sucesso => {
        const statusDiv = document.getElementById('statusSalvamento');
        if (statusDiv) {
            if (sucesso) {
                statusDiv.style.background = '#d4edda';
                statusDiv.innerHTML = '✅ <strong>Salvo no servidor com sucesso!</strong><br>Os dados estão permanentemente salvos.';
            } else {
                statusDiv.style.background = '#f8d7da';
                statusDiv.innerHTML = '⚠️ <strong>Arquivo baixado localmente.</strong><br>Substitua o arquivo <code>dados-encomendas.js</code> no servidor.';
            }
        }
    });
}

// Função para salvar automaticamente no servidor
async function salvarAutomaticamente() {
    // PRIMEIRO: Carrega todos os dados existentes no servidor
    let dadosExistentes = [];
    try {
        const response = await fetch('dados-encomendas.js?t=' + Date.now());
        if (response.ok) {
            const texto = await response.text();
            // Extrai apenas o array do arquivo
            const match = texto.match(/const encomendasSalvas = (\[[\s\S]*?\]);/);
            if (match) {
                dadosExistentes = JSON.parse(match[1]);
            }
        }
    } catch (error) {
        console.warn('Não foi possível carregar dados existentes:', error);
    }
    
    // MESCLA: Dados existentes + dados atuais + novos
    let todosDados = [...dadosExistentes];
    
    // Adiciona encomendas atuais que não existem no servidor
    encomendas.forEach(enc => {
        if (!todosDados.find(e => e.id === enc.id)) {
            todosDados.push(enc);
        }
    });
    
    // Remove duplicatas (mantém a mais recente)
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
    
    const codigo = `// ============================================
// DADOS DAS ENCOMENDAS - SALVOS PERMANENTEMENTE
// ============================================
// Este arquivo foi gerado automaticamente
// Última atualização: ${new Date().toLocaleString('pt-BR')}
// TOTAL DE ENCOMENDAS: ${dadosUnicos.length}

const encomendasSalvas = ${JSON.stringify(dadosUnicos, null, 4)};
`;
    
    try {
        // Tenta salvar no servidor via PHP
        const response = await fetch('salvar-dados.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                conteudo: codigo,
                arquivo: 'dados-encomendas.js'
            })
        });
        
        if (response.ok) {
            const resultado = await response.json();
            console.log('✅ Arquivo salvo no servidor:', resultado);
            console.log(`📊 Total de encomendas salvas: ${dadosUnicos.length}`);
            return true;
        } else {
            console.warn('⚠️ Não foi possível salvar no servidor, fazendo download local');
            baixarArquivoLocal(codigo);
            return false;
        }
    } catch (error) {
        console.warn('⚠️ Erro ao salvar no servidor, fazendo download local:', error);
        baixarArquivoLocal(codigo);
        return false;
    }
}

// Função auxiliar para baixar arquivo localmente (fallback)
function baixarArquivoLocal(codigo) {
    const blob = new Blob([codigo], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dados-encomendas.js';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
}

// Função para copiar o código de rastreio
function copiarCodigo(codigo) {
    navigator.clipboard.writeText(codigo).then(() => {
        const btn = document.querySelector('.btn-copy');
        const originalText = btn.textContent;
        btn.textContent = 'Código copiado!';
        btn.style.background = '#4CAF50';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 2000);
    });
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Permite pressionar Enter no campo de senha
    const senhaInput = document.getElementById('senha');
    if (senhaInput) {
        senhaInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                verificarSenha();
            }
        });
        senhaInput.focus();
    }
    
    // Permite pressionar Enter no campo de endereço para cadastrar
    const enderecoInput = document.getElementById('endereco');
    if (enderecoInput) {
        enderecoInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                cadastrarEncomenda();
            }
        });
    }
});
