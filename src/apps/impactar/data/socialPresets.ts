export interface TextPresetStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  backgroundColor?: string;
  padding?: number;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  shadow?: { offsetX: number; offsetY: number; blur: number; color: string };
  strokeColor?: string;
  strokeWidth?: number;
}

export interface TextPreset {
  name: string;
  category: string;
  style: TextPresetStyle;
}

export const SOCIAL_PRESETS: TextPreset[] = [
  { name: 'Gancho Bold', category: 'Gancho (Reels)', style: { fontFamily: 'Montserrat', fontSize: 64, fontWeight: 900, color: '#ffffff', strokeWidth: 3, strokeColor: '#000000', shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#000000' }, align: 'center', padding: 16 } },
  { name: 'Gancho Neon', category: 'Gancho (Reels)', style: { fontFamily: 'Righteous', fontSize: 72, fontWeight: 900, color: '#00ff88', shadow: { offsetX: 0, offsetY: 0, blur: 30, color: '#00ff88' }, strokeWidth: 2, strokeColor: '#001a33', align: 'center' } },
  { name: 'Gancho Minimalista', category: 'Gancho (Reels)', style: { fontFamily: 'Poppins', fontSize: 68, fontWeight: 700, color: '#ffffff', backgroundColor: '#000000', padding: 20, align: 'center', lineHeight: 1.2 } },
  { name: 'Gancho Pink', category: 'Gancho (Reels)', style: { fontFamily: 'Oswald', fontSize: 70, fontWeight: 900, color: '#ff1493', shadow: { offsetX: -2, offsetY: -2, blur: 0, color: '#ffffff' }, strokeWidth: 1, strokeColor: '#ffffff', align: 'center' } },
  { name: 'Gancho Azul Premium', category: 'Gancho (Reels)', style: { fontFamily: 'Montserrat', fontSize: 66, fontWeight: 800, color: '#0ea5e9', shadow: { offsetX: 3, offsetY: 3, blur: 10, color: '#0a0e27' }, backgroundColor: '#001a2e', padding: 16, align: 'center' } },
  { name: 'Capa Elegante', category: 'Capa de Carrossel', style: { fontFamily: 'Playfair Display', fontSize: 48, fontWeight: 700, color: '#2c3e50', backgroundColor: '#f5f5f5', padding: 24, align: 'center', lineHeight: 1.3, letterSpacing: 1 } },
  { name: 'Capa Editorial', category: 'Capa de Carrossel', style: { fontFamily: 'Montserrat', fontSize: 52, fontWeight: 700, color: '#ffffff', backgroundColor: '#1a1a1a', padding: 20, align: 'center', shadow: { offsetX: 0, offsetY: 2, blur: 8, color: 'rgba(0,0,0,0.3)' } } },
  { name: 'CTA Bold Vermelho', category: 'CTA / Botão', style: { fontFamily: 'Montserrat', fontSize: 36, fontWeight: 900, color: '#ffffff', backgroundColor: '#ff6b6b', padding: 16, align: 'center', shadow: { offsetX: 0, offsetY: 4, blur: 0, color: 'rgba(0,0,0,0.3)' } } },
  { name: 'CTA Success Green', category: 'CTA / Botão', style: { fontFamily: 'Poppins', fontSize: 38, fontWeight: 800, color: '#ffffff', backgroundColor: '#10b981', padding: 14, align: 'center', shadow: { offsetX: 0, offsetY: 3, blur: 8, color: 'rgba(16,185,129,0.4)' } } },
  { name: 'CTA Gold', category: 'CTA / Botão', style: { fontFamily: 'Montserrat', fontSize: 34, fontWeight: 700, color: '#1a1a1a', backgroundColor: '#fbbf24', padding: 14, align: 'center', shadow: { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(251,191,36,0.3)' } } },
  { name: 'Depoimento Elegante', category: 'Depoimento', style: { fontFamily: 'Playfair Display', fontSize: 32, fontWeight: 400, color: '#2c3e50', backgroundColor: '#f9fafb', padding: 20, align: 'center', lineHeight: 1.6, shadow: { offsetX: 0, offsetY: 1, blur: 3, color: 'rgba(0,0,0,0.1)' } } },
  { name: 'Depoimento Simples', category: 'Depoimento', style: { fontFamily: 'Inter', fontSize: 28, fontWeight: 500, color: '#1f2937', backgroundColor: '#ffffff', padding: 24, align: 'center', lineHeight: 1.7, shadow: { offsetX: 0, offsetY: 2, blur: 8, color: 'rgba(0,0,0,0.08)' } } },
  { name: 'Frase Poderosa', category: 'Frase de Impacto', style: { fontFamily: 'Righteous', fontSize: 60, fontWeight: 900, color: '#ff1493', align: 'center', lineHeight: 1.2, shadow: { offsetX: 2, offsetY: 2, blur: 0, color: '#000000' } } },
  { name: 'Frase Zen', category: 'Frase de Impacto', style: { fontFamily: 'Poppins', fontSize: 48, fontWeight: 500, color: '#6b7280', align: 'center', lineHeight: 1.5, letterSpacing: 2 } },
  { name: 'Bem-estar Roxo', category: 'Wellness', style: { fontFamily: 'Poppins', fontSize: 42, fontWeight: 600, color: '#8b5cf6', align: 'center', lineHeight: 1.4, shadow: { offsetX: 0, offsetY: 0, blur: 15, color: 'rgba(139,92,246,0.3)' } } },
  { name: 'Meditação Verde', category: 'Wellness', style: { fontFamily: 'Inter', fontSize: 36, fontWeight: 400, color: '#059669', align: 'center', lineHeight: 1.6, letterSpacing: 1, backgroundColor: '#f0fdf4', padding: 16 } },
  { name: 'Oferta Desconto', category: 'Promoção', style: { fontFamily: 'Montserrat', fontSize: 56, fontWeight: 900, color: '#ffffff', backgroundColor: '#dc2626', padding: 16, align: 'center', shadow: { offsetX: 0, offsetY: 4, blur: 0, color: '#991b1b' } } },
  { name: 'Título Forte', category: 'Título', style: { fontFamily: 'Montserrat', fontSize: 44, fontWeight: 800, color: '#1f2937', align: 'center', lineHeight: 1.2, padding: 12 } },
  { name: 'Minimalista Branco', category: 'Minimalista', style: { fontFamily: 'Inter', fontSize: 44, fontWeight: 600, color: '#ffffff', align: 'center', lineHeight: 1.3, padding: 8 } },
];

export function getCategories(): string[] {
  return Array.from(new Set(SOCIAL_PRESETS.map(p => p.category))).sort();
}

export function searchPresets(keyword: string): TextPreset[] {
  const lower = keyword.toLowerCase();
  return SOCIAL_PRESETS.filter(p => p.name.toLowerCase().includes(lower) || p.category.toLowerCase().includes(lower));
}
