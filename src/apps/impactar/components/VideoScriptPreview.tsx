import React from 'react';
import type { VideoScriptContent } from '../types';
import { IconCopy, IconFilm, IconArrowPath } from './Icon';

interface VideoScriptPreviewProps {
    script: VideoScriptContent;
    onGenerateVideo: (script: VideoScriptContent) => void;
    onRegenerateScript: () => void;
    isGeneratingVideo: boolean;
}

const VideoScriptPreview: React.FC<VideoScriptPreviewProps> = ({ script, onGenerateVideo, onRegenerateScript, isGeneratingVideo }) => {
    if (!script) return <div className="p-6 text-center text-slate-400">Roteiro não disponível.</div>;

    const handleCopy = () => {
        let textToCopy = `Título: ${script.title}\n`;
        textToCopy += `Gancho: ${script.hook}\n\n`;
        (script.scenes || []).forEach(scene => {
            textToCopy += `CENA ${scene.scene}:\n`;
            textToCopy += `Visual: ${scene.visual}\n`;
            textToCopy += `Narração: ${scene.narration}\n`;
            if (scene.onScreenText) {
                textToCopy += `Texto na Tela: ${scene.onScreenText}\n`;
                textToCopy += `Animação do Texto: ${scene.onScreenTextAnimation}\n`;
            }
            textToCopy += `Transição: ${scene.sceneTransition}\n`;
            textToCopy += `\n`;
        });
        textToCopy += `CTA: ${script.cta}\n`;
        textToCopy += `Música Sugerida: ${script.musicSuggestion}\n`;

        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('Roteiro copiado para a área de transferência!');
        }, (err) => {
            console.error('Falha ao copiar roteiro: ', err);
        });
    };

    return (
        <div className="bg-slate-900/50 rounded-xl overflow-hidden animate-fade-in border border-slate-700 flex flex-col h-full shadow-2xl">
            <div className="p-6 space-y-6 flex-grow">
                <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700">
                    <h3 className="text-2xl font-bold text-white mb-2">{script.title}</h3>
                    <p className="text-sm text-cyan-400 italic font-medium">"{script.hook}"</p>
                </div>

                <div className="space-y-6 border-t border-b border-slate-700/50 py-6 max-h-[50vh] overflow-y-auto px-2 custom-scrollbar">
                    {(script.scenes || []).map((scene) => (
                        <div key={scene.scene} className="bg-slate-800/20 p-4 rounded-xl border border-slate-800 space-y-3">
                            <div className="flex items-center gap-2">
                                <span className="bg-cyan-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest">
                                    Cena {scene.scene}
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">🧠 Visual</p>
                                    <p className="text-sm text-slate-300 leading-relaxed">{scene.visual}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">🎙️ Narração</p>
                                    <p className="text-sm text-slate-200 leading-relaxed italic">"{scene.narration}"</p>
                                </div>
                            </div>
                            {scene.onScreenText && (
                                <div className="pt-2 border-t border-slate-700/50 flex flex-wrap gap-x-4 gap-y-1">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">📱 Texto na Tela</p>
                                        <p className="text-xs text-white font-medium">{scene.onScreenText}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">✨ Animação</p>
                                        <p className="text-[10px] text-cyan-400">{scene.onScreenTextAnimation}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">🏁 CTA Final</p>
                        <p className="text-sm text-slate-200 font-semibold">{script.cta}</p>
                    </div>
                    <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">🎵 Música Sugerida</p>
                        <p className="text-sm text-slate-300 italic">{script.musicSuggestion}</p>
                    </div>
                </div>
            </div>

            <div className="p-6 bg-slate-900/80 border-t border-slate-700">
                <div className="flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={onRegenerateScript}
                        className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 shadow-xl shadow-cyan-600/20 active:scale-95"
                    >
                        <IconArrowPath className="w-5 h-5" />
                        Gerar Outro Roteiro
                    </button>
                    <button
                        onClick={handleCopy}
                        className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 border border-slate-700 active:scale-95"
                    >
                        <IconCopy className="w-5 h-5" />
                        Copiar Roteiro
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VideoScriptPreview;