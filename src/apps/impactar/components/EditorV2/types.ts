export interface TextStyle {
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    color: string;
    backgroundColor: string;
    backgroundOpacity: number;
    padding?: number;
    width?: number;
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
    fontStyle?: 'normal' | 'italic';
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

export interface PresetLayer {
    text: string;
    style: Partial<TextStyle>;
    relativeX: number; // 0 to 1
    relativeY: number; // 0 to 1
    width?: number;
}

export interface CompositionPreset {
    id: string;
    name: string;
    category: PresetCategory;
    preview: string;
    layers: PresetLayer[];
    tags: string[];
}

export type PresetCategory =
    | 'impact'
    | 'templates'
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
    pan: { x: number; y: number };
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
    { name: 'Instagram Reels / Story', width: 1080, height: 1920 },
    { name: 'Post Quadrado (1:1)', width: 1080, height: 1080 },
    { name: 'Post Retangular (4:5)', width: 1080, height: 1350 },
    { name: 'Facebook Post', width: 1200, height: 630 },
    { name: 'Capa do Facebook', width: 820, height: 312 },
    { name: 'Twitter Post', width: 1200, height: 675 },
    { name: 'LinkedIn Post', width: 1200, height: 627 },
    { name: 'YouTube Thumbnail', width: 1280, height: 720 },
    { name: 'Pinterest Pin', width: 1000, height: 1500 },
];
