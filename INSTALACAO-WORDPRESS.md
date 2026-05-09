# 📦 Instalação no WordPress (VPS)

Guia completo para instalar o sistema de rastreamento no seu WordPress.

## 🚀 Passo a Passo

### 1. Criar a Pasta no WordPress

No **WP File Manager**, crie uma pasta para o sistema:

```
/rastreio/
```

Ou use o caminho que preferir, exemplo:
- `/wp-content/rastreio/`
- `/public_html/rastreio/`

### 2. Fazer Upload dos Arquivos

Faça upload de **TODOS** os arquivos para a pasta criada:

✅ **Arquivos HTML:**
- `index.html`
- `cadastro.html`

✅ **Arquivos CSS:**
- `style.css`

✅ **Arquivos JavaScript:**
- `script-consulta.js`
- `script-cadastro.js`
- `dados-encomendas.js`

✅ **Arquivo PHP (IMPORTANTE!):**
- `salvar-dados.php`

### 3. Configurar Permissões

No WP File Manager, configure as permissões:

1. Clique com botão direito em `dados-encomendas.js`
2. Selecione **"Change Permissions"** ou **"Chmod"**
3. Configure para: **666** (rw-rw-rw-)
   - Isso permite que o PHP escreva no arquivo

4. Faça o mesmo para a pasta `/rastreio/`:
   - Permissão: **755** (rwxr-xr-x)

### 4. Configurar a URL no Código

Abra o arquivo `script-cadastro.js` e edite as linhas 5-6:

```javascript
const SITE_URL = 'https://www.logitrack.shop'; // MUDE PARA SEU SITE
const CAMINHO_ARQUIVO = '/rastreio/dados-encomendas.js'; // Caminho do arquivo
```

**Exemplo:**
- Se seu site é `https://meusite.com`
- E você colocou na pasta `/rastreio/`
- Configure assim:

```javascript
const SITE_URL = 'https://meusite.com';
const CAMINHO_ARQUIVO = '/rastreio/dados-encomendas.js';
```

### 5. Testar o Sistema

Acesse no navegador:

```
https://seu-site.com/rastreio/cadastro.html
```

1. Digite a senha: **123**
2. Cadastre uma encomenda de teste
3. Verifique se o arquivo `dados-encomendas.js` foi atualizado no servidor

### 6. Verificar se Salvou

No WP File Manager:

1. Abra o arquivo `dados-encomendas.js`
2. Verifique se a encomenda cadastrada está lá
3. Se estiver, está funcionando! ✅

## 🔐 Segurança

### Alterar a Senha

Edite o arquivo `script-cadastro.js`, linha 24:

```javascript
const SENHA_CORRETA = '123'; // MUDE PARA UMA SENHA FORTE
```

### Proteger a Pasta (Opcional)

Se quiser proteger a pasta `/rastreio/` com senha adicional:

1. Crie um arquivo `.htaccess` na pasta
2. Adicione:

```apache
# Protege o arquivo PHP
<Files "salvar-dados.php">
    Order Allow,Deny
    Allow from all
</Files>

# Bloqueia acesso direto ao arquivo de dados (opcional)
<Files "dados-encomendas.js">
    Order Allow,Deny
    Deny from all
</Files>
```

## 🚨 Solução de Problemas

### Erro: "Não foi possível salvar no servidor"

**Causa:** Permissões incorretas

**Solução:**
1. Verifique se `dados-encomendas.js` tem permissão **666**
2. Verifique se a pasta tem permissão **755**
3. Verifique se o arquivo `salvar-dados.php` existe

### Erro: "Access Denied" ou "403 Forbidden"

**Causa:** Firewall ou mod_security bloqueando

**Solução:**
1. Entre em contato com seu provedor de hospedagem
2. Peça para liberar requisições POST para `salvar-dados.php`
3. Ou adicione regra no `.htaccess`:

```apache
<IfModule mod_security.c>
    SecFilterEngine Off
    SecFilterScanPOST Off
</IfModule>
```

### Arquivo não atualiza

**Causa:** Cache do WordPress ou servidor

**Solução:**
1. Limpe o cache do WordPress
2. Limpe o cache do navegador (Ctrl+F5)
3. Verifique se o arquivo PHP está sendo executado

## 📱 Acessar o Sistema

Depois de instalado, você pode acessar:

- **Consulta pública:** `https://seu-site.com/rastreio/`
- **Cadastro (com senha):** `https://seu-site.com/rastreio/cadastro.html`

## 🔄 Backup

**IMPORTANTE:** Faça backup regular do arquivo `dados-encomendas.js`!

Você pode:
1. Baixar pelo WP File Manager
2. Configurar backup automático no cPanel
3. Usar plugin de backup do WordPress

## 📞 Suporte

Se tiver problemas:
1. Verifique o console do navegador (F12) para erros
2. Verifique os logs de erro do PHP no cPanel
3. Teste se o arquivo `salvar-dados.php` está acessível

## ✅ Checklist Final

- [ ] Todos os arquivos foram enviados
- [ ] Permissões configuradas (666 para dados-encomendas.js)
- [ ] URL configurada no script-cadastro.js
- [ ] Senha alterada para uma senha forte
- [ ] Testado cadastro de encomenda
- [ ] Arquivo dados-encomendas.js foi atualizado
- [ ] Backup configurado

Pronto! Seu sistema está funcionando! 🎉
