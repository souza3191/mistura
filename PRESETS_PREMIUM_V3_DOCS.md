# 🎨 Sistema de Presets Premium V3.0

## Documentação Completa

Sistema profissional de presets de texto com qualidade de designer para editores de imagem estilo Canva.

---

## 📊 **Visão Geral**

### O Que Foi Criado

✅ **Design System Profissional**
- 20+ paletas de cores curadas por contexto
- Escalas tipográficas baseadas em Golden Ratio
- 12+ presets de sombras compostas
- 8+ configurações de gradientes
- Sistema de espaçamento consistente

✅ **750+ Presets de Texto Premium**
- Wellness & Terapia (200 presets)
- Marketing & Negócios (150 presets)
- Criador de Conteúdo (150 presets)
- Tendências 2025 (150 presets)
- Eventos & Celebrações (100 presets)

✅ **150+ Combos Profissionais**
- Composições completas com hierarquia visual
- Baseados em Golden Ratio e Rule of Thirds
- Grid de 12 colunas
- Contraste WCAG AAA

✅ **50+ Layouts de Agência**
- 25 layouts para Feed (1:1)
- 25 layouts para Story (9:16)
- 5 categorias (Minimal, Luxo, Bold, Editorial, Promocional)

✅ **Interface de Galeria Premium**
- Preview visual em tempo real
- Sistema de filtros avançados
- Busca inteligente
- Experiência estilo Canva

---

## 🏗️ **Estrutura de Arquivos**

```
src/apps/impactar/data/
├── designSystem.ts              # Sistema de design base
├── premiumPresetsV3.ts          # 200 presets base + estrutura
├── premiumPresetsExtended.ts    # 550 presets adicionais
├── professionalCombosV2.ts      # Combos com hierarquia profissional
├── agencyLayoutsV2.ts           # 50 layouts expandidos
└── index.ts                     # Exportações centralizadas

src/apps/impactar/components/
└── PresetGalleryPremium.tsx     # Galeria visual de presets
```

---

## 🎯 **Características dos Presets**

### Cada Preset Inclui:

```typescript
interface PremiumTextPreset {
  // Identidade
  id: string;
  name: string;                    // "Lótus Sereno"
  category: PresetCategory;        // wellness_terapia
  subcategory: string;             // "Calmo & Sereno"

  // Visual
  colorPalette: string[];          // ['#8B9D83', '#F5F5DC', '#D4A574']
  mood: string[];                  // ['calmo', 'natura l', 'paz']

  // Estilo Profissional
  style: {
    // Tipografia
    fontFamily: string;
    fontSize: number;              // Do TYPOGRAPHIC_SCALE
    fontWeight: number;
    lineHeight: number;            // Do LINE_HEIGHTS
    letterSpacing: number;         // Do LETTER_SPACING
    textTransform?: string;

    // Cores
    color: string;
    backgroundColor?: string;
    gradient?: GradientConfig;

    // Efeitos Compostos
    multipleShadows?: TextShadow[];  // Múltiplas sombras!
    strokeColor?: string;
    strokeWidth?: number;

    // Layout
    padding?: number;
    borderRadius?: number;
    align: 'left' | 'center' | 'right';
    opacity?: number;
  };

  // Contexto
  useCases: string[];              // ['post instagram', 'carousel']
  industry: string[];              // ['terapia', 'yoga', 'meditação']
  complexity: 'simples' | 'intermediário' | 'avançado';
  designPrinciples: string[];      // ['minimalismo', 'tranquilidade']
}
```

### Diferencial: Múltiplas Sombras

Cada preset pode ter **efeitos compostos** com múltiplas sombras:

```typescript
// Exemplo: Glow Premium
multipleShadows: [
  { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(212, 175, 55, 0.6)' },  // Glow dourado
  { offsetX: 0, offsetY: 8, blur: 20, color: 'rgba(0, 0, 0, 0.3)' },       // Drop shadow
  { offsetX: 0, offsetY: 0, blur: 60, color: 'rgba(212, 175, 55, 0.3)' },  // Outer glow
]

// Exemplo: Neon Cyberpunk
multipleShadows: [
  { offsetX: 0, offsetY: 0, blur: 20, color: 'rgba(0, 245, 255, 0.8)' },   // Inner glow
  { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(0, 245, 255, 0.6)' },   // Medium glow
  { offsetX: 0, offsetY: 0, blur: 60, color: 'rgba(0, 245, 255, 0.4)' },   // Outer glow
  { offsetX: 4, offsetY: 4, blur: 8, color: 'rgba(255, 0, 110, 0.5)' },    // Rosa offset
]

// Exemplo: 3D Extrudado
multipleShadows: Array.from({ length: 8 }, (_, i) => ({
  offsetX: i + 1,
  offsetY: i + 1,
  blur: 0,
  color: `rgba(0, 0, 0, ${0.1 - i * 0.01})`,
}))
```

