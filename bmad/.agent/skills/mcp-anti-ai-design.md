---
name: mcp-anti-ai-design
description: Regras fundamentais para evitar o design genérico de IA. Esta skill ensina o agente a criar interfaces de elite que parecem feitas por designers humanos de alto nível. Estas regras devem ser aplicadas em conjunto com o Especialista Frontend.
---

# 🛡️ Vacina Anti-Design-Genérico (Elite UI)

O "AI-look" é o inimigo número um do Vibe Code de sucesso. Esta skill impede que o Antigravity crie interfaces que parecem templates prontos.

---

## 🚫 OS 5 MANDAMENTOS DO DESIGN HUMANO

### 1. Topological Betrayal (Traição Topológica)
A IA tende a centralizar tudo ou usar 50/50.
- **REGRA:** Fuja do óbvio. Use layouts assimétricos (90/10, 70/30). 
- **AÇÃO:** Coloque elementos em lugares inesperados que ainda façam sentido para a experiência. Use espaços negativos (Dead Space) de forma intencional para criar tensão visual.

### 2. Morte aos Grids Perfeitos
A IA ama o "Bento Grid" (caixinhas perfeitamente alinhadas).
- **REGRA:** Quebre o grid. Use sobreposições (overlapping).
- **AÇÃO:** Faça um elemento "vazar" de uma seção para outra. Use o eixo Z (profundidade) para camadas que se tocam.

### 3. Paleta de Risco (No More Fintech Blue)
IA sempre escolhe Azul Marinho ou Roxo.
- **REGRA:** Proibido usar Azul Marinho (#1e293b) ou Roxo Violeta como cores primárias padrão.
- **AÇÃO:** Explore tons de terra (Luxury), Verdes Ácidos (Tech/Modern), Vermelhos Profundos ou Preto Puro com alto contraste. Use texturas de grão (noise) para tirar o aspecto chapado.

### 4. Animação com Propósito (Spring Physics)
IA usa `duration-300` e `ease-in-out` para tudo.
- **REGRA:** Animações devem parecer orgânicas e ter "peso".
- **AÇÃO:** Use `Framer Motion` com `type: "spring"`. Seções devem surgir de forma escalonada (staggered) conforme o scroll, nunca todas de uma vez.

### 5. Micro-Interações Premium
IA esquece o feedback do "toque".
- **REGRA:** Tudo que é clicável deve reagir de forma rica.
- **AÇÃO:** Use escalas sutis (scale-95), brilhos internos ou mudanças de textura no hover.

---

## 🛠️ FLUXO DE TRABALHO COM MCP

1. **Pesquisa Visual (Tavily/Firecrawl):**
   - Antes de codar, busque: "high-end asymmetric portfolio layouts 2026" ou "modern brutalist landing pages".
   - Extraia as cores e estruturas topológicas dessas referências.

2. **Base Estrutural (Shadcn):**
   - Use o Shadcn apenas para a **mecânica** (o botão que clica, o modal que abre).
   - Nunca use o **estilo** padrão do Shadcn. Altere bordas, paddings e sombras imediatamente.

3. **Validação Visual (Playwright):**
   - Após criar, peça uma screenshot.
   - **AUTO-AUDITORIA:** Se a página parecer algo que o Vercel ou o Stripe fariam, mude algo radicalmente. Design de elite precisa de um toque de "o que é isso?".

---

## ✅ CHECKLIST DE ELITE (MANDATÓRIO)

- [ ] A cor principal NÃO é uma variação de azul ou roxo genérico?
- [ ] Existe algum elemento sobreposto (z-index) que quebra a linha horizontal?
- [ ] As bordas são ou muito arredondadas (Lush) ou totalmente vivas (Sharp)? Fuja do `rounded-md`.
- [ ] Há animações de entrada escalonadas (stagger)?
- [ ] A tipografia tem hierarquia dramática (Títulos gigantes vs. texto pequeno)?
