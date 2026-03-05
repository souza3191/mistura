# Task: Sistema de Otimização de Custos Inteligente

Este documento descreve e acompanha a implementação do sistema de redução de custos para geração de imagens e textos utilizando modelos Google (Imagen, Nano Banana e Gemini).

---

## 📅 Status de Implementação

- [x] **Fase 1: Smart Routing & Modelos Fast** (Finalizado)
- [x] **Fase 2: Asset Optimization (1K Resolution)** (Finalizado)
- [x] **Fase 3: Prompt Engineering v2.0 (Efficiency)** (Finalizado)
- [x] **Fase 4: UI Mission Control (Cost Transparency)** (Finalizado)

---

## 🛠️ Detalhamento das Tarefas

### 1. Smart Routing & Modelos Fast
- [x] Alterar `DEFAULT_CONFIG` para modelos Fast em `apiService.ts` e `GlobalSettingsModal.tsx`.
- [x] Implementar mecanismo de fallback inteligente (Imagen Fast -> Nano Banana).
- [x] Otimizar o uso de `gemini-2.5-flash-lite` para tarefas de orquestração (Art Director).

### 2. Asset Optimization
- [x] Forçar resolução baseada em 1024x1024 (Imagen 4 Fast padrão).
- [x] Implementar parâmetros de compressão na API do Imagen 4 (via Smart Defaults).

### 3. Prompt Engineering v2.0
- [x] Reduzir verbosidade dos prompts do "Diretor de Arte" (redução de ~60% em tokens).
- [x] Otimizar prompt de logotipos para maior densidade de informação.
- [x] Substituídos modelos `gemini-2.0-flash` por `gemini-2.5-flash-lite` em tarefas auxiliares.

### 4. UI Mission Control
- [x] Adicionados badges visíveis ("⚡ ECONÔMICO", "💎 PREMIUM") no seletor de modelos.
- [x] Padronização visual dos custos no Cofre de Chaves.

---

## 🏁 Verificação Final
- [ ] Executar `python .agent/scripts/checklist.py .`
- [ ] Validar geração de imagem com o novo modelo padrão.