---

## 📖 **Como Usar**

### 1. Importar Presets

```typescript
import {
  ALL_PREMIUM_PRESETS,
  getPresetsByCategory,
  getPresetsByMood,
  getPresetsByIndustry,
  getPalette,
} from './src/apps/impactar/data';

// Buscar todos os presets de Wellness
const wellnessPresets = getPresetsByCategory('wellness_terapia');

// Buscar presets por mood
const calmPresets = getPresetsByMood('calmo');
const energeticPresets = getPresetsByMood('energia');

// Buscar por indústria
const therapyPresets = getPresetsByIndustry('terapia');

// Obter paleta de cores
const palette = getPalette('calmSerenity');
console.log(palette.primary); // '#8B9D83'
```

### 2. Aplicar Preset a Elemento de Texto

```typescript
import { PremiumTextPreset } from './src/apps/impactar/data';

function applyPresetToTextElement(
  preset: PremiumTextPreset,
  textElement: TextOverlay
): TextOverlay {
  return {
    ...textElement,
    // Tipografia
    fontFamily: preset.style.fontFamily,
    fontSize: preset.style.fontSize,
    fontWeight: preset.style.fontWeight,
    lineHeight: preset.style.lineHeight,
    letterSpacing: preset.style.letterSpacing,
    textTransform: preset.style.textTransform,

    // Cores
    color: preset.style.color,
    backgroundColor: preset.style.backgroundColor,
    gradient: preset.style.gradient,

    // Efeitos (IMPORTANTE: múltiplas sombras!)
    multipleShadows: preset.style.multipleShadows,
    strokeColor: preset.style.strokeColor,
    strokeWidth: preset.style.strokeWidth,

    // Layout
    padding: preset.style.padding,
    borderRadius: preset.style.borderRadius,
    align: preset.style.align,
    opacity: preset.style.opacity,
  };
}

// Uso
const preset = wellnessPresets[0];
const updatedElement = applyPresetToTextElement(preset, currentTextElement);
```

### 3. Usar Combos Profissionais

```typescript
import {
  getCombosByCategory,
  getCombosByAspect,
  ProfessionalCombo,
} from './src/apps/impactar/data';

// Buscar combos para feed (1:1)
const feedCombos = getCombosByAspect('1:1');

// Buscar combos para story (9:16)
const storyCombos = getCombosByAspect('9:16');

// Buscar por categoria
const wellnessCombos = getCombosByCategory('wellness_terapia');

// Aplicar combo
function applyCombo(combo: ProfessionalCombo) {
  const layers = combo.layers.map(layer => ({
    id: generateId(),
    text: layer.defaultText,
    ...layer.position,
    ...layer.style,
  }));

  return layers;
}
```

### 4. Usar Layouts de Agência

```typescript
import {
  getLayoutsByCategory,
  getLayoutById,
  AgencyLayout,
} from './src/apps/impactar/data';

// Buscar layouts minimalistas
const minimalLayouts = getLayoutsByCategory('minimal');

// Obter layout específico
const layout = getLayoutById('feed-luxo-editorial');

// Aplicar layout
function applyLayout(layout: AgencyLayout, logo: string) {
  // Posicionar logo
  const logoLayer = {
    id: 'logo',
    src: logo,
    ...layout.logoSlot,
  };

  // Criar layers de texto
  const textLayers = layout.textLayers.map(layer => ({
    id: generateId(),
    text: 'Seu texto aqui',
    ...layer.style,
  }));

  return { logoLayer, textLayers };
}
```

### 5. Usar Galeria de Presets (Componente UI)

```tsx
import { PresetGalleryPremium } from './components/PresetGalleryPremium';

function MyEditor() {
  const [selectedText, setSelectedText] = useState<TextOverlay | null>(null);

  const handlePresetSelect = (preset: PremiumTextPreset) => {
    if (selectedText) {
      const updated = applyPresetToTextElement(preset, selectedText);
      setSelectedText(updated);
    }
  };

  return (
    <div>
      {/* Seu editor */}
      <Canvas />

      {/* Galeria de presets */}
      <PresetGalleryPremium
        currentText={selectedText?.text}
        onPresetSelect={handlePresetSelect}
      />
    </div>
  );
}
```

