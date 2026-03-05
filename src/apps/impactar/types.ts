
import React from 'react';

export type View =
  | 'dashboard'
  | 'creation_wizard'
  | 'brand_kit'
  | 'media_gallery'
  | 'ensaio_fotografico'
  | 'ensaio_fotografico_novo' // Nova view para o estúdio de retratos replicado
  | 'visual_studio'
  | 'canva_editor' // Novo editor estilo Canva
  | 'calculator'
  | 'usage_dashboard'; // New View

// Configuração de Modelos de IA
export type TextModelId =
  | 'gemini-2.0-flash'
  | 'gemini-2.0-flash-exp'
  | 'gemini-1.5-flash'
  | 'gemini-1.5-pro'
  | 'openrouter/z-ai/glm-4.5-air:free'
  | 'openrouter/google/gemini-2.0-flash-exp:free'
  | 'openrouter/meta-llama/llama-3.3-70b-instruct:free'
  | 'openrouter/deepseek-r1'
  | 'openrouter/llama-3-70b';

export type ImageModelId =
  | 'imagen-4.0-fast-generate-001'
  | 'imagen-4.0-generate-001'
  | 'gemini-2.0-flash-exp'
  | 'replicate/flux-schnell'
  | 'imagen-4';

export interface AIConfig {
  // Configuração antiga (para migração)
  textModel?: string;
  imageModel?: string;

  // Nova Configuração por Função (V2.1)
  activeModels: {
    trgAnalysis: string;   // Escrever relatório da anamnese
    trgChat: string;       // Chat com o Mestre TRG
    bodyReading: string;   // Leitura corporal (visão)
    marketing: string;     // Posts e copy (Impactar)
    imageGen: string;      // Geração de imagens (Posts)
    portraitGen?: string;  // Geração de retratos (Ensaio) - Opcional para não quebrar compatibilidade
  };

  googleApiKey?: string;
  openRouterApiKey?: string;
  replicateApiKey?: string;
  groqApiKey?: string;
  groqApiKeys?: string[]; // Array de chaves Groq para rotação
  enableFallback?: boolean;
  isFreeMode?: boolean;
}

// State for the new creation wizard
export interface WizardState {
  step: 'profile' | 'strategy' | 'format' | 'style' | 'generating' | 'preview';
  contentType: ContentType | null;
  topic: string;
  imageStyle: string;
  clothingStyle: string; // New field for clothing style
  useReferencePhoto: boolean;
  referencePhotoData: { data: string; mimeType: string } | null;
  videoDuration: number;
  selectedPersonaId: string | null; // New field for persona selection
  enableTextInImages: boolean; // Se true, renderiza texto na imagem; se false, adiciona como camada editável
  useFullTeam: boolean; // Se true, usa o time de especialistas (várias chamadas de IA)
  generatedResult: FullGenerationResult | null;
  error: string | null;
  isRegenerating: { index: number | null; status: boolean };
  isReplacingImage: { index: number | null; status: boolean };
}

export enum ContentType {
  Instagram = 'INSTAGRAM_POST',
  Carousel = 'CAROUSEL_POST',
  Blog = 'BLOG_POST',
  Reel = 'REEL',
  VisualAsset = 'VISUAL_ASSET',
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  gender?: 'Masculino' | 'Feminino' | 'Não-binário' | 'Outro';
}

export interface Company {
  id: string;
  name: string;
  description: string;
  knowledgeBase?: string;
  socialHandle: string;
  brandImage: { data: string; mimeType: string } | null;
  // Configuração de geração de imagens
  enableTextInImages?: boolean; // Se false (default), NÃO renderiza texto. Texto é adicionado como camada editável.
  instagramUrl?: string; // Novo campo para link do Instagram
  websiteUrl?: string; // Novo campo para link do Site
}

// AI-generated brand strategy
export interface AIAnalysis {
  persona: string;
  toneOfVoice: string;
  visualStyle: string;
  typographyStyle: string;
}

