import React, { useState, useRef, useEffect } from 'react';
import type { InstagramContent } from '../types';
import { IconCopy, IconDownload, IconArrowPath, IconImage, IconShare, IconPencil, IconSparkles, IconArrowUpTray, IconWand, IconPalette } from './Icon';
import PromptDisplay from './PromptDisplay';
import { downloadInstagramPackage } from '../utils/downloadHelper';


interface InstagramPreviewProps {
    post: InstagramContent;
    imageUrl: string;
    imageError?: string | null;
    onRegenerateImage: (prompt: string, index: number) => void;
    isRegenerating: boolean;
    onReplaceImageWithUpload: (file: File, index: number) => void;
    isReplacingImage: boolean;
    isUserUploaded?: boolean;
    companyDescription: string;
    onEditInStudio: (imageUrl: string, text?: string) => void;
    /** Callback para atualizar a imagem após edição rápida */
    onImageUpdate?: (newImageUrl: string) => void;
    /** Se true, o texto foi renderizado na imagem pela IA, então não mostrar overlay HTML */
    textRenderedInImage?: boolean;
    /** Se true, significa que a imagem foi editada no Studio - não mostrar overlay HTML */
    isEdited?: boolean;
}

const InstagramPreview: React.FC<InstagramPreviewProps> = ({ post, imageUrl, imageError, onRegenerateImage, isRegenerating, onReplaceImageWithUpload, isReplacingImage, isUserUploaded, companyDescription, onEditInStudio, onImageUpdate, textRenderedInImage, isEdited }) => {
    const [isEditingPrompt, setIsEditingPrompt] = useState(false);
    const [editedPrompt, setEditedPrompt] = useState(post.image_prompt || '');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [regenerationType, setRegenerationType] = useState<'new' | 'edit' | 'style' | null>(null);

    // Estado para imagem editável
    const [currentEditableImage, setCurrentEditableImage] = useState(imageUrl);

    // 🔍 DEBUG: Verificar se headline está chegando no preview
    console.log('[DEBUG InstagramPreview] Headline:', {
        headline: post.headline,
        headlineText: post.headline?.text,
        headlineInclude: post.headline?.include,
        shouldShowText: post.headline && post.headline.text
    });

    useEffect(() => {
        if (!isRegenerating) {
            setRegenerationType(null);
        }
    }, [isRegenerating]);

    // Sincronizar imagem editável quando imageUrl muda
    useEffect(() => {
        setCurrentEditableImage(imageUrl);
    }, [imageUrl]);

    const handleCopy = () => {
        const hashtagsText = Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags;
        const textToCopy = `${post.legenda}\n\n${hashtagsText}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('Legenda e hashtags copiadas para a área de transferência!');
        }, (err) => {
            console.error('Falha ao copiar texto: ', err);
        });
    };

    const handleDownload = () => {
        downloadInstagramPackage(post, imageUrl, companyDescription);
    };

    const handleShare = async () => {
        const shareData = {
            title: 'Post do Instagram',
            text: `${post.legenda}\n\n${Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags}`,
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                alert("A API de compartilhamento não é suportada neste navegador.");
            }
        } catch (err) {
            console.error('Error sharing:', err);
        }
    };

    const handleRegenerateClick = () => {
        setEditedPrompt(post.image_prompt || '');
        setIsEditingPrompt(true);
    };

    const handleCancelEdit = () => {
        setIsEditingPrompt(false);
    };

    const handleConfirmRegenerate = () => {
        if (editedPrompt.trim()) {
            setRegenerationType('edit');
            onRegenerateImage(editedPrompt, 0);
            setIsEditingPrompt(false);
        }
    };

    const handleNewImageClick = () => {
        if (post.image_prompt) {
            setRegenerationType('new');
            onRegenerateImage(post.image_prompt, 0);
        }
    }

    // Gerar imagem com estilo diferente
    const handleStyleVariationClick = () => {
        if (post.image_prompt) {
            setRegenerationType('style');
            // Adiciona sufixo de variação de estilo ao prompt
            const styleVariations = [
                'alternative artistic interpretation, different color palette',
                'minimalist style, clean composition',
                'dramatic lighting, high contrast',
                'warm tones, golden hour atmosphere',
                'cool tones, professional studio lighting',
                'vintage aesthetic, film grain',
                'modern vibrant style, bold colors'
            ];
            const randomStyle = styleVariations[Math.floor(Math.random() * styleVariations.length)];
            const variedPrompt = `${post.image_prompt}, ${randomStyle}`;
            onRegenerateImage(variedPrompt, 0);
        }
    }

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onReplaceImageWithUpload(e.target.files[0], 0);
        }
        e.target.value = ''; // Reset for same file upload
    };

    const isLoading = isRegenerating || isReplacingImage;



    return (
        <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-slate-700">
            <div className="relative group">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
                {imageUrl ? (
                    <>
                        <img src={imageUrl} alt="Generated Instagram post" className="w-full aspect-square object-cover bg-slate-700" />
                        {post.headline && post.headline.text && !textRenderedInImage && !isEdited && (
                            <div className="absolute inset-0 flex items-center justify-center p-8 text-center z-10 pointer-events-none">
                                <h2
                                    className="text-red-600 font-black text-5xl uppercase leading-none"
                                    style={{
                                        fontFamily: 'Inter, sans-serif',
                                        textShadow: '2px 2px 0px rgba(0,0,0,0.5), 0 0 15px rgba(255,255,255,0.3)',
                                        letterSpacing: '-2px',
                                        wordBreak: 'break-word',
                                    }}
                                >
                                    {post.headline.text}
                                </h2>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="w-full aspect-square bg-slate-800 flex flex-col items-center justify-center text-center p-4 relative">
                        {/* Overlay de texto para modo gratuito/placeholder no post único */}
                        {post.headline && post.headline.text && (
                            <div className="absolute inset-0 flex items-center justify-center p-8 text-center z-10 pointer-events-none">
                                <h2
                                    className="text-red-600/80 font-black text-5xl uppercase leading-none select-none"
                                    style={{
                                        fontFamily: 'Inter, sans-serif',
                                        textShadow: '2px 2px 0px rgba(0,0,0,0.1), 0 0 10px rgba(255,255,255,0.1)',
                                        letterSpacing: '-2px',
                                        wordBreak: 'break-word',
                                    }}
                                >
                                    {post.headline.text}
                                </h2>
                            </div>
                        )}
                        <IconImage className="w-12 h-12 text-slate-500 mb-2" />
                        <p className="text-slate-400 font-semibold">Falha ao gerar a imagem</p>
                        {imageError && <p className="text-xs text-red-400 mt-1 max-w-xs">{imageError}</p>}
                        <p className="text-xs text-slate-500 mt-2">{post.image_prompt ? "O prompt de imagem ainda está disponível abaixo." : "A imagem foi fornecida pelo usuário."}</p>
                    </div>
                )}

            </div>
            <div className="p-4">
                {/* Badge de texto que será usado no editor */}
                {post.headline && post.headline.text && (
                    <div className="mb-3 flex items-start gap-2 p-2 bg-slate-800 border border-slate-600 rounded-lg">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap mt-0.5">📝 Texto:</span>
                        <span className="text-sm font-semibold text-white leading-snug">{post.headline.text}</span>
                    </div>
                )}
                <p className="whitespace-pre-wrap text-slate-200 mb-4">{post.legenda}</p>
                <p className="text-slate-400 text-sm break-words">{Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags}</p>
                {isEditingPrompt ? (
                    <div className="mt-4 p-3 bg-slate-800 rounded-lg border border-blue-500/50 animate-fade-in">
                        <h5 className="text-sm font-semibold text-slate-400 mb-2">Editar Prompt Visual</h5>
                        <textarea
                            value={editedPrompt}
                            onChange={(e) => setEditedPrompt(e.target.value)}
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-white p-2 text-xs font-mono"
                            rows={4}
                        />
                        <div className="flex gap-2 mt-2">
                            <button
                                onClick={handleConfirmRegenerate}
                                disabled={isLoading || !editedPrompt.trim()}
                                className="flex-1 flex items-center justify-center gap-2 text-xs bg-[#3A7CA5] hover:bg-[#2f6184] text-white font-semibold py-1.5 px-3 rounded-md transition-all duration-300 disabled:opacity-70"
                            >
                                {isRegenerating && regenerationType === 'edit' ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconSparkles className="w-4 h-4" />}
                                Gerar
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                disabled={isLoading}
                                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold py-1.5 px-3 rounded-md transition-colors text-xs"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                ) : (
                    post.image_prompt && <PromptDisplay prompt={post.image_prompt} />
                )}
            </div>
            <div className="p-4 bg-slate-900/50 border-t border-slate-700 flex flex-col sm:flex-row gap-2">
                <button onClick={handleCopy} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm">
                    <IconCopy className="w-4 h-4" />
                    Copiar
                </button>
                {typeof navigator.share !== 'undefined' && (
                    <button onClick={handleShare} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm">
                        <IconShare className="w-4 h-4" />
                        Compartilhar
                    </button>
                )}

                <button
                    onClick={() => onEditInStudio(currentEditableImage || '', post.headline?.text || undefined)}
                    disabled={isRegenerating}
                    className="flex-1 bg-[#3A7CA5] hover:bg-[#2f6184] text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                    <IconPencil className="w-4 h-4" />
                    Estúdio
                </button>
                <button
                    onClick={handleDownload}
                    disabled={!currentEditableImage}
                    className="flex-1 bg-[#F37A1D] hover:bg-[#d96815] text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <IconDownload className="w-4 h-4" />
                    Baixar
                </button>
            </div>


        </div>
    );
};

export default InstagramPreview;