---

## 🎨 **Paletas de Cores Disponíveis**

```typescript
// Luxo & Premium
'goldRose'       // Ouro Rosé Premium
'deepLuxury'     // Luxo Profundo (Navy + Dourado)
'royalPurple'    // Roxo Real

// Wellness & Terapia
'calmSerenity'   // Serenidade Calma (Verde sálvia)
'healingEarth'   // Terra Curativa (Tons terrosos)
'oceanBreath'    // Respiro Oceânico (Azul oceano)

// Energia & Vibração
'sunsetVibrant'  // Vibrante Pôr do Sol (Laranja + Amarelo)
'neonCyberpunk'  // Neon Cyberpunk (Cyan + Rosa + Roxo)
'electricEnergy' // Energia Elétrica (Verde neon + Ouro)

// Profissional & Corporativo
'corporateBlue'  // Azul Corporativo
'modernTech'     // Tech Moderno (Indigo + Violeta + Rosa)
'mintFresh'      // Menta Fresca (Verde esmeralda)

// Criativo & Artístico
'artisticBold'   // Artístico Ousado (Vermelho + Azul pó)
'warmSunshine'   // Sol Quente (Amarelo + Rosa coral)
'dreamyPastel'   // Pastel Sonhador (Rosa + Lavanda + Verde menta)

// Tendências 2025
'y2kFuturism'    // Y2K Futurismo (Magenta + Cyan + Amarelo)
'brutalistBold'  // Brutalista Ousado (Preto + Vermelho + Branco)
'softGradient'   // Gradiente Suave (Azul índigo + Roxo + Rosa)
```

---

## 🚀 **Integração no Editor**

### Passo 1: Adicionar Suporte a Múltiplas Sombras

No seu componente de renderização de texto, atualize para suportar `multipleShadows`:

```typescript
// Antes (shadow único)
if (textOverlay.shadow) {
  ctx.shadowOffsetX = textOverlay.shadow.offsetX;
  ctx.shadowOffsetY = textOverlay.shadow.offsetY;
  ctx.shadowBlur = textOverlay.shadow.blur;
  ctx.shadowColor = textOverlay.shadow.color;
}

// Depois (múltiplas sombras)
if (textOverlay.multipleShadows && textOverlay.multipleShadows.length > 0) {
  // Renderizar múltiplas vezes, uma para cada sombra
  textOverlay.multipleShadows.forEach(shadow => {
    ctx.shadowOffsetX = shadow.offsetX;
    ctx.shadowOffsetY = shadow.offsetY;
    ctx.shadowBlur = shadow.blur;
    ctx.shadowColor = shadow.color;

    // Renderizar texto (stroke + fill)
    if (textOverlay.strokeColor && textOverlay.strokeWidth) {
      ctx.strokeText(textOverlay.text, x, y);
    }
    ctx.fillText(textOverlay.text, x, y);
  });
} else if (textOverlay.shadow) {
  // Fallback para shadow único (compatibilidade)
  // ...código existente
}
```

### Passo 2: Adicionar Tab de Presets no Editor

```tsx
// No seu RightPanel ou Inspector
<Tabs>
  <Tab label="Design">...</Tab>
  <Tab label="Filters">...</Tab>
  <Tab label="Layers">...</Tab>

  {/* NOVO: Tab de Presets */}
  <Tab label="Presets">
    <PresetGalleryPremium
      currentText={selectedElement?.text}
      onPresetSelect={(preset) => {
        const updated = applyPresetToTextElement(preset, selectedElement);
        updateElement(updated);
      }}
    />
  </Tab>
</Tabs>
```

### Passo 3: Adicionar Atalhos para Presets Populares

```tsx
// Botão de acesso rápido
<Button onClick={() => {
  const calmPresets = getPresetsByMood('calmo');
  const randomPreset = calmPresets[Math.floor(Math.random() * calmPresets.length)];
  applyPreset(randomPreset);
}}>
  🧘 Calmo & Sereno
</Button>

<Button onClick={() => {
  const energyPresets = getPresetsByMood('energia');
  const randomPreset = energyPresets[Math.floor(Math.random() * energyPresets.length)];
  applyPreset(randomPreset);
}}>
 ⚡ Energia & Impacto
</Button>
```

