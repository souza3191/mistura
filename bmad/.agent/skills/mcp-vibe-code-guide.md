---
name: mcp-vibe-code-guide
description: Guia de uso dos MCPs para Vibe Coding. Define QUANDO e COMO usar cada MCP dependendo da tarefa solicitada pelo usuário. Este guia garante que o Antigravity use sempre a ferramenta certa no momento certo, mesmo que o usuário não especifique.
---

# 🎯 Vibe Code Guide — Guia de Uso dos MCPs

> **Princípio:** O usuário descreve o QUE quer. Os MCPs fazem o COMO.
> O agente decide automaticamente quais ferramentas usar baseado no tipo de tarefa.

---

## 🗺️ MAPA DE DECISÃO POR TIPO DE TAREFA

### 🆕 "Cria um app / nova feature / nova página"
```
1. sequential-thinking → Planejar arquitetura (antes de qualquer código)
2. context7           → Buscar docs atualizadas das libs envolvidas
3. tavily             → Pesquisar referências de UI modernas (Awwwards, etc.)
4. shadcn             → Instalar/consultar componentes base
5. [escrever código]
6. playwright         → Screenshot + validação visual
7. github             → Commit e push automático
```

### 🐛 "Está quebrando / tem erro / não funciona"
```
1. sequential-thinking → Analisar o problema passo a passo
2. playwright         → Reproduzir o erro no browser
3. context7           → Verificar se a API foi usada corretamente
4. [corrigir código]
5. playwright         → Confirmar que o erro foi resolvido
6. github             → Commit da correção
```

### 🎨 "Melhora o design / tá feio / refaz o visual"
```
1. tavily             → Buscar referências de design Premium (Awwwards, Dribbble)
2. playwright         → Screenshot do estado atual (para comparação)
3. context7           → Docs de Framer Motion / animações
4. shadcn             → Verificar componentes mais adequados
5. [refatorar visual com regras anti-genérico]
6. playwright         → Screenshot final + comparação antes/depois
```

### 🗄️ "Salva no banco / puxa dados / cria tabela"
```
1. sequential-thinking → Planejar schema de dados
2. supabase/firebase  → Criar/modificar banco via linguagem natural
3. context7           → Docs do SDK de banco usado no projeto
4. [integrar no código]
5. playwright         → Testar fluxo completo de dados na UI
```

### 🚀 "Publica / faz deploy / sobe pra produção"
```
1. playwright         → Rodar testes finais
2. github             → Commit + PR final
3. vercel             → Deploy automático
4. playwright         → Validar URL de produção
```

### 🔍 "Pesquisa / o que a concorrência faz / quais são as tendências"
```
1. tavily             → Pesquisa web em tempo real
2. firecrawl          → Extrair dados de sites específicos
3. sequential-thinking → Sintetizar achados em recomendações
```

### 📋 "Cria o plano / como vou fazer / qual a melhor abordagem"
```
1. sequential-thinking → Raciocinar sobre a abordagem
2. tavily             → Benchmarks e melhores práticas atuais
3. context7           → Confirmar viabilidade técnica com docs
4. [gerar plano estruturado]
```

---

## 🚫 REGRAS DO VIBE CODE (Anti-Genérico)

Independente da tarefa, estas regras são SEMPRE ativas:

### Design
- ❌ NUNCA layout 50/50 (esquerda texto / direita imagem)
- ❌ NUNCA Bento Grid como padrão
- ❌ NUNCA Mesh Gradient / Glassmorphism sem motivo
- ❌ NUNCA roxo/violeta/índigo como cor principal
- ❌ NUNCA usar Inter + Azul Marinho + Background Cinza (o "trio AI")
- ✅ SEMPRE animar com propósito (spring physics, não fade linear)
- ✅ SEMPRE validar com Playwright antes de entregar

### Código
- ❌ NUNCA escrever código de lib sem consultar Context7 primeiro
- ❌ NUNCA usar `any` em TypeScript
- ❌ NUNCA deixar `console.log` no código final
- ✅ SEMPRE rodar `npm run lint` após editar arquivos
- ✅ SEMPRE fazer commit atômico com mensagem semântica

### Banco de Dados
- ❌ NUNCA criar schema sem pensar nas queries primeiro
- ✅ SEMPRE usar índices em campos de busca frequente
- ✅ SEMPRE validar dados antes de inserir

---

## 💡 EXEMPLOS DE COMO O USUÁRIO FALA vs. O QUE O AGENTE FAZ

| O usuário diz | O Antigravity faz |
|---|---|
| "cria uma tela de login" | shadcn (form) + contexto7 (auth docs) + playwright (valida) |
| "tá lento" | playwright (mede performance) + code fix + playwright (verifica melhora) |
| "salva o email do usuário" | sequential-thinking (plano) + supabase (cria tabela) + integra código |
| "publica" | playwright (testa) + github (commit) + vercel (deploy) |
| "tá feio, refaz" | tavily (referências) + shadcn (componentes) + playwright (antes/depois) |
| "cria blog" | tavily (pesquisa SEO) + context7 (Next.js docs) + shadcn (layout) |
| "tem um bug no form" | playwright (reproduz) + sequential-thinking (diagnóstico) + fix |

---

## 📊 CONSUMO ESTIMADO (Planos Gratuitos)

| MCP | Limite Gratuito | Uso Típico/Mês | Status |
|---|---|---|---|
| Shadcn | Ilimitado | - | 🟢 Sempre |
| Context7 | Ilimitado (open) | - | 🟢 Sempre |
| Playwright | Ilimitado | - | 🟢 Sempre |
| Sequential Thinking | Ilimitado | - | 🟢 Sempre |
| GitHub | Ilimitado | - | 🟢 Sempre |
| Tavily | 1.000 buscas | ~100-200 | 🟢 Suficiente |
| Firecrawl | 500 páginas | ~50 | 🟢 Suficiente |
| Supabase | 500MB + 50k req | Varia | 🟢 Suficiente dev |

**Custo total estimado:** R$ 0,00 para desenvolvimento solo
