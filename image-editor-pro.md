# 🎨 Plano de Upgrade: Editor Pro (PRISMA Engine)

> **Status:** 🛠️ Fase de Planejamento (SOLUTIONING)
> **Versão:** 1.0
> **Objetivo:** Transformar as ferramentas de edição atuais em um editor unificado, performático e com recursos de nível profissional ("Super Funcional").

---

## 🔍 Auditoria Técnica (Pontos Cegos)

### 1. Foco em Tipografia e Presets
Atualmente, o editor tem presets genéricos. Falta uma biblioteca de "Looks" especializados para redes sociais (ex: Estilo Reels Legenda, Headline Minimalista, Impacto Promocional).
**Ação:** Desenvolver a **Social Text Engine** com 50+ novos presets agrupados por intenção (CTA, Headline, Citação).

### 2. Duplicidade e Inconsistência de Ferramentas
Existem dois editores (`CanvaEditor` e `ImageEditor`) com controles de texto diferentes.
**Ação:** Unificar sob a **PRISMA Engine**, garantindo que o usuário tenha o mesmo poder de edição em qualquer lugar do app.

### 3. Falta de Controle de Layout Magnético
O usuário perde muito tempo tentando centralizar textos ou equilibrar o layout.
**Ação:** Implementar **Layout Snap Auto** (Posições pré-definidas: Regra dos Terços, Centralizado Total, Overlay Inferior).

### 4. Recursos Faltantes (Must-Have)
- **Background Removal:** Função essencial para criar composições limpas.
- **Smart Crop:** Ferramenta de recorte não-destrutivo.
- **Advanced Filters:** Lut's ou gradientes de cor reais, não apenas filtros CSS.

---

## 🎨 Design Commitment: Technical Silk

- **Topological Choice:** HUD-style (Heads-Up Display). As ferramentas de texto "seguem" o cursor. Ao selecionar um texto, uma barra de ferramentas rápida (Floating Toolbar) aparece imediatamente acima dele com os controles de Preset, Fonte e Cor.
- **Risk Factor:** Typography Brutalism. Usaremos fontes de peso extremo (800-900) e kerning (espaçamento) negativo para um visual de agência de elite.
- **Cliché Liquidation:** Matar o layout "Editor Genérico". A interface será um **Dark Workspace** com foco total no post, usando **Signal Orange** apenas para botões de exportação.
- **Readability:** O foco total é na imagem. A UI será semitransparente (Glassmorphism técnico) para não obstruir o conteúdo.

---

## 🗺️ Task Breakdown

### Fase 1: Arquitetura e Unificação de Texto (P0)
- [ ] **Task 1.1:** Criar `PrismaEditorContainer.tsx` unificando a lógica de camadas de texto.
- [ ] **Task 1.2:** Expandir `textPresets.ts` com coleções: "Impacto Visual", "Estética Minimal", "Social Viral" e "Corporativo Prime".
- [ ] **Task 1.3:** Implementar controles avançados: `letterSpacing`, `lineHeight`, `textStroke` (contorno) e `textGlow`.
- [ ] **Task 1.4:** Migrar lógica de AI Inpaint como ferramenta secundária.

### Fase 2: Engine de Manipulação e Snap (P1)
- [ ] **Task 2.1:** Reconstruir `DraggableElement` com suporte a handles de precisão e rotação estável.
- [ ] **Task 2.2:** Adicionar Snapping Visual (linhas magnéticas) focado na **Regra dos Terços** (crucial para Instagram).
- [ ] **Task 2.3:** Implementar **Layout Templates Rápidos**: Botão que move o texto selecionado instantaneamente para posições estratégicas do post.

### Fase 3: Recursos Pro de Social Media (P2)
- [ ] **Task 3.1:** Ferramenta de **Remoção de Fundo (AI)** para destacar o sujeito e colocar o texto *atrás* dele (efeito Parallax Layer).
- [ ] **Task 3.2:** Desenvolver ferramenta de **Smart Crop** com presets (1:1, 4:5, 9:16).
- [ ] **Task 3.3:** Criar motor de filtros estilo "Instagram Pro" (Luts de tratamento de imagem).
- [ ] **Task 3.4:** Adicionar biblioteca de stickers e formas geométricas para "fundos de headline".

### Fase 4: Polish & Export (P3)
- [ ] **Task 4.1:** UI "Technical Silk" - Implementar HUD contextual acima do elemento selecionado.
- [ ] **Task 4.2:** Exportador HD - Garantir renderização em escala real (ignorar zoom do canvas no download).
- [ ] **Task 4.3:** Micro-interações - Animações de "snap", transições de aba suaves e feedback tátil visual.

---

## 🏁 Phase X: Verificação Final
- [ ] Sem cores púrpuras/violetas na UI principal (Purple Ban)
- [ ] Suporte total a teclado (Setas para Nudge, Del para apagar)
- [ ] Performance estável em imagens > 2000px
- [ ] Build de produção sem erros de lint

---
*Assinado: @frontend-specialist & @project-planner*