// New types for Content Calendar
export interface PostingFrequency {
  instagramPostsPerWeek: number;
  carouselPostsPerWeek: number;
  reelsPerWeek: number;
  blogPostsPerWeek: number;
}

export interface CalendarSuggestion {
  day: string;
  topic: string;
  contentType: ContentType;
  rationale: string;
}

// New type for Trending Topics
export interface TrendingTopic {
  topic: string;
  rationale: string;
  category: string;
  hook: string;
}

export interface GeneratedLogo {
  url: string | null;
  prompt: string;
}

// --- UPDATED TYPES FOR VISUAL STUDIO (CANVA-LIKE EDITOR) ---
export interface TextShadow {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string; // Includes alpha, e.g., 'rgba(0, 0, 0, 0.5)'
}

// Configuração de gradiente para texto
export interface GradientConfig {
  type: 'linear' | 'radial';
  colors: Array<{
    color: string;
    stop: number; // 0-100
  }>;
  angle?: number; // Para gradientes lineares (0-360)
}

export type LayerRef = { id: string, type: 'text' | 'shape' | 'image' };

export interface EditorLayers {
  textOverlays: TextOverlay[];
  shapeOverlays: ShapeOverlay[];
  imageOverlays: ImageOverlay[];
  layerOrder: LayerRef[];
  layerVisible: Record<string, boolean>;
  layerLocked: Record<string, boolean>;
}

// Efeitos de texto estilo Canva
export type TextEffect = 'none' | 'shadow' | 'lift' | 'hollow' | 'echo' | 'glitch' | 'neon' | 'outline' | 'splice';

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  // Typography
  fontFamily: string;
  fontSize: number;
  fontWeight: number; // e.g., 400, 700
  lineHeight: number; // e.g., 1.2
  letterSpacing: number; // in px
  // Styling
  color: string; // Includes alpha, e.g., 'rgba(255, 255, 255, 1)' 
  backgroundColor: string; // Includes alpha, e.g., 'rgba(0, 0, 0, 0.5)'
  padding: number; // in px
  align: 'left' | 'center' | 'right';
  shadow?: TextShadow;
  strokeColor?: string; // Contorno do texto
  strokeWidth?: number; // Espessura do contorno
  textTransform?: 'none' | 'uppercase' | 'lowercase';
  // Novos campos para efeitos avançados
  effect?: TextEffect; // Efeito visual (neon, hollow, etc.)
  opacity?: number; // 0-100
  uppercase?: boolean; // Converter para maiúsculas
  // Efeitos premium
  gradient?: GradientConfig; // Gradiente de cor
  multipleShadows?: TextShadow[]; // Múltiplas sombras para efeito 3D
  specialEffect?: 'neon' | '3d' | 'hollow' | 'glitch' | 'retro'; // Efeitos especiais
  borderRadius?: number; // Arredondamento do background
}

// Interface para o Logotipo da Marca
export interface LogoOverlay {
  id: string;
  src: string; // Base64
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
}

// Definição de Composições de Agência (One-Click)
export interface AgencyLayout {
  id: string;
  name: string;
  category: 'minimal' | 'luxo' | 'bold' | 'editorial' | 'promocional';
  aspectRatio: '1:1' | '9:16';
  preview: string; // URL ou ícone de preview
  logoSlot: {
    x: number;
    y: number;
    width: number;
    height: number;
    align: 'left' | 'center' | 'right';
  };
  textLayers: {
    role: 'headline' | 'subheadline' | 'eyebrow' | 'cta'; // Papel do texto na composição
    style: Partial<TextOverlay>;
  }[];
}


// Novos tipos para o editor estilo Canva
export type ShapeType = 'rectangle' | 'circle' | 'triangle' | 'line' | 'arrow';

export interface ShapeOverlay {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  opacity: number;
  borderRadius?: number; // Para retângulos arredondados
  shadow?: TextShadow;
}

export interface ImageOverlay {
  id: string;
  src: string; // Base64 ou URL
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  flipX?: boolean;
  flipY?: boolean;
  filter?: ImageFilter;
  borderRadius?: number;
  strokeColor?: string;
  strokeWidth?: number;
  shadow?: TextShadow;
}

