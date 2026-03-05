---
name: mcp-registry
description: Registro central de todos os MCPs disponíveis no sistema Antigravity. Consulte este arquivo antes de executar qualquer tarefa para saber quais ferramentas estão disponíveis. Os MCPs são ativados automaticamente quando necessário — o agente não precisa ser instruído manualmente.
---

# 🧰 MCP Registry — Antigravity Toolbox

Este é o **índice central de ferramentas** do sistema Antigravity.
Os MCPs aqui registrados são carregados automaticamente pelo Claude Desktop e ficam **sempre disponíveis** sem necessidade de reinstalação.

---

## 🎨 DESIGN & VISUAL

### `shadcn` — ShadCN UI Components
- **Quando usar:** Criação de qualquer componente de interface (botões, modais, formulários, tabelas, cards, navegação, dropdowns, etc.)
- **Poderes:** Busca, instala e documenta componentes do registro oficial Shadcn/ui
- **Regra:** Usar como BASE estrutural. Sempre personalizar visualmente depois.
- **Nunca:** Entregar componente Shadcn sem personalização de cores/tipografia/animações.

### `playwright` — Browser Automation & Visual Validation
- **Quando usar:** Após CREATE qualquer componente ou página visual
- **Poderes:** Abre navegador, tira screenshot, valida responsividade, detecta erros visuais
- **Fluxo obrigatório:** Cria código → roda server → screenshot → valida → corrige se necessário
- **Também usa para:** Testar formulários, fluxos de usuário, performance visual

---

## 🧠 INTELIGÊNCIA & PESQUISA

### `context7` — Live Documentation Engine
- **Quando usar:** SEMPRE que usar qualquer biblioteca (React, Tailwind, Firebase, Framer Motion, etc.)
- **Poderes:** Busca a documentação EXATA e ATUALIZADA da versão instalada no projeto
- **Problema que resolve:** Elimina alucinações sobre APIs desatualizadas
- **Regra de ouro:** Nunca escrever código de uma lib sem consultar Context7 primeiro.

### `sequential-thinking` — Step-by-Step Reasoning
- **Quando usar:** Tarefas complexas com múltiplos passos (arquitetura, debugging, planejamento)
- **Poderes:** Força raciocínio estruturado, evita saltar para conclusões erradas
- **Especialmente útil em:** Bugs difíceis, decisões de arquitetura, planejamento de features

### `tavily` — Real-Time Web Search
- **Quando usar:** Pesquisa de mercado, tendências de design, benchmarks, soluções técnicas atuais
- **Poderes:** Busca na web com resultados limpos e estruturados para a IA
- **Casos de uso:** Verificar padrões de UI modernos, pesquisar concorrentes, buscar libs novas
- **Custo:** Plano grátis (1.000 buscas/mês) — suficiente para desenvolvimento solo

### `firecrawl` — Web Content Extraction
- **Quando usar:** Precisa extrair conteúdo estruturado de um site específico
- **Poderes:** Converte qualquer site em dados limpos para a IA usar
- **Casos de uso:** Inspiração de design (Awwwards, Dribbble), dados de concorrentes, documentação externa

---

## 🗄️ BACKEND & BANCO DE DADOS

### `supabase` — Database via Natural Language
- **Quando usar:** Criação de tabelas, queries, autenticação, storage
- **Poderes:** Gerencia banco PostgreSQL completo via linguagem natural
- **Fluxo:** "Crie uma tabela de usuários com email e data de cadastro" → executa direto
- **Custo:** Plano grátis generoso (projetos ilimitados com até 500MB)

### `firebase` *(via Google MCP)*
- **Quando usar:** Projetos que já usam Firebase (como Closet.ai)
- **Poderes:** Firestore, Auth, Functions, Rules via linguagem natural
- **Custo:** Plano Spark (grátis) cobre a maioria dos projetos em desenvolvimento

---

## 🚀 DEPLOY & VERSIONAMENTO

### `github` — Git & Repository Management
- **Quando usar:** Ao finalizar qualquer feature ou correção
- **Poderes:** Commit, push, criação de PR, gestão de issues, análise de código
- **Fluxo automático:** Termina feature → commit com mensagem semântica → push
- **Setup:** Requer GITHUB_PERSONAL_ACCESS_TOKEN no config

### `vercel` *(via CLI/MCP)*
- **Quando usar:** Deploy de aplicações Next.js/React
- **Poderes:** Deploy automático, preview URLs, variáveis de ambiente
- **Custo:** Plano Hobby (grátis) para projetos pessoais

---

## 📊 PRODUTIVIDADE & NEGÓCIO

### `notion` — Knowledge & Project Management
- **Quando usar:** Atualizar roadmap, criar documentação, registrar decisões
- **Poderes:** Cria, edita e busca páginas, databases e tarefas no Notion
- **Custo:** Plano grátis do Notion

---

## ⚙️ CONFIGURAÇÃO (claude_desktop_config.json)

O arquivo de configuração fica em: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["-y", "shadcn-mcp-server"]
    },
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    },
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    },
    "sequential-thinking": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sequential-thinking"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "SEU_TOKEN_AQUI"
      }
    },
    "tavily": {
      "command": "npx",
      "args": ["-y", "tavily-mcp"],
      "env": {
        "TAVILY_API_KEY": "SUA_CHAVE_AQUI"
      }
    },
    "firecrawl": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "SUA_CHAVE_AQUI"
      }
    }
  }
}
```

> **Nota:** Substitua `SEU_TOKEN_AQUI` pelos tokens reais. Tavily e Firecrawl têm cadastro grátis.
> Após editar o arquivo, **reinicie o Claude Desktop** para carregar os novos MCPs.

---

## 🔁 REGRAS DE USO AUTOMÁTICO

Quando ativado pelo Antigravity, este registry define a seguinte hierarquia:

1. **Antes de qualquer lib** → Context7 primeiro
2. **Ao criar UI** → Shadcn como base
3. **Após criar UI** → Playwright para validar visualmente
4. **Pesquisa de mercado** → Tavily
5. **Banco de dados** → Supabase ou Firebase (dependendo do projeto)
6. **Ao finalizar** → GitHub para commit/push
7. **Tarefas complexas** → Sequential Thinking ativo
