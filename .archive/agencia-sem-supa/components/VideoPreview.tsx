
import React from 'react';
import type { VideoScriptContent } from '../types';
import { IconCopy, IconDownload } from './Icon';

interface VideoPreviewProps {
  script: VideoScriptContent;
  videoUrl: string;
  companyDescription: string;
}

const VideoPreview: React.FC<VideoPreviewProps> = ({ script, videoUrl, companyDescription }) => {

    const handleCopy = () => {
        let textToCopy = `Título: ${script.title}\n`;
        textToCopy += `Gancho: ${script.hook}\n\n`;
        script.scenes.forEach(scene => {
            textToCopy += `CENA ${scene.scene}:\n`;
            textToCopy += `Visual: ${scene.visual}\n`;
            textToCopy += `Narração: ${scene.narration}\n`;
            if (scene.onScreenText) {
                textToCopy += `Texto na Tela: ${scene.onScreenText}\n`;
            }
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
    
    const handleDownload = () => {
        const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
        const companyName = sanitize((companyDescription || 'empresa').split(' ')[0]);
        const contentType = 'reel';
        const postTitle = sanitize(script.title);
        const videoFilename = `${companyName}-${contentType}-${postTitle}.mp4`;

        const link = document.createElement('a');
        link.href = videoUrl;
        link.download = videoFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

  return (
    <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10 flex flex-col h-full">
        <div className="w-full aspect-[9/16] bg-black">
             <video src={videoUrl} controls className="w-full h-full object-contain" />
        </div>
        <div className="p-4 space-y-2 flex-grow overflow-y-auto">
             <h4 className="text-lg font-bold text-white">{script.title}</h4>
            <details className="bg-black/20 p-2 rounded-lg">
                <summary className="cursor-pointer text-sm font-semibold text-slate-300">Ver Roteiro Utilizado</summary>
                <div className="mt-2 space-y-2 text-xs text-slate-400 border-t border-white/10 pt-2">
                   {script.scenes.map((scene) => (
                        <div key={scene.scene}>
                            <p className="font-bold text-teal-400">CENA {scene.scene}:</p>
                            <p className="">{scene.visual}</p>
                        </div>
                   ))}
                </div>
            </details>
        </div>
         <div className="p-4 bg-black/20 flex gap-2 sm:gap-4">
            <button onClick={handleCopy} className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm">
                <IconCopy className="w-4 h-4" />
                Copiar Roteiro
            </button>
            <button 
                onClick={handleDownload}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm"
            >
                <IconDownload className="w-4 h-4" />
                Baixar Vídeo (MP4)
            </button>
        </div>
    </div>
  );
};

export default VideoPreview;
