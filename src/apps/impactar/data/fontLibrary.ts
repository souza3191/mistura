/**
 * fontLibrary.ts - Biblioteca de Fontes Profissionais
 * 50+ fontes organizadas por categoria para o Super Editor de Texto
 */

// Categorias de fontes
export type FontCategory = 'display' | 'script' | 'serif' | 'sans' | 'decorative' | 'handwritten' | 'retro' | 'modern';

export interface FontDefinition {
    name: string;
    category: FontCategory;
    weights: number[];
    googleFont: boolean;
    preview: string;
}

// Fontes disponíveis organizadas por categoria
export const FONT_LIBRARY: Record<FontCategory, FontDefinition[]> = {
    display: [
        { name: 'Bebas Neue', category: 'display', weights: [400], googleFont: true, preview: 'IMPACTO' },
        { name: 'Anton', category: 'display', weights: [400], googleFont: true, preview: 'PROMOÇÃO' },
        { name: 'Oswald', category: 'display', weights: [400, 500, 600, 700], googleFont: true, preview: 'DESTAQUE' },
        { name: 'Bangers', category: 'display', weights: [400], googleFont: true, preview: 'POW!' },
        { name: 'Fredoka One', category: 'display', weights: [400], googleFont: true, preview: 'DIVERTIDO' },
        { name: 'Bungee', category: 'display', weights: [400], googleFont: true, preview: 'AÇÃO' },
        { name: 'Rubik Mono One', category: 'display', weights: [400], googleFont: true, preview: 'TECH' },
        { name: 'Black Ops One', category: 'display', weights: [400], googleFont: true, preview: 'FORÇA' },
        { name: 'Alfa Slab One', category: 'display', weights: [400], googleFont: true, preview: 'BOLD' },
        { name: 'Archivo Black', category: 'display', weights: [400], googleFont: true, preview: 'SÓLIDO' },
    ],
    script: [
        { name: 'Pacifico', category: 'script', weights: [400], googleFont: true, preview: 'Elegante' },
        { name: 'Dancing Script', category: 'script', weights: [400, 500, 600, 700], googleFont: true, preview: 'Suave' },
        { name: 'Lobster', category: 'script', weights: [400], googleFont: true, preview: 'Clássico' },
        { name: 'Sacramento', category: 'script', weights: [400], googleFont: true, preview: 'Delicado' },
        { name: 'Great Vibes', category: 'script', weights: [400], googleFont: true, preview: 'Luxo' },
        { name: 'Allura', category: 'script', weights: [400], googleFont: true, preview: 'Sofisticado' },
        { name: 'Satisfy', category: 'script', weights: [400], googleFont: true, preview: 'Casual' },
        { name: 'Tangerine', category: 'script', weights: [400, 700], googleFont: true, preview: 'Fino' },
    ],
    serif: [
        { name: 'Playfair Display', category: 'serif', weights: [400, 500, 600, 700, 800, 900], googleFont: true, preview: 'Elegância' },
        { name: 'Merriweather', category: 'serif', weights: [300, 400, 700, 900], googleFont: true, preview: 'Clássico' },
        { name: 'Lora', category: 'serif', weights: [400, 500, 600, 700], googleFont: true, preview: 'Atemporal' },
        { name: 'Crimson Text', category: 'serif', weights: [400, 600, 700], googleFont: true, preview: 'Refinado' },
        { name: 'Libre Baskerville', category: 'serif', weights: [400, 700], googleFont: true, preview: 'Editorial' },
        { name: 'EB Garamond', category: 'serif', weights: [400, 500, 600, 700, 800], googleFont: true, preview: 'Histórico' },
    ],
    sans: [
        { name: 'Montserrat', category: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], googleFont: true, preview: 'Moderno' },
        { name: 'Poppins', category: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], googleFont: true, preview: 'Limpo' },
        { name: 'Inter', category: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], googleFont: true, preview: 'UI' },
        { name: 'Roboto', category: 'sans', weights: [100, 300, 400, 500, 700, 900], googleFont: true, preview: 'Google' },
        { name: 'Open Sans', category: 'sans', weights: [300, 400, 500, 600, 700, 800], googleFont: true, preview: 'Neutro' },
        { name: 'Lato', category: 'sans', weights: [100, 300, 400, 700, 900], googleFont: true, preview: 'Amigável' },
        { name: 'Nunito', category: 'sans', weights: [200, 300, 400, 500, 600, 700, 800, 900], googleFont: true, preview: 'Arredondado' },
        { name: 'Raleway', category: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], googleFont: true, preview: 'Elegante' },
        { name: 'Sora', category: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800], googleFont: true, preview: 'Geométrico' },
    ],
    decorative: [
        { name: 'Righteous', category: 'decorative', weights: [400], googleFont: true, preview: 'RETRO' },
        { name: 'Russo One', category: 'decorative', weights: [400], googleFont: true, preview: 'SPORT' },
        { name: 'Orbitron', category: 'decorative', weights: [400, 500, 600, 700, 800, 900], googleFont: true, preview: 'CYBER' },
        { name: 'Press Start 2P', category: 'decorative', weights: [400], googleFont: true, preview: 'GAME' },
        { name: 'Creepster', category: 'decorative', weights: [400], googleFont: true, preview: 'TERROR' },
        { name: 'Monoton', category: 'decorative', weights: [400], googleFont: true, preview: 'NEON' },
        { name: 'Rubik Glitch', category: 'decorative', weights: [400], googleFont: true, preview: 'GLITCH' },
    ],
    handwritten: [
        { name: 'Permanent Marker', category: 'handwritten', weights: [400], googleFont: true, preview: 'Marcador' },
        { name: 'Indie Flower', category: 'handwritten', weights: [400], googleFont: true, preview: 'Caderno' },
        { name: 'Shadows Into Light', category: 'handwritten', weights: [400], googleFont: true, preview: 'Leve' },
        { name: 'Caveat', category: 'handwritten', weights: [400, 500, 600, 700], googleFont: true, preview: 'Natural' },
        { name: 'Kalam', category: 'handwritten', weights: [300, 400, 700], googleFont: true, preview: 'Escrito' },
        { name: 'Patrick Hand', category: 'handwritten', weights: [400], googleFont: true, preview: 'Amigável' },
    ],
    retro: [
        { name: 'Abril Fatface', category: 'retro', weights: [400], googleFont: true, preview: 'VINTAGE' },
        { name: 'Bowlby One SC', category: 'retro', weights: [400], googleFont: true, preview: 'ANOS 70' },
        { name: 'Fascinate', category: 'retro', weights: [400], googleFont: true, preview: 'DISCO' },
        { name: 'Faster One', category: 'retro', weights: [400], googleFont: true, preview: 'SPEED' },
        { name: 'Fugaz One', category: 'retro', weights: [400], googleFont: true, preview: 'DINAMICO' },
    ],
    modern: [
        { name: 'Exo 2', category: 'modern', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], googleFont: true, preview: 'FUTURISTA' },
        { name: 'Rajdhani', category: 'modern', weights: [300, 400, 500, 600, 700], googleFont: true, preview: 'TECH' },
        { name: 'Saira', category: 'modern', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], googleFont: true, preview: 'ESPORTIVO' },
        { name: 'Teko', category: 'modern', weights: [300, 400, 500, 600, 700], googleFont: true, preview: 'CONDENSADO' },
        { name: 'Michroma', category: 'modern', weights: [400], googleFont: true, preview: 'SCIFI' },
    ],
};

