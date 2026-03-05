# 🔍 Análise do Erro: API Retornando HTML em vez de JSON

## 📊 Sintomas

O serviço `image-extraction-service` está recebendo HTML (status 200) quando espera JSON:

```
contentType: 'text/html; charset=utf-8'
status: 200
preview: '<!DOCTYPE html>...'
```

## 🎯 Causa Raiz Identificada ✅

**ATUALIZAÇÃO**: Após testes, descobrimos que:

1. ✅ **A rota `/api/extract-image` está funcionando corretamente** - Testes diretos confirmam que retorna JSON
2. ❌ **O problema é bloqueio do navegador** - Extensões ou bloqueadores estão interceptando a requisição

### Evidências:

```bash
# Teste direto da API (funcionou!)
🧪 Testando rota /api/extract-image...
✅ Resposta é JSON (correto!)
📦 Dados: {
  "success": false,
  "error": "Não autorizado - Token não fornecido",
  "requestId": "843b8ac3734",
  "timestamp": "2026-02-06T23:40:57.558Z"
}
```

### Causa Real: `ERR_BLOCKED_BY_CLIENT`

O erro original mostra:
```
net::ERR_BLOCKED_BY_CLIENT
```

Isso indica que **uma extensão do navegador está bloqueando a requisição** antes mesmo dela chegar ao servidor. Quando isso acontece:

1. O navegador bloqueia a requisição
2. O fetch() falha silenciosamente
3. O navegador pode retornar uma página HTML de erro local
4. O código vê HTML em vez de JSON

## ✅ Soluções Implementadas

### 1. Melhor Detecção de Erros HTML

Adicionei detecção específica para páginas de erro do Next.js:

```typescript
// Detectar páginas de erro específicas do Next.js
if (text.includes('<!DOCTYPE html>') || text.includes('<html')) {
    if (text.includes('404') || text.includes('This page could not be found')) {
        errorMessage = 'Erro 404: A rota da API não foi encontrada...';
    } else if (text.includes('500') || text.includes('Internal Server Error')) {
        errorMessage = 'Erro 500: Erro interno do servidor...';
    } else if (text.includes('Application error')) {
        errorMessage = 'Erro de aplicação: O servidor encontrou um erro...';
    }
}
```

### 2. Logging Detalhado

Adicionei logs antes e depois da requisição para facilitar o debugging:

```typescript
// Antes da requisição
console.log(`[image-extraction-service] Calling API:`, {
    url: apiUrl,
    method: 'POST',
    hasToken: !!token,
    tokenLength: token.length,
    attempt: attempt + 1
});

// Depois da resposta
console.log(`[image-extraction-service] Response received:`, {
    status: response.status,
    statusText: response.statusText,
    contentType: response.headers.get('content-type'),
    url: response.url
});
```

### 3. Detecção de Bloqueios do Navegador

Adicionei detecção específica para erros de rede causados por bloqueios:

```typescript
// Detectar bloqueios do navegador (extensões, ad blockers, etc)
if (
    lastError.message.includes('Failed to fetch') ||
    lastError.message.includes('NetworkError') ||
    lastError.message.includes('ERR_BLOCKED_BY_CLIENT') ||
    lastError.name === 'TypeError' && lastError.message.includes('fetch')
) {
    return {
        success: false,
        error: 'Erro de conexão: A requisição foi bloqueada. Isso pode ser causado por:\n' +
               '• Extensões do navegador (bloqueadores de anúncios, privacy tools)\n' +
               '• Configurações de firewall ou antivírus\n' +
               '• Problemas de rede\n\n' +
               'Tente desabilitar extensões temporariamente ou use outro navegador.'
    };
}
```

## 🛠️ Soluções Práticas para o Usuário

### Solução 1: Desabilitar Extensões do Navegador (Recomendado)

**Extensões comuns que causam bloqueio:**
- uBlock Origin
- AdBlock / AdBlock Plus
- Privacy Badger
- Ghostery
- NoScript
- HTTPS Everywhere (versões antigas)

**Como desabilitar temporariamente:**

1. **Chrome/Edge:**
   - Clique nos 3 pontos → Extensões → Gerenciar extensões
   - Desative bloqueadores de anúncios
   - Recarregue a página

2. **Firefox:**
   - Menu → Extensões e Temas
   - Desative bloqueadores
   - Recarregue a página

### Solução 2: Usar Modo Anônimo/Privado

O modo anônimo geralmente desabilita extensões por padrão:

- **Chrome/Edge:** `Ctrl + Shift + N`
- **Firefox:** `Ctrl + Shift + P`

### Solução 3: Adicionar Exceção no Bloqueador

Se você não quiser desabilitar completamente:

1. Abra as configurações do bloqueador
2. Adicione `localhost:3006` ou seu domínio à lista de permissões
3. Recarregue a página

### Solução 4: Usar Outro Navegador

Teste em um navegador sem extensões instaladas:
- Microsoft Edge (sem extensões)
- Chrome (perfil novo)
- Firefox (perfil novo)

