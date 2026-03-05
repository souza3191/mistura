📱 Projeto: TextStyle AI Editor
Documento de Especificação Técnica Completa
1. VISÃO GERAL DO PROJETO
Nome do Produto: StyleText AI
Conceito
Um editor de texto profissional focado em estilização avançada para redes sociais, com presets prontos de design tipográfico, integração com geradores de imagem por IA e um sistema inteligente que analisa contexto para sugerir automaticamente o melhor estilo de texto.

2. ARQUITETURA DO SISTEMA
text

┌─────────────────────────────────────────────────────────┐
│                    STYLETEXT AI                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │  EDITOR DE  │  │  ENGINE DE   │  │  MÓDULO IA    │ │
│  │   TEXTO     │──│   PRESETS    │──│  ANÁLISE +    │ │
│  │  (Canvas)   │  │              │  │  SUGESTÃO     │ │
│  └──────┬──────┘  └──────┬───────┘  └───────┬───────┘ │
│         │                │                   │         │
│  ┌──────┴────────────────┴───────────────────┴───────┐ │
│  │           CAMADA DE INTEGRAÇÃO                     │ │
│  ├────────────────────────────────────────────────────┤ │
│  │  API Gerador    │  Renderização  │  Export Engine  │ │
│  │  de Imagens IA  │  Composição    │  Multi-formato  │ │
│  └────────────────────────────────────────────────────┘ │
│                                                         │
│  ┌────────────────────────────────────────────────────┐ │
│  │              BANCO DE DADOS                        │ │
│  │  Presets │ Fontes │ Templates │ Histórico │ Users  │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘



3. MÓDULOS DETALHADOS
3.1 📝 MÓDULO EDITOR DE TEXTO (Core)
text

FUNCIONALIDADES DO CANVAS:
│
├── Manipulação de Texto
│   ├── Drag & Drop de blocos de texto
│   ├── Redimensionamento proporcional
│   ├── Rotação livre (0° - 360°)
│   ├── Múltiplas camadas de texto
│   ├── Alinhamento inteligente (snap guides)
│   └── Texto em curva / path
│
├── Propriedades Tipográficas
│   ├── Tamanho (escalável sem perda)
│   ├── Kerning (espaçamento entre letras)
│   ├── Leading (espaçamento entre linhas)
│   ├── Tracking (espaçamento geral)
│   ├── Peso (Thin → Black)
│   ├── Itálico / Oblique
│   └── Caixa alta / baixa / capitalizar
│
├── Efeitos de Texto
│   ├── Sombra (drop shadow configurável)
│   ├── Contorno (stroke - cor e espessura)
│   ├── Gradiente no texto (linear/radial)
│   ├── Glow / Brilho externo
│   ├── Texto 3D (extrusão simulada)
│   ├── Efeito glitch
│   ├── Efeito neon
│   ├── Máscara de imagem no texto
│   ├── Distorção (wave, arc, bulge)
│   └── Blend modes (multiply, overlay, screen...)
│
└── Background do Texto
    ├── Caixa de fundo (box)
    ├── Highlight style
    ├── Fundo desfocado (glassmorphism)
    └── Shapes decorativos automáticos
3.2 🎨 MÓDULO DE PRESETS PROFISSIONAIS
text

