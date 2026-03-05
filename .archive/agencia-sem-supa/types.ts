import { IconArchiveBox } from './Icon';

export enum ContentType {
  Instagram = 'INSTAGRAM_POST',
  Carousel = 'CAROUSEL_POST',
  Blog = 'BLOG_POST',
  Reel = 'REEL',
  VisualAsset = 'VISUAL_ASSET',
  ViralVideo = 'VIRAL_VIDEO',
}

export interface Company {
  id: string; // Corresponds to the company ID in the database
  user_id: string; // Foreign key to auth.users.id
  name: string;
  description: string;
  knowledge_base: string | null; // <-- MUDADO AQUI
  social_handle: string; // <-- MUDADO AQUI
  brand_image: { data: string; mimeType: string } | null; // <-- MUDADO AQUI
  settings: {
    postingFrequency?: PostingFrequency;
    addImageText?: boolean;
    imageStylePrompt?: string;
    isInfiniteCarousel?: boolean;
    videoDuration?: number;
    videoAspectRatio?: '9:16' | '16:9';
    videoBackgroundMusic?: string;
    imageModelId?: string;
    replicateApiKey?: string;
  } | null;
}

// AI-generated brand strategy
export interface AIAnalysis {
  persona: string;
  toneOfVoice: string;
  visualStyle: string;
  typographyStyle: string;
}

// New type for Personas
export interface Persona {
  id: string;
  company_id: string;
  name: string;
  description: string;
  created_at: string;
}

// New types for Content Calendar
export interface PostingFrequency {
  instagramPostsPerWeek: number;
  carouselPostsPerWeek: number;
  blogPostsPerWeek: number;
  reelsPerWeek: number;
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
}

// Instagram Post Structures
export interface InstagramHeadline {
  include: boolean;
  text: string | null;
}

export interface InstagramContent {
  legenda: string;
  hashtags: string[];
  headline: InstagramHeadline;
  image_prompt?: string;
}

// Carousel Post Structures
export interface CarouselSlide {
  image_prompt?: string;
  title?: string;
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
  onScreenTextAnimation: string; // e.g., "Fade in", "Efeito máquina de escrever"
}

export interface VideoScriptContent {
  title: string;
  hook: string;
  scenes: VideoScriptScene[];
  cta: string;
  musicSuggestion: string;
}

// Visual Asset structures
export interface VisualAssetOptions {
  materialType: string;
  briefing: string;
  texts: { // Textos essenciais que DEVEM estar na arte final
    title: string;
    cta: string;
    contact: string;
  };
}

export interface VisualAssetContent {
  prompt: string;
}

export interface ViralVideoPrompt {
  prompt: string;
  part?: number;
}

export interface ViralVideoContent {
  concept: string;
  musicSuggestion: string;
  legenda: string;
  hashtags: string[];
  video_prompts: ViralVideoPrompt[];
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

export interface VisualAssetResponse {
  type: ContentType.VisualAsset;
  content: VisualAssetContent;
}

export interface ViralVideoResponse {
  type: ContentType.ViralVideo;
  content: ViralVideoContent;
}

export type APIResponse = InstagramPostResponse | CarouselPostResponse | BlogPostResponse | ReelScriptResponse | VisualAssetResponse | ViralVideoResponse;

// NEW: For selectable text areas
export interface TextBlock {
  text: string;
  // Bounding box in pixels, relative to the top-left of the image
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}


// State Management Structures
export interface GeneratedInstagramContent extends InstagramPostResponse {
  imageUrl: string;
  imageError?: string | null;
  textBlocks?: TextBlock[];
  imageDimensions?: { width: number, height: number };
}
export interface GeneratedCarouselContent extends CarouselPostResponse {
  imageUrls: string[];
  imageErrors: (string | null)[];
  textBlocks?: TextBlock[][];
  imageDimensions?: { width: number, height: number }[];
}
export interface GeneratedBlogPostContent extends BlogPostResponse {
  bannerImageUrl: string;
  bannerImageError?: string | null;
  bannerTextBlocks?: TextBlock[];
  bannerImageDimensions?: { width: number, height: number };

  bodyImageUrls: string[];
  bodyImageErrors: (string | null)[];
}

export interface GeneratedReelContent {
  type: ContentType.Reel;
  script: VideoScriptContent;
  videoUrl?: string;
}

export interface GeneratedVisualAsset {
  type: ContentType.VisualAsset;
  imageUrl: string;
  imageError?: string | null;
  prompt: string;
  options: VisualAssetOptions;
}

export interface GeneratedViralVideo {
  type: ContentType.ViralVideo;
  content: ViralVideoContent;
  videos: {
    url: string | null;
    status: 'idle' | 'generating' | 'done' | 'error';
    error: string | null;
  }[];
}


export type GeneratedContent = GeneratedInstagramContent | GeneratedCarouselContent | GeneratedBlogPostContent | GeneratedReelContent | GeneratedVisualAsset | GeneratedViralVideo | null;

export interface FullGenerationResult {
  analysis: AIAnalysis | null;
  content: GeneratedContent;
  cost_brl: number;
}

export interface GeneratedLogo {
  id?: string;
  company_id: string;
  url: string;
  prompt: string;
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
  videoBackgroundMusic?: string;
  visualAssetOptions?: VisualAssetOptions;
}

export interface HistoryItem {
  id: string;
  company_id: string;
  timestamp: string;
  request: LastRequest;
  result?: FullGenerationResult; // Now optional to allow for lightweight history lists
  title: string;
}

// Gallery Feature Structures
export interface CreationItem {
  id: string;
  company_id: string;
  created_at: string;
  content: FullGenerationResult;
  size_bytes: number;
  cost_brl: number;
}