// Lista plana de todas as fontes para uso rápido
export const ALL_FONTS: string[] = Object.values(FONT_LIBRARY)
    .flat()
    .map(f => f.name);

// Nomes das categorias em português
export const CATEGORY_NAMES: Record<FontCategory, string> = {
    display: '🔥 Display / Impacto',
    script: '✨ Script / Cursivas',
    serif: '📰 Serifadas / Clássicas',
    sans: '🔲 Sans-Serif / Modernas',
    decorative: '🎭 Decorativas',
    handwritten: '✏️ Manuscritas',
    retro: '🕺 Retrô / Vintage',
    modern: '🚀 Modernas / Tech',
};

// Gera URL do Google Fonts para carregar todas as fontes
export const getGoogleFontsUrl = (): string => {
    const families = Object.values(FONT_LIBRARY)
        .flat()
        .filter(f => f.googleFont)
        .map(f => {
            const weights = f.weights.join(';');
            return `family=${f.name.replace(/ /g, '+')}:wght@${weights}`;
        })
        .join('&');

    return `https://fonts.googleapis.com/css2?${families}&display=swap`;
};

// Buscar fonte por nome
export const getFontByName = (name: string): FontDefinition | undefined => {
    return Object.values(FONT_LIBRARY)
        .flat()
        .find(f => f.name.toLowerCase() === name.toLowerCase());
};

// Buscar fontes por categoria
export const getFontsByCategory = (category: FontCategory): FontDefinition[] => {
    return FONT_LIBRARY[category] || [];
};

export default FONT_LIBRARY;