BIBLIOTECA DE PRESETS:
│
├── 📂 CATEGORIA: EDITORIAL / MAGAZINE
│   ├── Vogue Style (Didot + alta capitalização)
│   ├── GQ Modern (Futura Bold + tracking largo)
│   ├── Harper's Elegance (Bodoni + fino)
│   ├── Cosmopolitan Pop (Sans-serif bold + cores vibrantes)
│   └── National Geographic (serif clássica + subtítulo clean)
│
├── 📂 CATEGORIA: REDES SOCIAIS
│   ├── Instagram Stories (texto central, fontes trendy)
│   ├── Reels Impact (texto bold com animação)
│   ├── TikTok Viral (fonte impacto + emoji style)
│   ├── Twitter/X Quote (minimalista, fundo escuro)
│   ├── LinkedIn Professional (serif + sans combo)
│   ├── Pinterest Board (handwriting + clean)
│   └── YouTube Thumbnail (Ultra bold + outline)
│
├── 📂 CATEGORIA: MINIMALISTA
│   ├── Swiss Design (Helvetica, grid rígido)
│   ├── Japanese Minimal (muito espaço, fonte fina)
│   ├── Bauhaus (geométrico, primary colors)
│   ├── Scandinavian (clean, tons neutros)
│   └── White Space (máximo respiro visual)
│
├── 📂 CATEGORIA: BOLD / IMPACTO
│   ├── Street Urban (grunge, texturas)
│   ├── Sports Graphics (itálico bold, dinâmico)
│   ├── Music Festival (display fonts, vibrante)
│   ├── Protest / Activist (blocky, high contrast)
│   └── Breaking News (urgente, vermelho + branco)
│
├── 📂 CATEGORIA: ELEGANTE / LUXO
│   ├── Gold Luxury (Playfair Display + dourado)
│   ├── Fashion Week (contraste fino/grosso)
│   ├── Wedding Invitation (script + serif)
│   ├── Fine Dining (espaçamento amplo, discreto)
│   └── Jewelry Brand (letras finas, espaçadas)
│
├── 📂 CATEGORIA: TECH / FUTURISTA
│   ├── Cyber Punk (neon, glitch)
│   ├── AI / Neural (gradientes tech)
│   ├── Startup Modern (Geometric sans)
│   ├── Gaming HUD (sci-fi fonts)
│   └── Matrix Code (mono, verde sobre preto)
│
├── 📂 CATEGORIA: VINTAGE / RETRÔ
│   ├── 70s Groovy (curvas, cores quentes)
│   ├── 80s Synthwave (chrome, neon pink/blue)
│   ├── 90s Grunge (distressed, irregular)
│   ├── Art Deco (Gatsby, linhas decorativas)
│   └── Typewriter (mono, textura papel)
│
├── 📂 CATEGORIA: HANDMADE / ORGÂNICO
│   ├── Brush Script (pinceladas)
│   ├── Chalk Board (giz no quadro)
│   ├── Watercolor Text (aquarela)
│   ├── Hand Lettering (manuscrito estilizado)
│   └── Stamp / Carimbo (efeito impresso)
│
└── 📂 CATEGORIA: TIPOGRAFIA CINÉTICA
    ├── Motion Title (preparado para animação)
    ├── Reveal Style (efeito de revelação)
    ├── Stagger Type (letras escalonadas)
    ├── Split Screen Text
    └── Parallax Typography
3.3 🔤 BIBLIOTECA DE FONTES PREMIUM
text

