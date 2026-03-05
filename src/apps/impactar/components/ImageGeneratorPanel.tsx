import React, { useState } from 'react';
import { IconPhoto, IconArrowPath } from './Icon';

interface ImageGeneratorPanelProps {
    isGenerating: boolean;
    onGenerate: (prompt: string, aspectRatio: string, style: string) => void;
}

export const ImageGeneratorPanel: React.FC<ImageGeneratorPanelProps> = ({ isGenerating, onGenerate }) => {
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [style, setStyle] = useState('Fotográfico');

    const handleSubmit = () => {
        if (!prompt) return;
        onGenerate(prompt, aspectRatio, style);
    };

    return (
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-gradient-to-br from-pink-600 to-rose-600 rounded-lg shadow-lg">
                    <IconPhoto className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-white">Criar Imagem</h3>
                    <p className="text-[10px] text-slate-400">Gere imagens únicas com IA</p>
                </div>
            </div>

            <div className="space-y-3">
                <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Descrição</label>
                    <textarea
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        placeholder="Ex: Uma paisagem futurista com luzes neon..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-xs resize-none focus:ring-2 focus:ring-rose-500/50 outline-none transition-all h-20"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Formato</label>
                        <select
                            value={aspectRatio}
                            onChange={e => setAspectRatio(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white text-xs focus:ring-2 focus:ring-rose-500/50 outline-none"
                        >
                            <option value="1:1">Quadrado (1:1)</option>
                            <option value="16:9">Widescreen (16:9)</option>
                            <option value="9:16">Story (9:16)</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Estilo</label>
                        <select
                            value={style}
                            onChange={e => setStyle(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white text-xs focus:ring-2 focus:ring-rose-500/50 outline-none"
                        >
                            <option value="Fotográfico">Realista</option>
                            <option value="Cinematográfico">Cinematográfico</option>
                            <option value="3D">Render 3D</option>
                            <option value="Anime">Anime</option>
                            <option value="Digital Art">Arte Digital</option>
                            <option value="Minimalista">Minimalista</option>
                        </select>
                    </div>
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={isGenerating || !prompt}
                    className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${isGenerating || !prompt
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-rose-600 hover:bg-rose-500 text-white hover:scale-[1.02] active:scale-[0.98] shadow-rose-500/25'
                        }`}
                >
                    {isGenerating ? (
                        <>
                            <IconArrowPath className="w-4 h-4 animate-spin" />
                            <span>Gerando...</span>
                        </>
                    ) : (
                        <>
                            <IconPhoto className="w-4 h-4" />
                            <span>Gerar Imagem</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};
