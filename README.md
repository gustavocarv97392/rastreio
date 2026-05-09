# 📦 Sistema de Rastreamento de Encomendas - LogiTrack

Sistema simples para cadastrar e rastrear encomendas usando apenas HTML, CSS e JavaScript.

## 🚀 Como Usar

### Uso Local (Teste)

Basta abrir os arquivos HTML no navegador:

- **Consulta de encomendas**: `index.html`
- **Cadastro de encomendas**: `cadastro.html`

### Uso em Servidor (WordPress/VPS)

Para instalar no seu servidor WordPress:

📖 **[Leia o guia completo: INSTALACAO-WORDPRESS.md](INSTALACAO-WORDPRESS.md)**

Resumo:
1. Faça upload de todos os arquivos para uma pasta no WordPress
2. Configure permissões (666 para dados-encomendas.js)
3. Edite a URL no arquivo `script-cadastro.js`
4. Pronto! Os dados serão salvos automaticamente no servidor

## 📁 Onde Ficam Salvos os Rastreios?

Os rastreios ficam salvos em **dois lugares**:

### 1. localStorage do Navegador (temporário)
- Salva automaticamente quando você cadastra
- Funciona enquanto não limpar o cache do navegador

### 2. Arquivo `dados-encomendas.js` (PERMANENTE) ⭐

**No Servidor (WordPress/VPS):**
- Salva **automaticamente** no servidor via PHP
- Os dados ficam permanentes no arquivo
- Não precisa fazer nada manualmente!

**Localmente (Teste):**
- Faz download automático do arquivo atualizado
- Você substitui o arquivo antigo pelo novo

## 📝 Estrutura dos Dados

Cada encomenda é salva com:
- **id**: Código de rastreio único (timestamp)
- **nome**: Nome do destinatário
- **endereco**: Endereço de entrega
- **createdAt**: Data e hora de criação

Exemplo no arquivo `dados-encomendas.js`:
```javascript
const encomendasSalvas = [
    {
        "id": "1728163792000",
        "nome": "João Silva",
        "endereco": "Rua das Flores, 123 - São Paulo/SP",
        "createdAt": "2025-10-05T21:49:52.000Z"
    }
];
```

## 🔐 Senha de Acesso

A senha padrão para cadastrar encomendas é: **123**

Para alterar, edite o arquivo `script-cadastro.js` na linha:
```javascript
const SENHA_CORRETA = '123';
```

## 🛠️ Tecnologias Utilizadas

- **HTML** - Estrutura das páginas
- **CSS** - Estilização
- **JavaScript** - Lógica e funcionalidades
- **localStorage** - Armazenamento temporário
- **Arquivo JS** - Armazenamento permanente

## 📝 Funcionalidades

- ✅ Cadastro de encomendas com proteção por senha
- ✅ Consulta de rastreamento por código
- ✅ Linha do tempo de status simulada
- ✅ Exportação de dados para salvar no código
- ✅ Interface moderna e responsiva
- ✅ Funciona offline (sem servidor)

## 🔄 Backup dos Dados

**IMPORTANTE**: Faça backup do arquivo `dados-encomendas.js` para não perder seus dados!

Você pode:
1. Copiar o arquivo manualmente
2. Usar controle de versão (Git)
3. Fazer backup em nuvem

## 📂 Arquivos do Projeto

- `index.html` - Página de consulta
- `cadastro.html` - Página de cadastro
- `style.css` - Estilos
- `script-consulta.js` - Lógica da consulta
- `script-cadastro.js` - Lógica do cadastro
- `dados-encomendas.js` - **Dados salvos permanentemente**

## 📞 Suporte

Para dúvidas ou problemas, entre em contato através do site LogiTrack.