FONTES INCLUÍDAS (Top Design 2024/2025):
│
├── SANS-SERIF MODERNAS
│   ├── Inter (UI/Web favorita)
│   ├── Plus Jakarta Sans (trending)
│   ├── Space Grotesk (tech/moderna)
│   ├── General Sans (versátil)
│   ├── Satoshi (clean contemporânea)
│   ├── Outfit (geométrica moderna)
│   ├── Manrope (elegante)
│   ├── Clash Display (display bold)
│   ├── Cabinet Grotesk (editorial)
│   ├── Switzer (neo-grotesque)
│   ├── Supreme (premium feel)
│   ├── Neue Montreal (canadense cool)
│   ├── Gilroy (peso variado)
│   ├── Poppins (Google #1)
│   ├── Montserrat (clássica moderna)
│   ├── DM Sans (limpa)
│   ├── Unbounded (display futurista)
│   ├── Sora (japonesa-ocidental)
│   └── Figtree (2024 trending)
│
├── SERIF ELEGANTES
│   ├── Playfair Display (luxo)
│   ├── Fraunces (variable font premium)
│   ├── Lora (editorial)
│   ├── Libre Baskerville (clássica)
│   ├── DM Serif Display (display)
│   ├── Cormorant Garamond (refinada)
│   ├── Bodoni Moda (fashion)
│   ├── Spectral (versátil)
│   ├── Source Serif Pro (profissional)
│   └── Newsreader (editorial moderna)
│
├── DISPLAY / DECORATIVAS
│   ├── Bebas Neue (condensada icônica)
│   ├── Oswald (impact moderna)
│   ├── Anton (ultra bold)
│   ├── Righteous (retrô-moderna)
│   ├── Archivo Black (pesada)
│   ├── Rubik Mono One (blocky)
│   ├── Bungee (layers)
│   ├── Passion One (bold orgânica)
│   ├── Racing Sans One (esportiva)
│   └── Press Start 2P (pixel/gaming)
│
├── SCRIPT / HANDWRITING
│   ├── Dancing Script (elegante)
│   ├── Caveat (manuscrita casual)
│   ├── Sacramento (assinatura)
│   ├── Great Vibes (formal)
│   ├── Pacifico (descontraída)
│   ├── Satisfy (fluida)
│   ├── Kalam (handwriting natural)
│   └── Permanent Marker (marcador)
│
└── MONOSPACE
    ├── JetBrains Mono (dev/tech)
    ├── Space Mono (futurista)
    ├── IBM Plex Mono (profissional)
    ├── Fira Code (ligatures)
    └── Source Code Pro (clean)
3.4 🤖 MÓDULO DE INTELIGÊNCIA ARTIFICIAL
text

SISTEMA IA - FLUXO COMPLETO:
│
│
├── 1️⃣ ANÁLISE DA IMAGEM (Vision AI)
│   │
│   ├── Detecção de Elementos
│   │   ├── Objetos principais
│   │   ├── Pessoas / rostos (evitar sobreposição)
│   │   ├── Áreas de espaço negativo (ideal para texto)
│   │   ├── Linhas guia naturais da composição
│   │   └── Ponto focal da imagem
│   │
│   ├── Análise de Cores
│   │   ├── Paleta dominante (5 cores principais)
│   │   ├── Cores complementares para texto
│   │   ├── Contraste disponível
│   │   ├── Tom geral (quente/frio/neutro)
│   │   └── Luminosidade por região
│   │
│   ├── Análise de Mood / Atmosfera
│   │   ├── Classificação de sentimento
│   │   │   (alegre, sério, dramático, romântico,
│   │   │    energético, calmo, misterioso, luxuoso)
│   │   ├── Contexto temático
│   │   │   (natureza, urbano, comida, moda, tech,
│   │   │    esporte, lifestyle, business)
│   │   └── Estilo visual da imagem
│   │       (fotografia, ilustração, 3D, abstrato)
│   │
│   └── Mapeamento de Zonas
│       ├── Zonas seguras para texto (heat map)
│       ├── Zonas de alto contraste
│       ├── Zonas de baixo detalhe (fundos suaves)
│       └── Grid de terços (posicionamento ideal)
│
│
├── 2️⃣ ANÁLISE DO CONTEÚDO TEXTUAL (NLP)
│   │
│   ├── Classificação do Texto
│   │   ├── Tipo (título, subtítulo, CTA, quote, hashtag)
│   │   ├── Tom de voz (formal, casual, urgente, inspirador)
│   │   ├── Comprimento e hierarquia
│   │   ├── Idioma detectado
│   │   └── Palavras-chave / entidades
│   │
│   ├── Análise de Intenção
│   │   ├── Vender / Promover
│   │   ├── Informar / Educar
│   │   ├── Entreter
│   │   ├── Inspirar / Motivar
│   │   ├── Convidar / CTA
│   │   └── Branding
│   │
│   └── Sugestões de Texto
│       ├── Variações de copy
│       ├── Hashtags relevantes
│       └── CTAs otimizados
│
│
├── 3️⃣ MOTOR DE DECISÃO (Matching AI)
│   │
│   ├── Algoritmo de Matching
│   │   │
│   │   │  ┌─────────────┐    ┌──────────────┐
│   │   │  │ Dados da    │    │ Dados do     │
│   │   │  │ Imagem      │    │ Texto        │
│   │   │  └──────┬──────┘    └──────┬───────┘
│   │   │         │                  │
│   │   │         └────────┬─────────┘
│   │   │                  │
│   │   │         ┌────────▼────────┐
│   │   │         │  SCORING ENGINE │
│   │   │         │                 │
│   │   │         │ Para cada preset│
│   │   │         │ calcular:       │
│   │   │         │                 │
│   │   │         │ • Compatibilidade│
│   │   │         │   de mood (30%) │
│   │   │         │ • Harmonia de   │
│   │   │         │   cores (25%)   │
│   │   │         │ • Legibilidade  │
│   │   │         │   prevista (20%)│
│   │   │         │ • Adequação ao  │
│   │   │         │   contexto (15%)│
│   │   │         │ • Trending      │
│   │   │         │   score (10%)   │
│   │   │         └────────┬────────┘
│   │   │                  │
│   │   │         ┌────────▼────────┐
│   │   │         │  TOP 3 PRESETS  │
│   │   │         │  RECOMENDADOS   │
│   │   │         └─────────────────┘
│   │   │
│   │   └── Output
│   │       ├── Preset #1 (melhor match) - aplicado automaticamente
│   │       ├── Preset #2 (alternativa)
│   │       ├── Preset #3 (alternativa criativa)
│   │       ├── Posição ideal do texto na imagem
│   │       ├── Cor otimizada do texto
│   │       └── Tamanho sugerido
│   │
│   └── Auto-Ajustes Inteligentes
│       ├── Se fundo claro → texto escuro (ou outline)
│       ├── Se fundo complexo → adicionar overlay/caixa
│       ├── Se texto longo → reduzir fonte + hierarquizar
│       ├── Se imagem minimalista → tipografia ousada
│       ├── Se imagem carregada → tipografia simples
│       └── Evitar sobreposição em rostos/elementos-chave
│
│
└── 4️⃣ APRENDIZADO CONTÍNUO
    ├── Tracking de qual sugestão o usuário aceita
    ├── A/B testing de presets para engajamento
    ├── Personalização por perfil de usuário
    └── Atualização de trending styles
3.5 🔗 MÓDULO DE INTEGRAÇÃO COM GERADOR DE IMAGENS IA
text

FLUXO DE INTEGRAÇÃO:
│
├── APIs Suportadas
│   ├── Midjourney (via API/Discord bridge)
│   ├── DALL-E 3 (OpenAI API)
│   ├── Stable Diffusion (local ou API)
│   ├── Leonardo AI
│   ├── Ideogram (bom com texto em imagem)
│   ├── Flux
│   └── API customizada (configurável)
│
├── Fluxo do Usuário
│   │
│   │  PASSO 1: Usuário descreve o post desejado
│   │           "Quero um post sobre café artesanal,
│   │            estilo aconchegante para Instagram"
│   │           
│   │  PASSO 2: IA gera o prompt otimizado para imagem
│   │           (inclui: "leave negative space for text
│   │            placement, professional photography style")
│   │           
│   │  PASSO 3: Imagem é gerada e recebida
│   │           
│   │  PASSO 4: IA analisa a imagem recebida
│   │           
│   │  PASSO 5: Usuário digita/confirma o texto do post
│   │           
│   │  PASSO 6: IA seleciona o melhor preset e posição
│   │           
│   │  PASSO 7: Preview com 3 opções estilizadas
│   │           
│   │  PASSO 8: Usuário ajusta (se quiser) ou aceita
│   │           
│   │  PASSO 9: Export final em alta resolução
│   │
│   └── PASSO 10: Post direto na rede social (opcional)
│
├── Prompt Engineering Automático
│   ├── Templates de prompt por categoria
│   ├── Modificadores para espaço de texto
│   │   ("clean background area", "text-friendly composition")
│   ├── Estilo consistente com a marca do usuário
│   └── Geração de variações (4 opções)
│
└── Formatos de Saída por Plataforma
    ├── Instagram Feed: 1080x1080 / 1080x1350
    ├── Instagram Story: 1080x1920
    ├── Instagram Reels Cover: 1080x1920
    ├── Facebook Post: 1200x630
    ├── Facebook Story: 1080x1920
    ├── Twitter/X: 1600x900
    ├── LinkedIn: 1200x627
    ├── Pinterest: 1000x1500
    ├── YouTube Thumbnail: 1280x720
    ├── TikTok: 1080x1920
    └── Personalizado: qualquer dimensão
4. INTERFACE DO USUÁRIO (UI/UX)
text

┌─────────────────────────────────────────────────────────────┐
│  STYLETEXT AI           [Projetos] [IA] [Export]    [👤]    │
├─────────┬───────────────────────────────────────┬───────────┤
│         │                                       │           │
│ PAINEL  │                                       │ PAINEL    │
│ ESQUERDO│          CANVAS PRINCIPAL              │ DIREITO   │
│         │                                       │           │
│ ┌─────┐ │    ┌─────────────────────────┐        │ PROPRIE-  │
│ │ 📑  │ │    │                         │        │ DADES     │
│ │Cama-│ │    │    ┌───────────────┐    │        │           │
│ │ das │ │    │    │  CAFÉ         │    │        │ Fonte:    │
│ │     │ │    │    │  ARTESANAL    │    │        │ [Playfair]│
│ │ T1  │ │    │    │               │    │        │           │
│ │ T2  │ │    │    │  Descubra o   │    │        │ Tamanho:  │
│ │ img │ │    │    │  sabor        │    │        │ [48px]    │
│ └─────┘ │    │    └───────────────┘    │        │           │
│         │    │                         │        │ Cor:      │
│ ┌─────┐ │    │                         │        │ [██████]  │
│ │ 🎨  │ │    │    [imagem de fundo     │        │           │
│ │Pre- │ │    │     gerada por IA]      │        │ Efeitos:  │
│ │sets │ │    │                         │        │ □ Shadow  │
│ │     │ │    │                         │        │ ☑ Outline │
│ │ ▣▣▣ │ │    └─────────────────────────┘        │ □ Glow    │
│ │ ▣▣▣ │ │                                       │           │
│ │ ▣▣▣ │ │    ─────────────────────────────      │ ┌───────┐ │
│ └─────┘ │    ⏪  ◀️  100%  ▶️  ⏩  🔍          │ │🤖 AI  │ │
│         │                                       │ │Suggest │ │
│ ┌─────┐ │                                       │ │       │ │
│ │ 🔤  │ │                                       │ │Top 3: │ │
│ │Fontes│ │                                       │ │1. ✨  │ │
│ │     │ │                                       │ │2. 🎯  │ │
│ │ Aa  │ │                                       │ │3. 💫  │ │
│ │ Bb  │ │                                       │ └───────┘ │
│ └─────┘ │                                       │           │
├─────────┴───────────────────────────────────────┴───────────┤
│ [+ Texto] [+ Imagem IA] [🤖 Auto-Style] [📐 Format] [💾]  │
└─────────────────────────────────────────────────────────────┘
5. STACK TECNOLÓGICA
text

TECNOLOGIAS RECOMENDADAS:
│
├── 📱 FRONTEND (Aplicativo)
│   │
│   ├── Opção 1: React Native + Expo (Cross-platform)
│   │   ├── react-native-canvas / Skia (renderização)
│   │   ├── react-native-reanimated (animações)
│   │   └── react-native-gesture-handler (interações)
│   │
│   ├── Opção 2: Flutter (Performance superior em canvas)
│   │   ├── CustomPainter (renderização de texto)
│   │   ├── Canvas API nativa
│   │   └── Melhor performance para manipulação gráfica
│   │
│   └── Opção 3: Web App (PWA) - Maior alcance inicial
│       ├── Next.js 14 (framework)
│       ├── Fabric.js ou Konva.js (canvas 2D)
│       ├── PixiJS (renderização avançada)
│       └── WebGL (efeitos complexos)
│
├── ⚙️ BACKEND
│   ├── Node.js + Express / Fastify
│   ├── Python (FastAPI) para módulos de IA
│   ├── Redis (cache de presets e sessões)
│   └── Bull/BullMQ (filas de processamento)
│
├── 🗄️ BANCO DE DADOS
│   ├── PostgreSQL (dados principais)
│   ├── MongoDB (presets e templates - flexível)
│   ├── Redis (cache)
│   └── S3/CloudFlare R2 (armazenamento de imagens)
│
├── 🤖 INTELIGÊNCIA ARTIFICIAL
│   ├── OpenAI GPT-4o (análise de texto + decisão)
│   ├── OpenAI Vision / Claude Vision (análise de imagem)
│   ├── TensorFlow.js (inferência no cliente)
│   ├── Modelo customizado de scoring de presets
│   │   └── Treinado com dados de engajamento
│   └── Embeddings para similarity matching
│
├── 🎨 RENDERIZAÇÃO
│   ├── Sharp (processamento de imagem server-side)
│   ├── Canvas API (HTML5)
│   ├── SVG engine (textos vetoriais)
│   ├── WebGL shaders (efeitos especiais)
│   └── Puppeteer/Playwright (renderização final HD)
│
├── 🔗 INTEGRAÇÕES
│   ├── OpenAI DALL-E 3 API
│   ├── Stability AI API
│   ├── Replicate (múltiplos modelos)
│   ├── Google Fonts API
│   ├── Meta Graph API (post direto)
│   ├── Twitter API v2
│   └── LinkedIn API
│
└── ☁️ INFRAESTRUTURA
    ├── Vercel (frontend)
    ├── AWS Lambda / Railway (backend)
    ├── CloudFlare CDN (fontes e assets)
    ├── Docker + Kubernetes (escala)
    └── GitHub Actions (CI/CD)
6. ESTRUTURA DO PRESET (Modelo de Dados)
JSON

{
  "preset_id": "editorial_vogue_001",
  "name": "Vogue Elegance",
  "category": "editorial_magazine",
  "subcategory": "luxury_fashion",
  "thumbnail": "url_to_preview.png",
  "popularity_score": 94,
  "trending": true,
  
  "tags": ["elegante", "moda", "luxo", "editorial", "minimalista"],
  
  "mood_compatibility": {
    "elegant": 0.95,
    "serious": 0.80,
    "dramatic": 0.75,
    "romantic": 0.60,
    "energetic": 0.15,
    "casual": 0.10
  },
  
  "color_compatibility": {
    "dark_backgrounds": 0.90,
    "light_backgrounds": 0.85,
    "colorful_backgrounds": 0.40,
    "preferred_text_colors": ["#FFFFFF", "#000000", "#C9A96E"],
    "accent_colors": ["#C9A96E", "#B8860B"]
  },
  
  "layers": [
    {
      "type": "text",
      "role": "headline",
      "font_family": "Didot",
      "font_weight": 400,
      "font_size_ratio": 0.12,
      "text_transform": "uppercase",
      "letter_spacing": 8,
      "line_height": 1.1,
      "color": "#FFFFFF",
      "position": {
        "x_ratio": 0.5,
        "y_ratio": 0.35,
        "anchor": "center"
      },
      "effects": {
        "shadow": null,
        "stroke": null,
        "opacity": 1.0
      }
    },
    {
      "type": "text",
      "role": "subtitle",
      "font_family": "Helvetica Neue",
      "font_weight": 300,
      "font_size_ratio": 0.035,
      "text_transform": "uppercase",
      "letter_spacing": 12,
      "line_height": 1.6,
      "color": "#C9A96E",
      "position": {
        "x_ratio": 0.5,
        "y_ratio": 0.55,
        "anchor": "center"
      },
      "effects": {
        "shadow": null,
        "stroke": null,
        "opacity": 0.9
      }
    },
    {
      "type": "decorative",
      "element": "horizontal_line",
      "color": "#C9A96E",
      "width_ratio": 0.3,
      "thickness": 1,
      "position": {
        "x_ratio": 0.5,
        "y_ratio": 0.48,
        "anchor": "center"
      }
    }
  ],
  
  "overlay": {
    "type": "gradient",
    "direction": "to_bottom",
    "stops": [
      {"color": "rgba(0,0,0,0)", "position": 0},
      {"color": "rgba(0,0,0,0.4)", "position": 100}
    ]
  },
  
  "responsive_rules": {
    "story_format": {
      "headline_size_multiplier": 1.2,
      "position_y_shift": -0.1
    },
    "square_format": {
      "headline_size_multiplier": 1.0,
      "position_y_shift": 0
    },
    "landscape_format": {
      "headline_size_multiplier": 0.9,
      "position_y_shift": 0.05
    }
  },
  
  "ai_metadata": {
    "best_for_platforms": ["instagram_feed", "pinterest"],
    "content_types": ["fashion", "beauty", "lifestyle", "luxury"],
    "avoid_with": ["humor", "casual", "tech"],
    "minimum_image_quality": "high",
    "requires_negative_space": true
  }
}
7. FLUXO DA IA DE AUTO-ESTILIZAÇÃO
Python

# PSEUDOCÓDIGO DO MOTOR DE DECISÃO IA

class StyleMatchingEngine:
    
    def analyze_and_suggest(self, image, text_content, platform):
        
        # ETAPA 1: Analisar imagem
        image_analysis = self.vision_ai.analyze(image)
        # Returns: cores, mood, objetos, zonas_livres, 
        #          luminosidade, complexidade
        
        # ETAPA 2: Analisar texto
        text_analysis = self.nlp_ai.analyze(text_content)
        # Returns: tom, intenção, tipo_conteúdo, 
        #          comprimento, hierarquia
        
        # ETAPA 3: Contexto da plataforma
        platform_rules = self.get_platform_rules(platform)
        # Returns: dimensões, boas_práticas, tendências
        
        # ETAPA 4: Scoring de cada preset
        scored_presets = []
        for preset in self.preset_library:
            score = self.calculate_score(
                preset, 
                image_analysis, 
                text_analysis, 
                platform_rules
            )
            scored_presets.append((preset, score))
        
        # ETAPA 5: Ranking e seleção top 3
        top_3 = sorted(scored_presets, key=lambda x: x[1], 
                        reverse=True)[:3]
        
        # ETAPA 6: Otimizar posicionamento
        for preset, score in top_3:
            preset.optimized_position = self.calculate_position(
                image_analysis.free_zones,
                image_analysis.focal_point,
                text_analysis.hierarchy
            )
            preset.optimized_colors = self.optimize_colors(
                preset.default_colors,
                image_analysis.palette,
                image_analysis.contrast_map
            )
        
        return top_3
    
    
    def calculate_score(self, preset, img, txt, platform):
        
        # Peso 1: Compatibilidade de Mood (30%)
        mood_score = self.match_mood(
            img.detected_mood, 
            txt.tone, 
            preset.mood_compatibility
        )
        
        # Peso 2: Harmonia de Cores (25%)
        color_score = self.match_colors(
            img.dominant_palette,
            preset.color_scheme,
            img.brightness_zones
        )
        
        # Peso 3: Legibilidade Prevista (20%)
        readability_score = self.predict_readability(
            img.complexity_map,
            preset.text_styles,
            img.contrast_available
        )
        
        # Peso 4: Adequação ao Contexto (15%)
        context_score = self.match_context(
            img.detected_theme,
            txt.content_type,
            preset.ai_metadata.content_types,
            platform
        )
        
        # Peso 5: Trending Score (10%)
        trend_score = preset.popularity_score / 100
        
        # Score final ponderado
        final_score = (
            mood_score * 0.30 +
            color_score * 0.25 +
            readability_score * 0.20 +
            context_score * 0.15 +
            trend_score * 0.10
        )
        
        return final_score
8. FUNCIONALIDADE: PROMPT PARA POST COMPLETO
text

MODO "MAGIC POST" - FLUXO COMPLETO AUTOMATIZADO:
│
│  INPUT DO USUÁRIO:
│  "Crie um post para Instagram sobre o lançamento 
│   do nosso novo café especial colombiano.
│   Marca: Coffee Lab. Tom: premium e sofisticado"
│
│  ┌──────────────────────────────────┐
│  │  1. NLP processa o briefing      │
│  │     → Tema: café, lançamento     │
│  │     → Tom: premium/luxo          │
│  │     → Marca: Coffee Lab          │
│  │     → Plataforma: Instagram Feed │
│  └──────────────┬───────────────────┘
│                 │
│  ┌──────────────▼───────────────────┐
│  │  2. Gera prompt para imagem IA   │
│  │     "Professional product photo  │
│  │      of specialty Colombian      │
│  │      coffee beans and cup,       │
│  │      dark moody lighting,        │
│  │      clean composition with      │
│  │      negative space for text,    │
│  │      premium brand aesthetic,    │
│  │      4k, commercial photography" │
│  └──────────────┬───────────────────┘
│                 │
│  ┌──────────────▼───────────────────┐
│  │  3. Imagem gerada via DALL-E 3   │
│  │     (4 variações)                │
│  └──────────────┬───────────────────┘
│                 │
│  ┌──────────────▼───────────────────┐
│  │  4. Gera textos para o post      │
│  │     Título: "COFFEE LAB"         │
│  │     Sub: "Colombian Single       │
│  │           Origin"                │
│  │     CTA: "Disponível agora"      │
│  └──────────────┬───────────────────┘
│                 │
│  ┌──────────────▼───────────────────┐
│  │  5. Vision AI analisa cada       │
│  │     imagem gerada                │
│  └──────────────┬───────────────────┘
│                 │
│  ┌──────────────▼───────────────────┐
│  │  6. Matching Engine seleciona    │
│  │     melhor preset para cada      │
│  │     combinação imagem+texto      │
│  └──────────────┬───────────────────┘
│                 │
│  ┌──────────────▼───────────────────┐
│  │  7. Renderiza composições        │
│  │     finais (12 variações:        │
│  │     4 imagens × 3 presets)       │
│  └──────────────┬───────────────────┘
│                 │
│  ┌──────────────▼───────────────────┐
│  │  8. Apresenta ao usuário as      │
│  │     melhores opções rankeadas    │
│  │     com preview em tempo real    │
│  └──────────────────────────────────┘
│
│  OUTPUT: Post profissional completo
│          pronto para publicação
9. MODELO DE NEGÓCIOS
text

PLANOS:
│
├── 🆓 FREE
│   ├── 10 presets básicos
│   ├── 5 exports/mês
│   ├── Marca d'água
│   ├── 50 fontes
│   ├── 3 gerações de imagem IA/mês
│   └── Sugestão IA básica (1 opção)
│
├── ⭐ PRO - R$29,90/mês
│   ├── Todos os presets (200+)
│   ├── Exports ilimitados
│   ├── Sem marca d'água
│   ├── Todas as fontes (200+)
│   ├── 100 gerações de imagem IA/mês
│   ├── Sugestão IA completa (3 opções)
│   ├── Export em alta resolução
│   ├── Formatos para todas as redes
│   └── Presets customizáveis
│
├── 🏢 BUSINESS - R$79,90/mês
│   ├── Tudo do PRO
│   ├── Gerações IA ilimitadas
│   ├── Brand Kit (logo, cores, fontes da marca)
│   ├── Colaboração em equipe (5 membros)
│   ├── API access
│   ├── Presets exclusivos mensais
│   ├── Agendamento de posts
│   ├── Analytics de performance
│   └── Suporte prioritário
│
└── 🏗️ ENTERPRISE - Sob consulta
    ├── Tudo do BUSINESS
    ├── Membros ilimitados
    ├── White label
    ├── Treinamento de IA customizado
    ├── Integrações personalizadas
    └── SLA dedicado
10. ROADMAP DE DESENVOLVIMENTO
text

FASE 1 - MVP (Meses 1-3) ─────────────────────────────
│
├── ✅ Editor de texto básico com canvas
├── ✅ 30 presets iniciais (6 categorias)
├── ✅ 50 fontes curadas
├── ✅ Export PNG/JPG nos formatos principais
├── ✅ Interface básica web responsiva
└── ✅ Sistema de contas / autenticação

FASE 2 - IA BÁSICA (Meses 3-5) ───────────────────────
│
├── ✅ Integração com DALL-E 3 para geração
├── ✅ Análise básica de imagem (cores + luminosidade)
├── ✅ Sugestão de 1 preset por análise de cor
├── ✅ Posicionamento automático básico
├── ✅ 50 presets adicionais
└── ✅ App mobile (React Native / Flutter)

FASE 3 - IA AVANÇADA (Meses 5-8) ─────────────────────
│
├── ✅ Vision AI completa (mood, objetos, zonas)
├── ✅ NLP para análise de texto
├── ✅ Motor de scoring completo
├── ✅ Top 3 sugestões com preview
├── ✅ Modo "Magic Post" completo
├── ✅ 150+ presets
└── ✅ 150+ fontes

FASE 4 - SOCIAL (Meses 8-10) ─────────────────────────
│
├── ✅ Post direto no Instagram/Facebook/Twitter
├── ✅ Agendamento de posts
├── ✅ Templates por plataforma
├── ✅ Brand Kit
├── ✅ Analytics básico
└── ✅ Colaboração em equipe

FASE 5 - ESCALA (Meses 10-14) ────────────────────────
│
├── ✅ 200+ presets
├── ✅ Marketplace de presets (comunidade)
├── ✅ Texto animado (MP4/GIF export)
├── ✅ API pública
├── ✅ IA personalizada por marca
├── ✅ Modelo de aprendizado com feedback
├── ✅ Multi-idioma
└── ✅ White label para agências
11. APIs E ENDPOINTS PRINCIPAIS
text

API STRUCTURE:
│
├── AUTH
│   ├── POST /api/auth/register
│   ├── POST /api/auth/login
│   └── POST /api/auth/refresh
│
├── PROJECTS
│   ├── GET    /api/projects
│   ├── POST   /api/projects
│   ├── GET    /api/projects/:id
│   ├── PUT    /api/projects/:id
│   ├── DELETE /api/projects/:id
│   └── POST   /api/projects/:id/duplicate
│
├── PRESETS
│   ├── GET    /api/presets
│   ├── GET    /api/presets/categories
│   ├── GET    /api/presets/:id
│   ├── GET    /api/presets/trending
│   └── POST   /api/presets/custom
│
├── FONTS
│   ├── GET    /api/fonts
│   ├── GET    /api/fonts/categories
│   └── GET    /api/fonts/:id/file
│
├── AI - IMAGE GENERATION
│   ├── POST   /api/ai/generate-image
│   │          {prompt, style, dimensions, model}
│   ├── GET    /api/ai/generation/:id/status
│   └── GET    /api/ai/generation/:id/result
│
├── AI - ANALYSIS
│   ├── POST   /api/ai/analyze-image
│   │          {image_url | image_base64}
│   ├── POST   /api/ai/analyze-text
│   │          {text, platform, context}
│   └── POST   /api/ai/suggest-preset
│   │          {image_data, text_data, platform}
│
├── AI - MAGIC POST
│   ├── POST   /api/ai/magic-post
│   │          {briefing, platform, brand_id}
│   └── GET    /api/ai/magic-post/:id/results
│
├── EXPORT
│   ├── POST   /api/export/render
│   │          {project_id, format, quality, dimensions}
│   ├── GET    /api/export/:id/download
│   └── POST   /api/export/batch
│
├── SOCIAL
│   ├── POST   /api/social/connect/:platform
│   ├── POST   /api/social/publish
│   ├── POST   /api/social/schedule
│   └── GET    /api/social/analytics/:post_id
│
└── BRAND KIT
    ├── GET    /api/brand-kit
    ├── PUT    /api/brand-kit
    ├── POST   /api/brand-kit/logo
    └── PUT    /api/brand-kit/colors
12. DIFERENCIAIS COMPETITIVOS
text

VS CANVA:
  ✅ IA que ESCOLHE o design por você (Canva não faz isso)
  ✅ Presets tipográficos profissionais (nível agência)
  ✅ Integração nativa com gerador de imagens IA
  ✅ Auto-posicionamento inteligente de texto
  ✅ Foco em tipografia (Canva é genérico)

VS OVER / UNFOLD:
  ✅ IA generativa de imagens integrada
  ✅ Análise de contexto para sugestão automática
  ✅ Biblioteca de presets muito mais extensa
  ✅ Fontes profissionais atualizadas

VS ADOBE EXPRESS:
  ✅ Mais simples e direto ao ponto
  ✅ IA que faz o trabalho criativo pesado
  ✅ Preço mais acessível
  ✅ Fluxo otimizado para redes sociais

UNIQUE SELLING POINTS:
  🎯 1. "Descreva seu post, a IA faz o resto"
  🎯 2. "Design de agência em 30 segundos"
  🎯 3. "A IA entende sua imagem e escolhe o texto perfeito"
  🎯 4. "200+ presets de nível profissional"
PRÓXIMOS PASSOS
text

PARA INICIAR O DESENVOLVIMENTO:
│
├── 1. Validar stack tecnológica (Web PWA vs App nativo)
├── 2. Criar wireframes detalhados no Figma
├── 3. Desenvolver 30 presets iniciais com designer
├── 4. Configurar ambiente de desenvolvimento
├── 5. Implementar canvas editor (core do produto)
├── 6. Integrar primeira API de geração de imagem
├── 7. Desenvolver MVP do motor de IA
├── 8. Beta testing com 100 usuários
├── 9. Iterar baseado em feedback
└── 10. Lançamento público
Esse é o documento completo do projeto StyleText AI. Quer que eu aprofunde em algum módulo específico? Posso detalhar:

Código do canvas editor
Lógica da IA de matching em detalhes
Design system / wireframes detalhados
Estrutura do banco de dados completa
Pipeline de CI/CD
Qualquer outro aspecto do projeto