export type ElementType = 'text' | 'shape' | 'image';

export interface CanvasElement {
  type: ElementType;
  data: TextOverlay | ShapeOverlay | ImageOverlay;
  zIndex: number;
  locked?: boolean;
  visible?: boolean;
}

export interface ImageFilter {
  brightness: number; // 0-200, default 100
  contrast: number; // 0-200, default 100
  saturate: number; // 0-200, default 100
  blur?: number; // 0-20, default 0
  grayscale?: number; // 0-100, default 0
  sepia?: number; // 0-100, default 0
  hueRotate?: number; // 0-360, default 0
  overlayColor: string; // e.g., 'rgba(0, 0, 0, 0.5)'
}

export interface Template {
  id: string;
  name: string;
  category: 'social' | 'ad' | 'story' | 'ebook';
  thumbnail: string;
  width: number;
  height: number;
  elements: CanvasElement[];
}

// --- NEW TYPES FOR AI PORTRAIT STUDIO ---
export type ImageFormat = 'Retrato (9:16)' | 'Quadrado (1:1)' | 'Paisagem (16:9)' | 'Documento (3:4)';
export type DetectedGender = 'masculino' | 'feminino' | 'indeterminado';
export type ToastMessage = { id: number; message: string; type: 'success' | 'error' };

export interface PoseDetails {
  name: string;
  icon: React.ReactNode;
  poseDescription: string;
  clothingOptions: {
    masculino: string[];
    feminino: string[];
  };
  sceneryOptions: string[];
};

// Instagram Post Structures
export interface InstagramHeadline {
  include: boolean;
  text: string | null;
  subtitle?: string | null; // Novo campo
}

export interface InstagramContent {
  legenda: string;
  hashtags: string[];
  headline: InstagramHeadline;
  image_prompt?: string;
  graphic_design_prompt?: string;
}

// Carousel Post Structures
export interface CarouselSlide {
  image_prompt?: string;
  title?: string;
  subtitle?: string; // Novo campo
  graphic_design_prompt?: string;
}

export interface CarouselContent {
  slides: CarouselSlide[];
  legenda_final: string; // The single, unified caption for the entire carousel.
  hashtags: string[];
}

// Blog Post Structures
export interface BlogContentBlock {
  type: 'text' | 'image';
  content: string; // For 'text', it's HTML. For 'image', it's the image_prompt.
}

export interface BlogPostContent {
  title: string;
  meta_description: string;
  banner_image_prompt?: string;
  blocks: BlogContentBlock[];
}

// Video Script Structures
export interface VideoScriptScene {
  scene: number;
  visual: string;
  narration: string;
  onScreenText: string;
  sceneTransition: string; // e.g., "Corte rápido", "Dissolver", "Zoom in"
  onScreenTextAnimation: string; // e.g., "Efeito máquina de escrever"
}

export interface VideoScriptContent {
  title: string;
  hook: string;
  scenes: VideoScriptScene[];
  cta: string;
  musicSuggestion: string;
}

// API Response Structures
export interface InstagramPostResponse {
  type: ContentType.Instagram;
  content: InstagramContent;
}

export interface CarouselPostResponse {
  type: ContentType.Carousel;
  content: CarouselContent;
}

export interface BlogPostResponse {
  type: ContentType.Blog;
  content: BlogPostContent;
}

export interface ReelScriptResponse {
  type: ContentType.Reel;
  content: VideoScriptContent;
}

export type APIResponse = InstagramPostResponse | CarouselPostResponse | BlogPostResponse | ReelScriptResponse;