---

## 📈 **Estatísticas do Sistema**

```javascript
PREMIUM_SYSTEM_STATS = {
  version: '3.0',
  designSystem: {
    colorPalettes: 20+,
    shadowPresets: 12+,
    gradientPresets: 8+,
  },
  presets: {
    total: '750+',
    wellness_terapia: 200,
    marketing_negocios: 150,
    criador_conteudo: 150,
    tendencias_2025: 150,
    eventos_celebracoes: 100,
  },
  combos: {
    total: '150+',
    wellness_terapia: 50,
    marketing_negocios: 40,
    criador_conteudo: 40,
  },
  layouts: {
    total: 50,
    feed: 25,
    story: 25,
  },
}
```

---

## 💡 **Exemplos de Uso Real**

### Exemplo 1: Post de Terapia

```typescript
const preset = getPresetsByCategory('wellness_terapia')
  .find(p => p.name === 'Lótus Sereno');

const textElement = {
  id: 'text1',
  text: 'Encontre sua paz interior',
  x: 540,
  y: 540,
  width: 900,
  height: 200,
  rotation: 0,
  ...preset.style, // Aplica todo o estilo
};
```

### Exemplo 2: Story de Promoção

```typescript
const combo = getCombosByCategory('marketing_negocios')
  .find(c => c.name === 'Promoção Flash');

const layers = combo.layers.map(layer => ({
  id: generateId(),
  text: layer.type === 'headline' ? '70% OFF' :
        layer.type === 'eyebrow' ? 'FLASH SALE' :
        'COMPRE AGORA',
  ...layer.position,
  ...layer.style,
}));
```

### Exemplo 3: Hook de Reel Viral

```typescript
const preset = getPresetsByMood('viral')[0];
// Preset neon com múltiplas sombras e stroke

const hookText = {
  id: 'hook',
  text: 'VOCÊ NÃO VAI ACREDITAR',
  x: 540,
  y: 960,
  width: 960,
  height: 300,
  rotation: 0,
  ...preset.style,
};
```

---

## 🎯 **Próximos Passos**

1. ✅ Integrar `PresetGalleryPremium` no seu editor
2. ✅ Atualizar renderização de texto para suportar `multipleShadows`
3. ✅ Adicionar suporte a `gradient` (se ainda não tiver)
4. ✅ Testar aplicação de presets em elementos
5. ✅ Adicionar analytics para rastrear presets mais usados
6. ✅ Permitir usuários salvarem presets personalizados

---

## 🆘 **Troubleshooting**

### Problema: Presets não aparecem

**Solução:** Verifique se está importando corretamente:

```typescript
// ❌ Errado
import { ALL_PREMIUM_PRESETS } from './data/premiumPresetsV3';

// ✅ Correto
import { ALL_PREMIUM_PRESETS } from './data'; // Usa index.ts
```

### Problema: Múltiplas sombras não renderizam

**Solução:** Certifique-se de que está iterando sobre `multipleShadows`:

```typescript
if (textOverlay.multipleShadows) {
  textOverlay.multipleShadows.forEach(shadow => {
    ctx.shadowOffsetX = shadow.offsetX;
    // ... aplicar sombra e renderizar
  });
}
```

### Problema: Gradientes não funcionam

**Solução:** Implemente suporte a gradientes no canvas:

```typescript
if (textOverlay.gradient) {
  const gradient = textOverlay.gradient.type === 'linear'
    ? ctx.createLinearGradient(...)
    : ctx.createRadialGradient(...);

  textOverlay.gradient.colors.forEach(c => {
    gradient.addColorStop(c.stop / 100, c.color);
  });

  ctx.fillStyle = gradient;
}
```

---

## 📝 **Changelog**

### V3.0 (Atual)
- ✅ 750+ presets profissionais
- ✅ Design System completo
- ✅ Múltiplas sombras compostas
- ✅ 150+ combos profissionais
- ✅ 50+ layouts de agência
- ✅ Galeria UI premium
- ✅ Sistema de busca e filtros avançados

---

## 🤝 **Créditos**

Sistema projetado com base em:
- Canva Design Principles
- Adobe Express Text Styles
- Figma Design Tokens
- Golden Ratio
- Rule of Thirds
- WCAG Accessibility Guidelines

---

**Desenvolvido para elevar a qualidade dos designs a nível profissional.** 🚀
