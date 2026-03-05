# 🚀 Servidor Proxy Replicate

Este servidor proxy resolve problemas de CORS ao fazer chamadas para a API do Replicate diretamente do navegador.

## 📋 Por que precisamos disso?

Navegadores bloqueiam chamadas diretas para APIs externas (CORS). O proxy:
- ✅ Elimina erros de CORS
- ✅ Protege sua API key (não fica exposta no navegador)
- ✅ Gerencia polling e retries automaticamente
- ✅ Fornece proxy para download de imagens

## 🚀 Como usar

### Opção 1: Rodar tudo junto (Recomendado)

```bash
npm run dev:all
```

Isso inicia:
- Frontend (Vite) na porta **5173**
- Servidor Proxy na porta **3002**

### Opção 2: Rodar separadamente

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Servidor Proxy:**
```bash
npm run dev:server
```

## 🔧 Endpoints

### POST `/api/replicate/predict`
Gera imagens usando modelos Replicate

**Request:**
```json
{
  "modelId": "black-forest-labs/flux-schnell",
  "input": {
    "prompt": "A beautiful sunset",
    "aspect_ratio": "1:1",
    "output_format": "png"
  },
  "apiKey": "r8_..."
}
```

**Response:**
```json
{
  "output": ["https://replicate.delivery/..."]
}
```

### GET `/api/image-proxy?url=...`
Baixa imagens evitando CORS

**Exemplo:**
```
GET /api/image-proxy?url=https://replicate.delivery/pbxt/abc123.png
```

## 🔍 Health Check

```bash
curl http://localhost:3002/health
```

## 🐛 Troubleshooting

### Erro: "Servidor proxy não está rodando"

**Solução:** Certifique-se de que o servidor está rodando:
```bash
npm run dev:server
```

### Porta 3002 já está em uso

**Solução:** Mude a porta no arquivo `server.ts`:
```typescript
const PORT = 3002; // ou outra porta disponível
```

E atualize as URLs no `apiService.ts`:
```typescript
const PROXY_URL = 'http://localhost:3002/api/replicate/predict';
```

## 📦 Dependências

- `express` - Servidor HTTP
- `cors` - Habilita CORS
- `tsx` - Executa TypeScript diretamente

## 🔐 Segurança

⚠️ **IMPORTANTE:** Este servidor é apenas para desenvolvimento local!

Para produção, você deve:
1. Mover a API key para variáveis de ambiente
2. Adicionar autenticação
3. Implementar rate limiting
4. Usar HTTPS

## 📝 Logs

O servidor mostra logs detalhados no console:
- `[Replicate Proxy]` - Chamadas à API
- `[Image Proxy]` - Downloads de imagens

## 🎯 Próximos Passos

Para deploy em produção, considere:
- Usar Vercel Serverless Functions
- AWS Lambda
- Google Cloud Functions
- Ou qualquer plataforma que suporte Node.js
