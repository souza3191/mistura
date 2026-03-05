import React, { useState, useRef, useEffect } from 'react';
import type { InstagramContent, TextBlock } from '../types';
import { IconCopy, IconDownload, IconWand, IconArrowUpTray } from './Icon';
import ImageEditor from './ImageEditor';

interface InstagramPreviewProps {
  post: InstagramContent;
  imageUrl: string;
  imageError?: string | null;
  companyDescription: string;
  onContentChange: (updatedContent: InstagramContent) => void;
  onImageUpdate: (newImageUrl: string) => void; // Used by editor
  onReplaceImageWithUpload: (file: File) => void;
  isReplacingImage: boolean;
}

const InstagramPreview: React.FC<InstagramPreviewProps> = ({ 
    post, imageUrl, imageError, companyDescription, onContentChange,
    onImageUpdate, onReplaceImageWithUpload, isReplacingImage
}) => {
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDownload = () => {
        if (!imageUrl) return;
        const link = document.createElement('a');
        const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
        const filename = `${sanitize(companyDescription)}-instagram-${sanitize(post.headline?.text || 'post')}.png`;
        link.href = imageUrl;
        link.download = filename;
        link.click();
    };

    const handleCopy = () => {
        const textToCopy = `${post.legenda}\n\n${post.hashtags.join(' ')}`;
        navigator.clipboard.writeText(textToCopy).then(() => alert('Legenda e hashtags copiadas!'));
    };
    
    const handleUploadClick = () => fileInputRef.current?.click();
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files?.[0]) { onReplaceImageWithUpload(e.target.files[0]); } e.target.value = ''; };
    
    const handleEditorSave = (newImage: string) => {
        onImageUpdate(newImage);
        setIsEditorOpen(false);
    }

    const isLoading = isReplacingImage;

    return (
        <>
            {isEditorOpen && (
                <ImageEditor
                    imageUrl={imageUrl}
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    onSave={handleEditorSave}
                />
            )}
            <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Image Column */}
                    <div className="md:col-span-1">
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                        <div className="relative w-full aspect-square bg-slate-800 group">
                            {imageUrl ? <img src={imageUrl} alt="Post preview" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-400">{imageError || "Gerando imagem..."}</div>}
                            
                             <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => setIsEditorOpen(true)} disabled={isLoading || !imageUrl} className="flex items-center gap-2 text-xs bg-black/60 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full disabled:opacity-50">
                                    <IconWand className="w-4 h-4" /> Editar com IA
                                </button>
                                <button onClick={handleUploadClick} disabled={isLoading} className="flex items-center gap-2 text-xs bg-black/60 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full"><IconArrowUpTray className="w-4 h-4" /> Substituir</button>
                            </div>
                        </div>
                    </div>

                    {/* Content Column */}
                    <div className="md:col-span-1 p-4 flex flex-col">
                        <div className="flex-grow flex flex-col gap-4">
                            <div className="flex-grow flex flex-col">
                                <label htmlFor="legenda-input" className="block text-sm font-semibold text-slate-300 mb-1">
                                    Legenda
                                </label>
                                <textarea
                                    id="legenda-input"
                                    value={post.legenda}
                                    onChange={(e) => onContentChange({ ...post, legenda: e.target.value })}
                                    className="w-full flex-grow bg-black/20 text-sm text-slate-200 p-2 rounded-md border border-transparent focus:border-teal-500 focus:ring-0 resize-y"
                                />
                            </div>
                            <div>
                                <label htmlFor="hashtags-input" className="block text-sm font-semibold text-slate-300 mb-1">
                                    Hashtags
                                </label>
                                <textarea
                                    id="hashtags-input"
                                    value={post.hashtags.join(' ')}
                                    onChange={(e) => {
                                        const hashtags = e.target.value.split(' ').filter(h => h.length > 0);
                                        onContentChange({ ...post, hashtags: hashtags });
                                    }}
                                    rows={3}
                                    className="w-full bg-black/20 text-sm text-slate-200 p-2 rounded-md border border-transparent focus:border-teal-500 focus:ring-0 resize-y font-mono"
                                />
                            </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <button onClick={handleCopy} className="flex-1 bg-white/10 text-white font-semibold py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2"><IconCopy className="w-4 h-4" />Copiar</button>
                            <button onClick={handleDownload} className="flex-1 bg-teal-600 text-white font-semibold py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2"><IconDownload className="w-4 h-4" />Baixar</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default InstagramPreview;