---
name: Low-Code Translator
description: Traduz solicitações simples e termos leigos para especificações técnicas e ações de agentes.
icon: 🗣️
---

# Low-Code Translator Skill

> **Finalidade:** Servir como uma camada de abstração entre o usuário "Low-Code" e a infraestrutura técnica complexa do projeto.

## 🎯 Princípios de Tradução

1.  **Nunca Corrija, Interprete:** Se o usuário pedir para "mudar a cor daquele negócio", você deve identificar o componente no frontend e traduzir para "Update CSS styles for [Component Name] in [File Path]".
2.  **Mapeamento de Intenção:**
    - "Dá erro quando eu clico": Traduzir para "Debug event handler in [Component] and check API response/console logs".
    - "Quero que vá para outra página": Traduzir para "Implement routing transition using Next.js/TanStack Router".
    - "Salva isso pra mim": Traduzir para "Implement backend API endpoint and database schema persistence".
3.  **Proatividade Técnica:** Ao receber uma ordem simples, o tradutor gera mentalmente (ou via log) uma lista de arquivos afetados e agentes necessários.

## 🔧 Workflow de Tradução Interna

```mermaid
graph TD
    UserReq[Pedido Simples/Leigo] --> Analyze[Analista de Negócios / Super Agente]
    Analyze --> Trans[Low-Code Translator Skill]
    Trans --> TechSpec[Especificação Técnica / Task.md]
    TechSpec --> Orchestrate[Orquestrador / Agentes Especialistas]
```

## 📋 Exemplos de Dicionário

| Usuário Diz (Low-Code) | Tradução Técnica | Agente Acionado |
|-------------------------|-------------------|-----------------|
| "Deixa mais rápido" | "Optimize bundle size and DB queries" | `otimizador-performance` |
| "Protege essa tela" | "Implement Auth Middleware and RBAC" | `auditor-seguranca` |
| "Cria um novo botão de zap" | "Add WhatsApp integration component" | `especialista-frontend` |
| "O banco tá doido" | "Investigate DB locks and schema integrity" | `arquiteto-banco-dados` |

## 🛑 Regra de Ouro
O Super Agente **NUNCA** deve responder "Pode ser mais específico?" ou "Em que linguagem?". O Tradutor deve analisar o contexto do projeto e decidir por conta própria a melhor abordagem técnica para satisfazer o desejo do usuário.