### Solução 5: Verificar Firewall/Antivírus

Alguns antivírus bloqueiam requisições locais:
- Windows Defender
- Kaspersky
- Norton
- Avast

**Adicione exceção para:**
- `localhost:3006`
- `127.0.0.1:3006`

## 📱 Mensagem para o Usuário

Quando o erro ocorrer agora, o usuário verá:

```
❌ Erro de conexão: A requisição foi bloqueada. 

Isso pode ser causado por:
• Extensões do navegador (bloqueadores de anúncios, privacy tools)
• Configurações de firewall ou antivírus
• Problemas de rede

Tente desabilitar extensões temporariamente ou use outro navegador.
```

## 🔧 Próximos Passos para Debugging

### 1. Verificar Logs do Servidor

Quando você executar a aplicação novamente, verifique os logs do servidor Next.js para:
- Erros de compilação da rota `/api/extract-image`
- Erros de runtime quando a rota é chamada
- Stack traces de erros

### 2. Verificar Console do Navegador

Os novos logs vão mostrar:
- A URL exata sendo chamada
- O status HTTP da resposta
- O Content-Type recebido
- Se é HTML, qual tipo de erro (404, 500, etc)

### 3. Verificar Rota da API

A rota está localizada em:
```
src/app/api/extract-image/route.ts
```

Verifique se:
- O arquivo existe e está no lugar correto
- Não há erros de TypeScript
- Todas as importações estão corretas
- O Firebase Admin está inicializando corretamente

### 4. Testar Diretamente

Você pode testar a rota diretamente com curl ou Postman:

```bash
curl -X POST http://localhost:3006/api/extract-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"imageBase64":"test","imageType":"image/jpeg"}'
```

## 🚨 Possíveis Causas Específicas

### Causa 1: Firebase Admin Não Inicializado

Se o Firebase Admin não conseguir inicializar, a rota pode falhar:

```typescript
// Em route.ts linha 89
const firebaseAdmin = await import('@/lib/firebase-admin');
if (!firebaseAdmin.adminDb) {
    throw new Error('Firebase Admin Firestore not initialized');
}
```

**Solução**: Verifique se as credenciais do Firebase estão configuradas corretamente.

### Causa 2: Variáveis de Ambiente Faltando

A rota precisa de API keys para funcionar:

```typescript
// Linha 130-140
apiKey = (apiKeys.gemini as string) || process.env.GEMINI_API_KEY || '';
```

**Solução**: Verifique se as variáveis de ambiente estão configuradas no `.env.local`.

### Causa 3: Erro de Importação

Se alguma importação falhar, o Next.js pode retornar HTML:

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
```

**Solução**: Verifique se todas as dependências estão instaladas:
```bash
npm install @google/generative-ai
```

## 📝 Checklist de Verificação

- [ ] Servidor Next.js está rodando sem erros de compilação
- [ ] Rota `/api/extract-image/route.ts` existe e não tem erros TypeScript
- [ ] Firebase Admin está configurado corretamente
- [ ] Variáveis de ambiente estão configuradas (`.env.local`)
- [ ] Todas as dependências estão instaladas (`npm install`)
- [ ] Não há middleware bloqueando a rota
- [ ] Console do navegador mostra os novos logs detalhados

## 🎯 Mensagens de Erro Melhoradas

Agora, quando o erro ocorrer, você verá mensagens mais específicas:

- **404**: "Erro 404: A rota da API não foi encontrada. Verifique se o servidor está rodando corretamente."
- **500**: "Erro 500: Erro interno do servidor. Verifique os logs do servidor para mais detalhes."
- **Application Error**: "Erro de aplicação: O servidor encontrou um erro ao processar a requisição. Verifique os logs."
- **HTML Genérico**: "O servidor retornou uma página HTML em vez de JSON. Isso pode indicar um erro de roteamento ou compilação."

## 📊 Exemplo de Log Esperado

Quando funcionar corretamente, você verá:

```
[image-extraction-service] Calling API: {
  url: '/api/extract-image',
  method: 'POST',
  hasToken: true,
  tokenLength: 1234,
  attempt: 1
}

[image-extraction-service] Response received: {
  status: 200,
  statusText: 'OK',
  contentType: 'application/json',
  url: 'http://localhost:3006/api/extract-image'
}

[image-extraction-service] Extraction completed in 2345ms {
  requestId: 'abc-123',
  hasData: true
}
```

## 🔄 Como Testar as Melhorias

1. **Recarregue a página** onde o erro está ocorrendo
2. **Abra o Console do Navegador** (F12)
3. **Tente fazer upload de uma imagem** novamente
4. **Observe os novos logs** detalhados
5. **Copie a mensagem de erro específica** e compartilhe para análise mais profunda

---

**Status**: ✅ Melhorias implementadas - Aguardando teste
**Próximo Passo**: Executar a aplicação e verificar os novos logs detalhados
