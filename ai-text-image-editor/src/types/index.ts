export interface TextStyle {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
  opacity: number;
  textShadow: {
    enabled: boolean;
    x: number;
    y: number;
    blur: number;
    color: string;
  };
  letterSpacing: number;
  lineHeight: number;
  textAlign: 'left' | 'center' | 'right';
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textStroke: {
    enabled: boolean;
    width: number;
    color: string;
  };
  rotation: number;
  gradient?: {
    enabled: boolean;
    colors: string[];
    type: 'linear' | 'radial';
    angle: number;
  };
}

export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  style: TextStyle;
  zIndex: number;
  locked: boolean;
  visible: boolean;
}

export interface TextPreset {
  id: string;
  name: string;
  category: PresetCategory;
  preview: string;
  text: string;
  style: Partial<TextStyle>;
  tags: string[];
}

export type PresetCategory =
  | 'motivacional'
  | 'promocional'
  | 'minimalista'
  | 'bold'
  | 'elegante'
  | 'divertido'
  | 'corporativo'
  | 'social'
  | 'autoconhecimento'
  | 'saude-mental'
  | 'ansiedade'
  | 'relacionamentos'
  | 'limites'
  | 'emocional'
  | 'autocuidado'
  | 'mindfulness'
  | 'trauma-cura'
  | 'frases-terapeuticas'
  | 'consultorio'
  | 'y2k'
  | 'brutalista'
  | 'editorial'
  | 'retro'
  | 'gradient';

export interface CanvasSize {
  width: number;
  height: number;
  name: string;
}

export interface EditorState {
  layers: TextLayer[];
  selectedLayerId: string | null;
  backgroundImage: string | null;
  canvasSize: CanvasSize;
  zoom: number;
  history: TextLayer[][];
  historyIndex: number;
}

export const FONTS = [
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Poppins', value: 'Poppins, sans-serif' },
  { name: 'Montserrat', value: 'Montserrat, sans-serif' },
  { name: 'Playfair Display', value: 'Playfair Display, serif' },
  { name: 'Roboto', value: 'Roboto, sans-serif' },
  { name: 'Open Sans', value: 'Open Sans, sans-serif' },
  { name: 'Lato', value: 'Lato, sans-serif' },
  { name: 'Oswald', value: 'Oswald, sans-serif' },
  { name: 'Raleway', value: 'Raleway, sans-serif' },
  { name: 'Bebas Neue', value: 'Bebas Neue, sans-serif' },
  { name: 'Pacifico', value: 'Pacifico, cursive' },
  { name: 'Dancing Script', value: 'Dancing Script, cursive' },
];

export const CANVAS_PRESETS = [
  { name: 'Instagram Post', width: 1080, height: 1080 },
  { name: 'Instagram Story', width: 1080, height: 1920 },
  { name: 'Facebook Post', width: 1200, height: 630 },
  { name: 'Twitter Post', width: 1200, height: 675 },
  { name: 'LinkedIn Post', width: 1200, height: 627 },
  { name: 'YouTube Thumbnail', width: 1280, height: 720 },
  { name: 'Pinterest Pin', width: 1000, height: 1500 },
  { name: 'Story 9:16', width: 1080, height: 1920 },
];
