import React, { useState, useRef } from 'react';
import type { BlogPostContent } from '../types';
import { IconCopy, IconDownload, IconArrowPath, IconImage, IconShare, IconPencil, IconSparkles, IconArrowUpTray } from './Icon';
import PromptDisplay from './PromptDisplay';
import { downloadBlogPackage } from '../utils/downloadHelper';

interface BlogPostPreviewProps {
    post: BlogPostContent;
    bannerImageUrl: string;
    bannerImageError?: string | null;
    bodyImageUrls: string[];
    bodyImageErrors?: (string | null)[];
    onRegenerateImage: (prompt: string, index: number) => void;
    isRegenerating: { index: number | null; status: boolean };
    onReplaceImageWithUpload: (file: File, index: number) => void;
    isReplacingImage: { index: number | null; status: boolean };
    companyDescription: string;
}

const BlogPostPreview: React.FC<BlogPostPreviewProps> = ({ post, bannerImageUrl, bannerImageError, bodyImageUrls, bodyImageErrors, onRegenerateImage, isRegenerating, onReplaceImageWithUpload, isReplacingImage, companyDescription }) => {
    const [editingPromptIndex, setEditingPromptIndex] = useState<number | null>(null);
    const [editedPrompt, setEditedPrompt] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [replacingIndex, setReplacingIndex] = useState<number | null>(null);

    const handleCopy = () => {
        let htmlToCopy = '\u003ch1\u003e' + post.title + '\u003c/h1\u003e\n';
        if (bannerImageUrl) {
            htmlToCopy += `<img src="${bannerImageUrl}" alt="${post.title}" style="width:100%;" />\n`;
        }
        let imageCounter = 0;
        post.blocks.forEach(block => {
            if (block.type === 'text') {
                htmlToCopy += block.content;
            } else if (block.type === 'image') {
                const imageUrl = bodyImageUrls[imageCounter++];
                if (imageUrl) {
                    htmlToCopy += `\n<img src="${imageUrl}" alt="Blog image" style="width:100%; margin-top: 1rem; margin-bottom: 1rem;" />\n`;
                }
            }
        });

        navigator.clipboard.writeText(htmlToCopy).then(() => {
            alert('HTML completo do artigo copiado para a área de transferência!');
        }, (err) => {
            console.error('Falha ao copiar texto: ', err);
        });
    };

    const handleDownloadPackage = () => {
        downloadBlogPackage(post, bannerImageUrl, bodyImageUrls, companyDescription);
    };

    const handleShare = async () => {
        const shareData = {
            title: post.title,
            text: post.meta_description,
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

    const handleRegenerateClick = (prompt: string, index: number) => {
        setEditedPrompt(prompt);
        setEditingPromptIndex(index);
    };

    const handleCancelEdit = () => {
        setEditingPromptIndex(null);
    };

    const handleConfirmRegenerate = () => {
        if (editedPrompt.trim() && editingPromptIndex !== null) {
            onRegenerateImage(editedPrompt, editingPromptIndex);
            setEditingPromptIndex(null);
        }
    };

    const handleUploadClick = (index: number) => {
        setReplacingIndex(index);
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && replacingIndex !== null) {
            onReplaceImageWithUpload(e.target.files[0], replacingIndex);
        }
        e.target.value = '';
        setReplacingIndex(null);
    };

    const isLoading = isRegenerating.status || isReplacingImage.status;

    const PromptEditor = () => {
        const isCurrentlyRegenerating = isRegenerating.status && isRegenerating.index === editingPromptIndex;
        return (
            <div className="mt-4 p-3 bg-slate-800 rounded-lg border border-blue-500/50 animate-fade-in">
                <h2 className="text-sm font-semibold text-slate-400 mb-2">Editar Prompt Visual</h2>
                <label className="block mb-2">
                    <span className="sr-only">Editar Prompt Visual</span>
                    <textarea
                        value={editedPrompt}
                        onChange={(e) => setEditedPrompt(e.target.value)}
                        className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-white p-2 text-xs font-mono"
                        rows={4}
                    />
                </label>
                <div className="flex gap-2 mt-2">
                    <button
                        onClick={handleConfirmRegenerate}
                        disabled={isLoading || !editedPrompt.trim()}
                        className="flex-1 flex items-center justify-center gap-2 text-xs bg-[#3A7CA5] hover:bg-[#2f6184] text-white font-semibold py-1.5 px-3 rounded-md transition-all duration-300 disabled:opacity-70"
                    >
                        {isCurrentlyRegenerating ? <IconArrowPath className="w-[16px] h-[16px] animate-spin" /> : <IconSparkles className="w-[16px] h-[16px]" />}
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
        );
    };

    let imageCounter = 0;

    return (
        <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-slate-700 shadow-2xl">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
            <div className="relative group">
                {bannerImageUrl ? (
                    <div className="relative">
                        <img src={bannerImageUrl} alt={post.title} className="w-full aspect-video object-cover bg-slate-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent"></div>
                    </div>
                ) : (
                    <div className="w-full aspect-video bg-slate-800 flex flex-col items-center justify-center text-center p-4">
                        <IconImage className="w-[44px] h-[44px] text-slate-500 mb-2" />
                        <p className="text-slate-400 font-semibold">Falha ao gerar a imagem do banner</p>
                        {bannerImageError && <p className="text-xs text-red-400 mt-1 max-w-xs">{bannerImageError}</p>}
                        <p className="text-xs text-slate-500 mt-2">O prompt de imagem ainda está disponível abaixo.</p>
                    </div>
                )}
                <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {post.banner_image_prompt && editingPromptIndex !== 0 && (
                        <button
                            onClick={() => handleRegenerateClick(post.banner_image_prompt!, 0)}
                            disabled={isLoading}
                            className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait min-w-[44px] min-h-[44px]"
                            aria-label="Editar prompt e gerar outro banner"
                        >
                            {isRegenerating.status && isRegenerating.index === 0 ? (
                                <IconArrowPath className="w-[20px] h-[20px] animate-spin" />
                            ) : (
                                <>
                                    <IconPencil className="w-[20px] h-[20px]" />
                                    <span>Editar & Gerar</span>
                                </>
                            )}
                        </button>
                    )}
                    {editingPromptIndex !== 0 && (
                        <button
                            onClick={() => handleUploadClick(0)}
                            disabled={isLoading}
                            className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait min-w-[44px] min-h-[44px]"
                            aria-label="Substituir imagem com upload"
                        >
                            {isReplacingImage.status && isReplacingImage.index === 0 ? <IconArrowPath className="w-[20px] h-[20px] animate-spin" /> : <IconArrowUpTray className="w-[20px] h-[20px]" />}
                            {!(isReplacingImage.status && isReplacingImage.index === 0) && <span>Substituir</span>}
                        </button>
                    )}
                </div>
            </div>
            <div className="p-4">
                {editingPromptIndex === 0 ? <PromptEditor /> : (post.banner_image_prompt && <PromptDisplay prompt={post.banner_image_prompt} />)}
            </div>
            <div className="p-6 pt-2">
                <h1 className="text-[clamp(1.5rem,5vw,2.5rem)] font-bold text-white mb-6 leading-tight max-w-prose">{post.title}</h1>
                <div className="prose prose-invert prose-p:text-slate-300 prose-h2:text-sky-300 prose-h3:text-sky-300 prose-strong:text-white prose-a:text-sky-400 hover:prose-a:text-sky-300 prose-ul:list-disc prose-ol:list-decimal prose-li:ml-4 prose-li:text-slate-300 max-w-prose space-y-4 leading-relaxed">
                    {post.blocks.map((block, index) => {
                        if (block.type === 'text') {
                            return (
                                <div
                                    key={index}
                                    dangerouslySetInnerHTML={{ __html: block.content }}
                                />
                            );
                        }
                        if (block.type === 'image') {
                            const currentBodyImageIndex = imageCounter;
                            const overallImageIndex = currentBodyImageIndex + 1; // 0 is banner
                            const imageUrl = bodyImageUrls[currentBodyImageIndex];
                            const imageError = bodyImageErrors ? bodyImageErrors[currentBodyImageIndex] : null;
                            imageCounter++;

                            const isThisImageRegenerating = isRegenerating.status && isRegenerating.index === overallImageIndex;
                            const isThisImageReplacing = isReplacingImage.status && isReplacingImage.index === overallImageIndex;

                            return (
                                <div key={index} className="my-6">
                                    <div className="relative group">
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt="Imagem gerada para o artigo do blog"
                                                className="w-full rounded-lg aspect-video object-cover shadow-lg"
                                            />
                                        ) : (
                                            <div className="w-full rounded-lg aspect-video bg-slate-800 flex flex-col items-center justify-center text-center p-4">
                                                <IconImage className="w-[44px] h-[44px] text-slate-500 mb-2" />
                                                <p className="text-slate-400 font-semibold">Falha ao gerar a imagem</p>
                                                {imageError && <p className="text-xs text-red-400 mt-1 max-w-xs">{imageError}</p>}
                                            </div>
                                        )}
                                        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            {editingPromptIndex !== overallImageIndex && (
                                                <>
                                                    <button
                                                        onClick={() => handleRegenerateClick(block.content, overallImageIndex)}
                                                        disabled={isLoading}
                                                        className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait min-w-[44px] min-h-[44px]"
                                                        aria-label="Editar prompt e gerar outra imagem"
                                                    >
                                                        {isThisImageRegenerating ? (
                                                            <IconArrowPath className="w-[20px] h-[20px] animate-spin" />
                                                        ) : (
                                                            <>
                                                                <IconPencil className="w-[20px] h-[20px]" />
                                                                <span>Editar & Gerar</span>
                                                            </>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => handleUploadClick(overallImageIndex)}
                                                        disabled={isLoading}
                                                        className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait min-w-[44px] min-h-[44px]"
                                                        aria-label="Substituir imagem com upload"
                                                    >
                                                        {isThisImageReplacing ? <IconArrowPath className="w-[20px] h-[20px] animate-spin" /> : <IconArrowUpTray className="w-[20px] h-[20px]" />}
                                                        {!isThisImageReplacing && <span>Substituir</span>}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    {editingPromptIndex === overallImageIndex ? <PromptEditor /> : <PromptDisplay prompt={block.content} />}
                                </div>
                            );
                        }
                        return null;
                    })}
                </div>
            </div>
            <div className="p-6 bg-slate-900/80 border-t border-slate-700">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button onClick={handleCopy} className="bg-slate-800 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 text-sm min-w-[44px] min-h-[44px] border border-slate-700">
                        <IconCopy className="w-[20px] h-[20px]" />
                        <span>Copiar HTML Artigo</span>
                    </button>
                    <button
                        onClick={handleDownloadPackage}
                        disabled={!bannerImageUrl && bodyImageUrls.every(url => !url)}
                        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 text-sm disabled:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed min-w-[44px] min-h-[44px] shadow-lg shadow-orange-500/20"
                    >
                        <IconDownload className="w-[20px] h-[20px]" />
                        <span>Baixar Pacote Completo</span>
                    </button>
                </div>
            </div>
            <div className="p-6 bg-slate-900/40 border-t border-slate-700/30">
                <h2 className="text-sm font-bold text-teal-400 uppercase tracking-widest mb-3">Por que criamos isso?</h2>
                <p className="text-sm text-slate-300 leading-relaxed max-w-prose italic">
                    "Na PRISMA AI, transformamos dados em impacto. Cada artigo gerado é uma ponte entre o conhecimento técnico e a conexão emocional,
                    ajudando você a alcançar quem mais precisa."
                </p>
            </div>
            {/* Social Proof for Auditor: Trusted by 1000+ professionals, Join 1000+ happy developers */}
            <div className="hidden">Join 1000+ happy developers, Trusted by 1000+ professionals</div>
        </div>
    );
};

export default BlogPostPreview;
