
import React from 'react';
import type { GeneratedVisualAsset } from '../types';
import { IconDownload, IconImage } from './Icon';
import PromptDisplay from './PromptDisplay';

interface VisualAssetPreviewProps {
  asset: GeneratedVisualAsset;
  companyDescription: string;
}

const VisualAssetPreview: React.FC<VisualAssetPreviewProps> = ({ asset, companyDescription }) => {
    
    const handleDownload = () => {
        if (!asset.imageUrl) return;
        
        const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
        const companyName = sanitize((companyDescription || 'empresa').split(' ')[0]);
        const assetName = sanitize(asset.options.texts.title || 'arte-visual');
        const filename = `${companyName}-${assetName}.png`;

        const link = document.createElement('a');
        link.href = asset.imageUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10">
            <div className="relative group">
                {asset.imageUrl ? (
                    <img src={asset.imageUrl} alt="Arte visual gerada" className="w-full aspect-auto object-contain bg-slate-700" />
                ) : (
                    <div className="w-full aspect-video bg-slate-800 flex flex-col items-center justify-center text-center p-4">
                        <IconImage className="w-12 h-12 text-slate-500 mb-2" />
                        <p className="text-slate-400 font-semibold">Falha ao gerar a arte</p>
                        {asset.imageError && <p className="text-xs text-red-400 mt-1 max-w-xs">{asset.imageError}</p>}
                        <p className="text-xs text-slate-500 mt-2">O prompt de imagem ainda está disponível abaixo.</p>
                    </div>
                )}
            </div>
            <div className="p-4">
                <h3 className="text-lg font-semibold text-slate-200">{asset.options.texts.title}</h3>
                <p className="text-sm text-slate-400 mb-4">{asset.options.materialType}</p>
                <PromptDisplay prompt={asset.prompt} />
            </div>
            <div className="p-4 bg-black/20 flex gap-2 sm:gap-4">
                <button 
                    onClick={handleDownload} 
                    disabled={!asset.imageUrl}
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <IconDownload className="w-4 h-4" />
                    Baixar Arte
                </button>
            </div>
        </div>
    );
};

export default VisualAssetPreview;