# 🚀 Guia Rápido de Integração - Presets Premium

## Integração em 5 Passos

### 1️⃣ Atualizar o Tipo TextOverlay

Adicione suporte a múltiplas sombras no arquivo `types.ts`:

```typescript
// src/apps/impactar/types.ts

export interface TextOverlay {
  // ... campos existentes ...

  // ✅ ADICIONAR: Suporte a múltiplas sombras
  multipleShadows?: TextShadow[];  // Array de sombras compostas

  // Manter shadow único para compatibilidade
  shadow?: TextShadow;
}
```

### 2️⃣ Atualizar Renderização no Canvas

No componente que renderiza texto no canvas (provavelmente `CanvaEditor.tsx`):

```typescript
// Função de renderização de texto
function renderText(ctx: CanvasRenderingContext2D, textOverlay: TextOverlay) {
  // ... código existente de posicionamento, fonte, etc. ...

  // ✅ SUBSTITUIR código de shadow por este:
  if (textOverlay.multipleShadows && textOverlay.multipleShadows.length > 0) {
    // Renderizar múltiplas sombras
    textOverlay.multipleShadows.forEach((shadow, index) => {
      ctx.shadowOffsetX = shadow.offsetX;
      ctx.shadowOffsetY = shadow.offsetY;
      ctx.shadowBlur = shadow.blur;
      ctx.shadowColor = shadow.color;

      // Renderizar stroke
      if (textOverlay.strokeColor && textOverlay.strokeWidth && index === 0) {
        ctx.lineWidth = textOverlay.strokeWidth;
        ctx.strokeStyle = textOverlay.strokeColor;
        ctx.strokeText(textOverlay.text, x, y);
      }

      // Renderizar fill
      ctx.fillText(textOverlay.text, x, y);
    });

    // Limpar shadow para próximos elementos
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;
  } else if (textOverlay.shadow) {
    // Código existente de shadow único (compatibilidade)
    ctx.shadowOffsetX = textOverlay.shadow.offsetX;
    ctx.shadowOffsetY = textOverlay.shadow.offsetY;
    ctx.shadowBlur = textOverlay.shadow.blur;
    ctx.shadowColor = textOverlay.shadow.color;

    if (textOverlay.strokeColor && textOverlay.strokeWidth) {
      ctx.strokeText(textOverlay.text, x, y);
    }
    ctx.fillText(textOverlay.text, x, y);

    // Limpar shadow
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;
  }
}
```

### 3️⃣ Adicionar Tab de Presets no Inspector

No painel direito do editor (RightPanel ou similar):

```tsx
// src/apps/impactar/views/CanvaEditor.tsx

import { PresetGalleryPremium } from '../components/PresetGalleryPremium';

// Dentro do componente, adicionar nova tab:
<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList>
    <TabsTrigger value="design">Design</TabsTrigger>
    <TabsTrigger value="filters">Filtros</TabsTrigger>
    <TabsTrigger value="layers">Camadas</TabsTrigger>
    <TabsTrigger value="ai">IA</TabsTrigger>

    {/* ✅ ADICIONAR: Tab de Presets */}
    {selectedElementType === 'text' && (
      <TabsTrigger value="presets">Presets ✨</TabsTrigger>
    )}
  </TabsList>

  {/* Tabs existentes... */}

  {/* ✅ ADICIONAR: Conteúdo da tab de Presets */}
  <TabsContent value="presets">
    <PresetGalleryPremium
      currentText={selectedTextOverlay?.text}
      onPresetSelect={(preset) => applyPresetToSelected(preset)}
    />
  </TabsContent>
</Tabs>
```

### 4️⃣ Implementar Função de Aplicação de Preset

Adicione esta função no seu editor:

```typescript
// src/apps/impactar/views/CanvaEditor.tsx

import { PremiumTextPreset } from '../data';

function applyPresetToSelected(preset: PremiumTextPreset) {
  if (!selectedTextOverlay) return;

  const updatedOverlay: TextOverlay = {
    ...selectedTextOverlay,

    // Tipografia
    fontFamily: preset.style.fontFamily,
    fontSize: preset.style.fontSize,
    fontWeight: preset.style.fontWeight,
    lineHeight: preset.style.lineHeight,
    letterSpacing: preset.style.letterSpacing,
    textTransform: preset.style.textTransform,

    // Cores
    color: preset.style.color,
    backgroundColor: preset.style.backgroundColor ?? 'transparent',

    // ✅ IMPORTANTE: Aplicar múltiplas sombras
    multipleShadows: preset.style.multipleShadows,
    shadow: undefined, // Limpar shadow único

    // Stroke
    strokeColor: preset.style.strokeColor,
    strokeWidth: preset.style.strokeWidth,

    // Layout
    padding: preset.style.padding ?? 0,
    borderRadius: preset.style.borderRadius ?? 0,
    align: preset.style.align,
    opacity: preset.style.opacity ?? 100,
  };

  // Atualizar o elemento no estado
  updateTextOverlay(selectedTextOverlay.id, updatedOverlay);
}
```

### 5️⃣ Testar

1. **Selecione um elemento de texto**
2. **Abra a tab "Presets"**
3. **Clique em um preset**
4. **Verifique se o estilo foi aplicado**

---

## ⚡ Integração Rápida - Copiar/Colar

### Adicionar Imports no Editor

```typescript
// No topo do CanvaEditor.tsx ou TextEditor.tsx
import { PresetGalleryPremium } from '../components/PresetGalleryPremium';
import { PremiumTextPreset } from '../data';
import type { TextOverlay } from '../types';
```

### Função Completa de Aplicação (Copy-Paste Ready)