// State Management Structures
export interface GeneratedInstagramContent extends InstagramPostResponse {
  imageUrl: string;
  originalImageUrl?: string;
  imageError?: string | null;
  editorLayers?: EditorLayers;
}
export interface GeneratedCarouselContent extends CarouselPostResponse {
  imageUrls: string[];
  originalImageUrls?: string[];
  imageErrors: (string | null)[];
  editorLayers?: (EditorLayers | null)[];
}
export interface GeneratedBlogPostContent extends BlogPostResponse {
  bannerImageUrl: string;
  bannerOriginalImageUrl?: string;
  bannerImageError?: string | null;
  bannerEditorLayers?: EditorLayers;
  bodyImageUrls: string[];
  bodyOriginalImageUrls?: string[];
  bodyImageErrors: (string | null)[];
  bodyEditorLayers?: (EditorLayers | null)[];
}

export interface GeneratedReelContent extends ReelScriptResponse {
  videoUrl?: string;
}

// Visual Asset Options (Diretor de Arte)
export interface VisualAssetOptions {
  materialType: string; // Ex: "Cartaz", "Banner", "Flyer", "Post Instagram"
  briefing: string; // Descrição criativa do que o usuário quer
  imageStyle?: string; // Estilo visual selecionado pelo usuário (ex: "Fotografia realista", "Arte digital vibrante")
  texts: {
    title: string; // Título principal
    cta?: string; // Call to Action (opcional)
    contact?: string; // Informações de contato (opcional)
  };
}

export interface GeneratedVisualAsset {
  type: ContentType.VisualAsset;
  imageUrl: string | null;
  imageError?: string | null;
  prompt: string;
  options: VisualAssetOptions;
}

export type GeneratedContent = GeneratedInstagramContent | GeneratedCarouselContent | GeneratedBlogPostContent | GeneratedReelContent | GeneratedVisualAsset | null;

export interface FullGenerationResult {
  analysis: AIAnalysis | null; // Can be null for things like visual studio
  content: GeneratedContent;
  estimatedCost?: number; // Custo total estimado em USD
}

// History Feature Structures
export interface LastRequest {
  contentType: ContentType;
  topic?: string;
  userImagesCount?: number;
  isInfiniteCarousel?: boolean;
  addImageText?: boolean;
  imageStylePrompt?: string;
  videoDuration?: number;
  videoAspectRatio?: '9:16' | '16:9';
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  request: LastRequest;
  result: FullGenerationResult;
}

// --- CALCULATOR TYPES ---
export interface FinancialData {
  // Custos Fixos
  rent: number;
  internetAndPhone: number;
  softwareSubscriptions: number; // Zoom, ImpactarPRO, etc.
  accounting: number;
  education: number; // Cursos e supervisão

  // Metas
  desiredIncome: number; // Quanto quer tirar limpo
  sessionsPerWeek: number; // Capacidade de atendimento
  weeksPerMonth: number; // Geralmente 4 ou 4.5

  // Custos Variáveis / Impostos
  marketingBudget: number; // Investimento em tráfego
  taxRate: number; // Porcentagem de imposto (ex: 6% Simples Nacional)
  transactionFee: number; // Taxa do cartão/plataforma (ex: 3.5%)
}

// --- USAGE TRACKING TYPES ---
export type UsageCategory =
  | 'chat-mestre-trg'   // Conversa com Mestre TRG
  | 'analise-trg'       // Análise TRG da anamnese
  | 'analise-corporal'  // Leitura corporal
  | 'sintese-dossie'    // Síntese final do dossiê
  | 'carrossel'         // Geração de carrossel
  | 'post-unico'        // Post único Instagram
  | 'retrato'           // Geração de retratos
  | 'edicao-imagem'     // Edição de imagem
  | 'blog'              // Post de blog
  | 'reel'              // Script de Reels
  | 'marketing'         // Marketing geral (Logos, Copy, etc.)
  | 'outro';            // Operações não categorizadas

export interface UsageLog {
  id: string;
  timestamp: number;
  type: 'text' | 'image' | 'video';
  model: string;
  cost: number;
  details: string; // e.g., "Generated Instagram Post", "Created 4 Images"
  tokens?: number; // Estimated tokens for text
  imageCount?: number; // Quantidade de imagens geradas (para type = 'image')
  category?: UsageCategory; // Categoria da operação
}

