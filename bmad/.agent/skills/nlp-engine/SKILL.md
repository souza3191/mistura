# NLP Engine — Language Translation for AI Execution

Este motor de tradução transforma a intenção leiga do usuário em especificações técnicas precisas para despacho de agentes e skills.

## 🎯 Objetivo
Reduzir a ambiguidade e otimizar o consumo de tokens ao converter descrições vagas em comandos imperativos e técnicos que os agentes de domínio compreendem instantaneamente.

## 🛠️ Matriz de Tradução

### 🔴 Domínio: DEBUG
- **Leigo:** "não funciona", "deu pau", "sumiu", "tá quebrado"
- **Técnico:** `TASK: Root cause analysis + reproduction. ACTION: Trace input flow to {component}.`
- **Agente:** `depurador`

### 🎨 Domínio: FRONTEND
- **Leigo:** "tá feio", "muda a cor", "alinha isso", "mais moderno"
- **Técnico:** `TASK: UI/UX Refactor. ACTION: Update Tailwind tokens, spacing system, and glassmorphism levels.`
- **Agente:** `especialista-frontend`

### 🗄️ Domínio: BACKEND
- **Leigo:** "salva no banco", "manda pro servidor", "cria um endpoint"
- **Técnico:** `TASK: API/Data Persistency. ACTION: Create Prisma model + Express route + Zod validation.`
- **Agente:** `especialista-backend`

## ⚡ Protocolo de Compressão de Prompt
Para economizar tokens, a tradução deve seguir este formato:

1. **Imperativo:** Use sempre verbos de ação (Fix, Create, Analyze).
2. **Contexto Atômico:** Apenas arquivos e linhas necessários.
3. **No Fluff:** Remova "por favor", "eu gostaria", "poderia".
4. **Output Único:** Defina exatamente o que o agente deve retornar.

### Exemplo:
**Entrada:** "Mestre, por favor, você poderia dar uma olhada no porquê o formulário de cadastro de clientes não está salvando os dados no banco de dados local?"

**Tradução (Otimizada):**
`TASK: Fix Client registration form persistency. CTX: src/components/clients/Form.tsx + src/api/clients.ts. OUT: Root cause + Correction.`

## 🧠 Gatilhos de Ativação Automática (Contexto)
Sempre que detectar estas palavras-chave, carregue a tradução técnica correspondente:

| Gatilho | Ação de Tradução |
|---|---|
| "YOLO" | Modo Execução Rápida: Pular confirmação, aplicar fix direto. |
| "ELICIT" | Modo Investigação: Fazer perguntas estratégicas antes de agir. |
| "PRO" | Modo Corporativo: Aplicar padrões avançados de design/arquitetura. |

---
> **v1.0** — Parte integrante do SUPER-AGENTE v4.0.
