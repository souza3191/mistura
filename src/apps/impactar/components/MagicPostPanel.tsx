import React, { useState } from 'react';
import { IconSparkles, IconArrowPath, IconPhoto } from './Icon';

interface MagicPostPanelProps {
    isGenerating: boolean;
    onGenerate: (topic: string, platform: 'instagram' | 'linkedin' | 'twitter', mood: string) => void;
}

export const MagicPostPanel: React.FC<MagicPostPanelProps> = ({ isGenerating, onGenerate }) => {
    const [topic, setTopic] = useState('');
    const [platform, setPlatform] = useState<'instagram' | 'linkedin' | 'twitter'>('instagram');
    const [mood, setMood] = useState('');

    const handleSubmit = () => {
        if (!topic) return;
        onGenerate(topic, platform, mood || 'Profissional e Engajador');
    };

    return (
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-gradient-to-br from-teal-600 to-cyan-600 rounded-lg shadow-lg">
                    <IconSparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-white">Magic Post</h3>
                    <p className="text-[10px] text-slate-400">Geração completa com IA</p>
                </div>
            </div>

            <div className="space-y-3">
                <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sobre o que é o post?</label>
                    <textarea
                        value={topic}
                        onChange={e => setTopic(e.target.value)}
                        placeholder="Ex: Dicas para aumentar a produtividade no home office..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-xs resize-none focus:ring-2 focus:ring-cyan-500/50 outline-none transition-all h-20"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Plataforma</label>
                        <select
                            value={platform}
                            onChange={e => setPlatform(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white text-xs focus:ring-2 focus:ring-cyan-500/50 outline-none"
                        >
                            <option value="instagram">Instagram</option>
                            <option value="linkedin">LinkedIn</option>
                            <option value="twitter">Twitter / X</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Vibe / Mood</label>
                        <input
                            type="text"
                            value={mood}
                            onChange={e => setMood(e.target.value)}
                            placeholder="Ex: Minimalista, Tech..."
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white text-xs focus:ring-2 focus:ring-cyan-500/50 outline-none"
                        />
                    </div>
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={isGenerating || !topic}
                    className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${isGenerating || !topic
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-cyan-600 hover:bg-cyan-500 text-white hover:scale-[1.02] active:scale-[0.98] shadow-cyan-500/25'
                        }`}
                >
                    {isGenerating ? (
                        <>
                            <IconArrowPath className="w-4 h-4 animate-spin" />
                            <span>Criando Mágica...</span>
                        </>
                    ) : (
                        <>
                            <IconSparkles className="w-4 h-4" />
                            <span>Gerar Post Mágico</span>
                        </>
                    )}
                </button>
            </div>

            <div className="text-[9px] text-slate-600 text-center px-4">
                A IA irá gerar o texto, a imagem de fundo e ajustar o layout automaticamente.
            </div>
        </div>
    );
};
