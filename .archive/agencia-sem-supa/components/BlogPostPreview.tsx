import React, { useState, useRef } from 'react';
import type { BlogPostContent, TextBlock } from '../types';
import { IconCopy, IconDownload, IconArrowPath, IconImage, IconShare, IconPencil, IconSparkles, IconArrowUpTray, IconWand } from './Icon';
import PromptDisplay from './PromptDisplay';
import ImageEditor from './ImageEditor';

declare var JSZip: any;

interface BlogPostPreviewProps {
  post: BlogPostContent;
  bannerImageUrl: string;
  bannerImageError?: string | null;
  bodyImageUrls: string[];
  bodyImageErrors?: (string | null)[];
  onImageUpdate: (newImageUrl: string, index: number) => void; // Consolidated update function
  onReplaceImageWithUpload: (file: File, index: number) => void;
  isReplacingImage: { index: number | null; status: boolean };
  companyDescription: string;
  onContentChange: (updatedContent: BlogPostContent) => void;
}

const BlogPostPreview: React.FC<BlogPostPreviewProps> = ({ post, bannerImageUrl, bannerImageError, bodyImageUrls, bodyImageErrors, onImageUpdate, onReplaceImageWithUpload, isReplacingImage, companyDescription, onContentChange }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [replacingIndex, setReplacingIndex] = useState<number | null>(null);

    const [editorState, setEditorState] = useState<{ isOpen: boolean, imageUrl: string, index: number }>({ isOpen: false, imageUrl: '', index: -1 });

    const handleCopy = () => {
        let htmlToCopy = `<h1>${post.title || ''}</h1>\n`;
        if (bannerImageUrl) {
            htmlToCopy += `<img src="${bannerImageUrl}" alt="${post.title || ''}" style="width:100%;" />\n`;
        }
        let imageCounter = 0;
        (post.blocks || []).forEach(block => {
            if(block.type === 'text') {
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
    
    const generateHtmlContent = () => {
        let htmlContent = `<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="UTF-8">\n`;
        htmlContent += `<meta name="viewport" content="width=device-width, initial-scale=1.0">\n`;
        htmlContent += `<title>${post.title || ''}</title>\n</head>\n<body>\n`;
        htmlContent += `<h1>${post.title || ''}</h1>\n`;
        htmlContent += `<p><em>${post.meta_description || ''}</em></p>\n`;
        if (bannerImageUrl) {
            htmlContent += `<img src="./banner.jpg" alt="${post.title || ''}" style="width:100%;" />\n`;
        }
        let imageCounter = 0;
        (post.blocks || []).forEach(block => {
            if (block.type === 'text') {
                htmlContent += block.content;
            } else if (block.type === 'image') {
                const imageUrl = bodyImageUrls[imageCounter];
                if (imageUrl) {
                    htmlContent += `\n<img src="./imagem-${imageCounter + 1}.jpg" alt="Blog image" style="width:100%; margin-top: 1rem; margin-bottom: 1rem;" />\n`;
                }
                imageCounter++;
            }
        });
        htmlContent += `</body>\n</html>`;
        return htmlContent;
    };

    const handleDownloadPackage = async () => {
        const hasImages = bannerImageUrl || bodyImageUrls.some(url => !!url);
        if (!hasImages) {
            alert("Nenhuma imagem disponível para download.");
            return;
        }

        try {
            const zip = new JSZip();

            // Add HTML content
            const htmlContent = generateHtmlContent();
            zip.file("artigo.html", htmlContent);

            // Add images
            const imagePromises: Promise<void>[] = [];

            if (bannerImageUrl) {
                imagePromises.push(
                    fetch(bannerImageUrl)
                        .then(res => res.blob())
                        .then(blob => zip.file("banner.jpg", blob))
                );
            }

            bodyImageUrls.forEach((url, index) => {
                if (url) {
                    imagePromises.push(
                        fetch(url)
                            .then(res => res.blob())
                            .then(blob => zip.file(`imagem-${index + 1}.jpg`, blob))
                    );
                }
            });

            await Promise.all(imagePromises);
            
            // Generate a sanitized filename
            const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
            const companyName = sanitize((companyDescription || 'empresa').split(' ')[0]);
            const contentType = 'blog';
            const postTitle = sanitize(post.title || '');
            const zipFilename = `${companyName}-${contentType}-${postTitle}.zip`;

            // Generate zip and download
            zip.generateAsync({ type: "blob" }).then((content: any) => {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(content);
                link.download = zipFilename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            });
        } catch (error) {
            console.error("Error creating zip file for blog:", error);
            alert("Falha ao criar o pacote de download do blog.");
        }
    };
    
    const handleShare = async () => {
        const shareData = {
            title: post.title || '',
            text: post.meta_description || '',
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

    const openEditor = (imageUrl: string, index: number) => {
        setEditorState({ isOpen: true, imageUrl, index });
    };

    const handleEditorSave = (newImage: string) => {
        onImageUpdate(newImage, editorState.index);
        setEditorState({ isOpen: false, imageUrl: '', index: -1 });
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
    
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onContentChange({ ...post, title: e.target.value });
    };

    const handleBlockContentChange = (index: number, newHtml: string) => {
        const newBlocks = [...(post.blocks || [])];
        if (newBlocks[index] && newBlocks[index].type === 'text') {
            newBlocks[index] = { ...newBlocks[index], content: newHtml };
            onContentChange({ ...post, blocks: newBlocks });
        }
    };

    const isLoading = isReplacingImage.status;

    let imageCounter = 0;

  return (
    <>
        {editorState.isOpen && (
            <ImageEditor
                isOpen={editorState.isOpen}
                imageUrl={editorState.imageUrl}
                onClose={() => setEditorState({ isOpen: false, imageUrl: '', index: -1 })}
                onSave={handleEditorSave}
            />
        )}
        <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
            <div className="relative group">
                {bannerImageUrl ? (
                    <img src={bannerImageUrl} alt={post.title || ''} className="w-full aspect-video object-cover bg-slate-700" />
                ) : (
                     <div className="w-full aspect-video bg-slate-800 flex flex-col items-center justify-center text-center p-4">
                        <IconImage className="w-12 h-12 text-slate-500 mb-2" />
                        <p className="text-slate-400 font-semibold">Falha ao gerar a imagem do banner</p>
                        {bannerImageError && <p className="text-xs text-red-400 mt-1 max-w-xs">{bannerImageError}</p>}
                    </div>
                )}
                 <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                    <button
                        onClick={() => openEditor(bannerImageUrl, 0)}
                        disabled={isLoading || !bannerImageUrl}
                        className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait"
                    >
                        <IconWand className="w-4 h-4" />
                        <span>Editar com IA</span>
                    </button>
                    <button
                        onClick={() => handleUploadClick(0)}
                        disabled={isLoading}
                        className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait"
                    >
                        {isReplacingImage.status && isReplacingImage.index === 0 ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconArrowUpTray className="w-4 h-4" />}
                        {!(isReplacingImage.status && isReplacingImage.index === 0) && <span>Substituir</span>}
                    </button>
                </div>
            </div>
            
            <div className="p-6 pt-2">
                <input
                    type="text"
                    value={post.title || ''}
                    onChange={handleTitleChange}
                    aria-label="Editar título do artigo"
                    className="w-full bg-transparent text-2xl md:text-3xl font-bold text-white mb-6 p-2 -ml-2 rounded-md focus:outline-none focus:ring-1 focus:ring-teal-500/50"
                />
                <div className="prose prose-invert prose-p:text-slate-300 prose-h2:text-teal-300 prose-h3:text-teal-300 prose-strong:text-white prose-a:text-teal-400 hover:prose-a:text-teal-300 prose-ul:list-disc prose-ol:list-decimal prose-li:ml-4 prose-li:text-slate-300 max-w-none space-y-4">
                    {(post.blocks || []).map((block, index) => {
                        if (block.type === 'text') {
                            return (
                                <div 
                                    key={index} 
                                    contentEditable
                                    suppressContentEditableWarning={true}
                                    onBlur={(e) => handleBlockContentChange(index, e.currentTarget.innerHTML)}
                                    dangerouslySetInnerHTML={{ __html: block.content || '' }}
                                    className="focus:outline-none focus:ring-1 focus:ring-teal-500/50 rounded-md p-2 -m-2"
                                    aria-label={`Editar bloco de texto ${index + 1}`}
                                />
                            );
                        }
                        if (block.type === 'image') {
                            const currentBodyImageIndex = imageCounter;
                            const overallImageIndex = currentBodyImageIndex + 1; // 0 is banner
                            const imageUrl = bodyImageUrls[currentBodyImageIndex];
                            const imageError = bodyImageErrors ? bodyImageErrors[currentBodyImageIndex] : null;
                            imageCounter++;
                            
                            const isThisImageReplacing = isReplacingImage.status && isReplacingImage.index === overallImageIndex;
                            
                            return (
                                 <div key={index} className="my-6">
                                    <div className="relative group">
                                        {imageUrl ? (
                                            <img 
                                                src={imageUrl} 
                                                alt="Imagem gerada para o artigo do blog" 
                                                className="w-full rounded-lg aspect-video object-cover" 
                                            />
                                        ) : (
                                            <div className="w-full rounded-lg aspect-video bg-slate-800 flex flex-col items-center justify-center text-center p-4">
                                                <IconImage className="w-12 h-12 text-slate-500 mb-2" />
                                                <p className="text-slate-400 font-semibold">Falha ao gerar a imagem</p>
                                                {imageError && <p className="text-xs text-red-400 mt-1 max-w-xs">{imageError}</p>}
                                            </div>
                                        )}
                                        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <button
                                                onClick={() => openEditor(imageUrl, overallImageIndex)}
                                                disabled={isLoading || !imageUrl}
                                                className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait"
                                            >
                                                <IconWand className="w-4 h-4" />
                                                <span>Editar com IA</span>
                                            </button>
                                            <button
                                                onClick={() => handleUploadClick(overallImageIndex)}
                                                disabled={isLoading}
                                                className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait"
                                            >
                                                {isThisImageReplacing ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconArrowUpTray className="w-4 h-4" />}
                                                {!isThisImageReplacing && <span>Substituir</span>}
                                            </button>
                                        </div>
                                    </div>
                                    <PromptDisplay prompt={block.content} />
                                 </div>
                            );
                        }
                        return null;
                    })}
                </div>
            </div>
             <div className="p-4 bg-black/20 flex gap-2 sm:gap-4">
                <button onClick={handleCopy} className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm">
                    <IconCopy className="w-4 h-4" />
                    Copiar HTML
                </button>
                {typeof navigator.share !== 'undefined' && (
                     <button onClick={handleShare} className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm">
                        <IconShare className="w-4 h-4" />
                        Compartilhar
                    </button>
                )}
                <button 
                    onClick={handleDownloadPackage} 
                    disabled={!bannerImageUrl && bodyImageUrls.every(url => !url)}
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm disabled:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <IconDownload className="w-4 h-4" />
                    Baixar Pacote
                </button>
            </div>
        </div>
    </>
  );
};

export default BlogPostPreview;