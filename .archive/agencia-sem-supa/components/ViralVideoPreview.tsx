import React from 'react';
import type { GeneratedViralVideo } from '../types';
import { IconCopy, IconDownload, IconFilm, IconArrowPath, IconSparkles } from './Icon';

interface ViralVideoPreviewProps {
  content: GeneratedViralVideo;
  onGenerateVideo: (prompt: string, index: number) => void;
  isGeneratingForIndex: { index: number | null; status: boolean };
  onRegenerate: () => void;
  companyDescription: string;
}

const ViralVideoPreview: React.FC<ViralVideoPreviewProps> = ({ content, onGenerateVideo, isGeneratingForIndex, onRegenerate, companyDescription }) => {

    const handleCopy = () => {
        let textToCopy = `Legenda: ${content.content.legenda}\n\n`;
        textToCopy += `Hashtags: ${content.content.hashtags.join(' ')}\n\n`;
        textToCopy += `Música Sugerida: ${content.content.musicSuggestion}`;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('Legenda e hashtags copiadas!');
        }, (err) => {
            console.error('Falha ao copiar: ', err);
        });
    };
    
    const handleDownload = (videoUrl: string, index: number) => {
        const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
        const companyName = sanitize((companyDescription || 'empresa').split(' ')[0]);
        const contentType = 'viral-video';
        const postTitle = sanitize(content.content.concept.split(' ').slice(0, 3).join(' '));
        const videoFilename = `${companyName}-${contentType}-${postTitle}-part${index + 1}.mp4`;

        const link = document.createElement('a');
        link.href = videoUrl;
        link.download = videoFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

  return (
    <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10 flex flex-col h-full">
        <div className="p-6 space-y-4 flex-grow overflow-y-auto">
            <div>
                <h3 className="text-2xl font-bold text-white mb-2">Conceito: {content.content.concept}</h3>
                <p className="text-sm text-slate-400"><strong>Música/Áudio:</strong> {content.content.musicSuggestion}</p>
            </div>
            
            <div className="space-y-4 border-t border-white/10 pt-4">
                {content.content.video_prompts.map((vp, index) => {
                    const videoState = content.videos[index];
                    const isGeneratingThis = isGeneratingForIndex.status && isGeneratingForIndex.index === index;
                    
                    return (
                        <div key={index} className="bg-black/20 p-4 rounded-lg">
                            <h4 className="font-bold text-teal-400 mb-2">
                                {vp.part ? `Vídeo - Parte ${vp.part}` : `Vídeo ${index + 1}`}
                            </h4>
                            
                            {videoState.status === 'done' && videoState.url ? (
                                <div className="mb-4">
                                    <video src={videoState.url} controls className="w-full rounded-md aspect-[9/16] object-contain bg-black" />
                                </div>
                            ) : (
                                <p className="text-xs text-slate-300 bg-black/30 p-2 rounded-md font-mono break-words mb-4">
                                    {vp.prompt}
                                </p>
                            )}

                            {videoState.status === 'idle' && (
                                <button
                                    onClick={() => onGenerateVideo(vp.prompt, index)}
                                    disabled={isGeneratingForIndex.status}
                                    className="w-full flex items-center justify-center gap-2 text-sm bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    <IconFilm className="w-4 h-4" />
                                    Gerar Vídeo {vp.part || index + 1}
                                </button>
                            )}

                            {videoState.status === 'generating' && (
                                <div className="text-center p-2 text-sm text-slate-300">
                                    <IconArrowPath className="w-5 h-5 animate-spin mx-auto mb-2" />
                                    Gerando vídeo...
                                </div>
                            )}

                             {videoState.status === 'done' && videoState.url && (
                                <button
                                    onClick={() => handleDownload(videoState.url!, index)}
                                    className="w-full flex items-center justify-center gap-2 text-sm bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
                                >
                                    <IconDownload className="w-4 h-4" />
                                    Baixar Vídeo {vp.part || index + 1}
                                </button>
                            )}

                            {videoState.status === 'error' && (
                                <div className="p-2 text-xs text-red-300 bg-red-900/20 rounded-md">
                                    <strong>Erro:</strong> {videoState.error}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>

         <div className="p-4 bg-black/20 space-y-3">
             <div className="p-3 bg-black/30 rounded-lg">
                <p className="text-sm font-semibold text-slate-300 mb-1">Legenda Sugerida</p>
                <p className="whitespace-pre-wrap text-slate-200 text-sm mb-2">{content.content.legenda}</p>
                <p className="text-slate-400 text-xs break-words">{content.content.hashtags.join(' ')}</p>
            </div>
             <div className="flex gap-3">
                <button onClick={onRegenerate} disabled={isGeneratingForIndex.status} className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                    <IconSparkles className="w-4 h-4" />
                    Gerar Outro Conceito
                </button>
                <button onClick={handleCopy} disabled={isGeneratingForIndex.status} className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                    <IconCopy className="w-4 h-4" />
                    Copiar Legenda
                </button>
            </div>
        </div>
    </div>
  );
};

export default ViralVideoPreview;
