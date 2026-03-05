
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

    const handleCopy = () => {
        let textToCopy = `Título: ${script.title}\n`;
        textToCopy += `Gancho: ${script.hook}\n\n`;
        script.scenes.forEach(scene => {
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
    <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10 flex flex-col h-full">
        <div className="p-6 space-y-4 flex-grow">
            <div>
                <h3 className="text-2xl font-bold text-white mb-2">{script.title}</h3>
                <p className="text-sm text-slate-400 italic">"{script.hook}"</p>
            </div>

            <div className="space-y-4 border-t border-b border-white/10 py-4 max-h-[40vh] overflow-y-auto">
                {script.scenes.map((scene) => (
                    <div key={scene.scene} className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                        <div className="font-bold text-teal-400">CENA {scene.scene}</div>
                        <div className="space-y-2">
                            <div>
                                <p className="text-xs font-semibold text-slate-400">VISUAL:</p>
                                <p className="text-slate-200">{scene.visual}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-400">NARRAÇÃO:</p>
                                <p className="text-slate-200">{scene.narration}</p>
                            </div>
                            {scene.onScreenText && (
                                <div>
                                    <p className="text-xs font-semibold text-slate-400">TEXTO NA TELA:</p>
                                    <p className="text-slate-200 font-medium">{scene.onScreenText} <span className="text-slate-400 text-xs italic">({scene.onScreenTextAnimation})</span></p>
                                </div>
                            )}
                            <div className="md:col-start-2">
                                <p className="text-xs font-semibold text-slate-400">TRANSIÇÃO:</p>
                                <p className="text-slate-300 text-xs italic">{scene.sceneTransition}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div>
                <p className="text-sm font-semibold text-slate-400">Chamada para Ação (CTA):</p>
                <p className="text-slate-200">{script.cta}</p>
            </div>
            <div>
                <p className="text-sm font-semibold text-slate-400">Sugestão de Música:</p>
                <p className="text-slate-200">{script.musicSuggestion}</p>
            </div>
        </div>

         <div className="p-4 bg-black/20 space-y-3">
            <button 
                onClick={() => onGenerateVideo(script)}
                disabled={isGeneratingVideo}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-teal-500/30 disabled:opacity-50 disabled:cursor-wait disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-teal-500"
            >
                <IconFilm className="w-5 h-5" />
                Gerar Vídeo com este Roteiro
            </button>
             <div className="flex gap-3">
                <button onClick={onRegenerateScript} disabled={isGeneratingVideo} className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                    <IconArrowPath className="w-4 h-4" />
                    Gerar Outro Roteiro
                </button>
                <button onClick={handleCopy} disabled={isGeneratingVideo} className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                    <IconCopy className="w-4 h-4" />
                    Copiar Roteiro
                </button>
            </div>
        </div>
    </div>
  );
};

export default VideoScriptPreview;