```typescript
/**
 * Aplica um preset premium a um elemento de texto
 */
const applyPresetToTextElement = useCallback(
  (preset: PremiumTextPreset, textOverlay: TextOverlay): TextOverlay => {
    return {
      ...textOverlay,
      // Tipografia
      fontFamily: preset.style.fontFamily,
      fontSize: preset.style.fontSize,
      fontWeight: preset.style.fontWeight,
      lineHeight: preset.style.lineHeight,
      letterSpacing: preset.style.letterSpacing,
      textTransform: preset.style.textTransform,
      // Cores
      color: preset.style.color,
      backgroundColor: preset.style.backgroundColor ?? textOverlay.backgroundColor,
      gradient: preset.style.gradient,
      // Efeitos (CRÍTICO: múltiplas sombras)
      multipleShadows: preset.style.multipleShadows,
      shadow: undefined, // Limpar shadow único
      strokeColor: preset.style.strokeColor,
      strokeWidth: preset.style.strokeWidth ?? 0,
      // Layout
      padding: preset.style.padding ?? textOverlay.padding,
      borderRadius: preset.style.borderRadius ?? textOverlay.borderRadius,
      align: preset.style.align,
      opacity: preset.style.opacity ?? textOverlay.opacity,
    };
  },
  []
);
```

### Handler de Seleção de Preset (Copy-Paste Ready)

```typescript
const handlePresetSelect = useCallback((preset: PremiumTextPreset) => {
  if (!selectedTextOverlay) {
    console.warn('Nenhum elemento de texto selecionado');
    return;
  }

  const updatedOverlay = applyPresetToTextElement(preset, selectedTextOverlay);

  // Atualizar no estado
  setTextOverlays(prev =>
    prev.map(overlay =>
      overlay.id === selectedTextOverlay.id ? updatedOverlay : overlay
    )
  );

  // Adicionar ao histórico (undo/redo)
  saveToHistory();

  // Feedback visual (opcional)
  toast.success(`Preset "${preset.name}" aplicado! ✨`);
}, [selectedTextOverlay, applyPresetToTextElement, saveToHistory]);
```

---

## 🎨 Melhorias Opcionais

### Adicionar Atalhos de Teclado

```typescript
// Aplicar preset aleatório com Shift+P
useEffect(() => {
  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.shiftKey && e.key === 'P') {
      const randomPreset = ALL_PREMIUM_PRESETS[
        Math.floor(Math.random() * ALL_PREMIUM_PRESETS.length)
      ];
      handlePresetSelect(randomPreset);
    }
  };

  window.addEventListener('keydown', handleKeyPress);
  return () => window.removeEventListener('keydown', handleKeyPress);
}, [handlePresetSelect]);
```

### Adicionar Botões de Acesso Rápido

```tsx
// Toolbar com atalhos para moods populares
<div className="flex gap-2 p-2 bg-gray-100 rounded">
  <Button
    size="sm"
    onClick={() => {
      const preset = getPresetsByMood('calmo')[0];
      handlePresetSelect(preset);
    }}
  >
    🧘 Calmo
  </Button>

  <Button
    size="sm"
    onClick={() => {
      const preset = getPresetsByMood('energia')[0];
      handlePresetSelect(preset);
    }}
  >
    ⚡ Energia
  </Button>

  <Button
    size="sm"
    onClick={() => {
      const preset = getPresetsByMood('luxo')[0];
      handlePresetSelect(preset);
    }}
  >
    ✨ Luxo
  </Button>
</div>
```

### Adicionar Preview ao Vivo

```tsx
// Mostrar preview do preset antes de aplicar
<div
  className="preview"
  style={{
    fontFamily: preset.style.fontFamily,
    fontSize: preset.style.fontSize,
    color: preset.style.color,
    textShadow: preset.style.multipleShadows
      ?.map(s => `${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.color}`).join(', '),
  }}
>
  {selectedTextOverlay?.text || 'Preview'}
</div>
```

---

## ✅ Checklist de Integração

- [ ] Atualizar tipo `TextOverlay` com `multipleShadows?: TextShadow[]`
- [ ] Atualizar função de renderização de canvas para suportar múltiplas sombras
- [ ] Importar `PresetGalleryPremium` component
- [ ] Adicionar tab "Presets" no painel direito
- [ ] Implementar função `applyPresetToSelected`
- [ ] Conectar callback `onPresetSelect`
- [ ] Testar com elemento de texto selecionado
- [ ] Verificar que sombras múltiplas renderizam corretamente
- [ ] Adicionar ao histórico (undo/redo)
- [ ] Opcional: adicionar atalhos de teclado
- [ ] Opcional: adicionar toast notifications
- [ ] Opcional: adicionar analytics tracking

---

## 🆘 Problemas Comuns

### Preset não aplica

**Causa:** Elemento de texto não está selecionado

**Solução:**
```typescript
if (!selectedTextOverlay) {
  alert('Selecione um elemento de texto primeiro');
  return;
}
```

### Múltiplas sombras não aparecem

**Causa:** Renderização não foi atualizada

**Solução:** Verifique que está iterando sobre `multipleShadows` no canvas render

### Performance lenta

**Causa:** Muitas sombras sendo renderizadas

**Solução:** Limite sombras a 4 máximo:
```typescript
multipleShadows: preset.style.multipleShadows?.slice(0, 4)
```

---

## 📞 Suporte

Se tiver problemas, verifique:
1. Console do browser para erros
2. Imports estão corretos
3. Tipo `TextOverlay` foi atualizado
4. Função de renderização suporta `multipleShadows`

---

**Pronto! Seu editor agora tem 750+ presets profissionais! 🎉**
