import React, { useState, useRef, useEffect } from 'react';
import type { CarouselContent, TextBlock } from '../types';
import { IconDownload, IconChevronDown, IconWand, IconArrowUpTray, IconCopy } from './Icon';
import ImageEditor from './ImageEditor';

declare var JSZip: any;

interface CarouselPreviewProps {
  post: CarouselContent;
  imageUrls: string[];
  imageErrors: (string | null)[];
  companyDescription: string;
  onContentChange: (updatedContent: CarouselContent) => void;
  onImageUpdate: (newImageUrl: string, index: number) => void; // Used by editor
  onReplaceImageWithUpload: (file: File, index: number) => void;
  isReplacingImage: { index: number | null; status: boolean };
}

const CarouselPreview: React.FC<CarouselPreviewProps> = ({ 
    post, imageUrls, imageErrors, companyDescription, onContentChange,
    onImageUpdate, onReplaceImageWithUpload, isReplacingImage
}) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setIsEditorOpen(false);
    }, [currentSlide]);

    const handleDownloadPackage = async () => {
        const zip = new JSZip();

        const promises = imageUrls.map((url, index) => {
            if (!url) return Promise.resolve();
            return fetch(url)
                .then(res => res.blob())
                .then(blob => {
                    zip.file(`slide-${index + 1}.png`, blob);
                })
                .catch(err => {
                    console.error(`Failed to fetch image for slide ${index + 1}:`, err);
                });
        });
        
        zip.file("legenda.txt", `${post.legenda_final}\n\n${post.hashtags.join(' ')}`);

        try {
            await Promise.all(promises);
            const content = await zip.generateAsync({ type: "blob" });
            const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
            const zipFilename = `${sanitize(companyDescription)}-carousel-${sanitize(post.slides[0]?.title || `post`)}.zip`;
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = zipFilename;
            link.click();
        } catch (error) {
            console.error("Failed to create ZIP package", error);
            alert("Falha ao criar o pacote de download.");
        }
    };

    const handleCopy = () => {
        const textToCopy = `${post.legenda_final}\n\n${post.hashtags.join(' ')}`;
        navigator.clipboard.writeText(textToCopy).then(() => alert('Legenda e hashtags copiadas!'));
    };
    
    const handleEditorSave = (newImage: string) => {
        onImageUpdate(newImage, currentSlide);
        setIsEditorOpen(false);
    }
    
    const handleUploadClick = () => fileInputRef.current?.click();
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { if(e.target.files?.[0]){ onReplaceImageWithUpload(e.target.files[0], currentSlide); } e.target.value = ''; };

    const isLoading = isReplacingImage.status;

    return (
        <>
            {isEditorOpen && (
                <ImageEditor
                    imageUrl={imageUrls[currentSlide]}
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    onSave={handleEditorSave}
                />
            )}
            <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="md:col-span-1">
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                         <div className="relative w-full aspect-square bg-slate-800 group">
                            {imageUrls[currentSlide] ? <img src={imageUrls[currentSlide]} alt={`Slide ${currentSlide + 1}`} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-400">{imageErrors[currentSlide]}</div>}
                            
                             <button onClick={() => setCurrentSlide(p => (p - 1 + post.slides.length) % post.slides.length)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full z-10"><IconChevronDown className="w-5 h-5 rotate-90" /></button>
                             <button onClick={() => setCurrentSlide(p => (p + 1) % post.slides.length)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full z-10"><IconChevronDown className="w-5 h-5 -rotate-90" /></button>
                             <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-2 py-1 rounded-full z-10">{currentSlide + 1} / {post.slides.length}</div>
                             <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                <button onClick={() => setIsEditorOpen(true)} disabled={isLoading || !imageUrls[currentSlide]} className="flex items-center gap-2 text-xs bg-black/60 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full disabled:opacity-50">
                                    <IconWand className="w-4 h-4" /> Editar com IA
                                </button>
                                <button onClick={handleUploadClick} disabled={isLoading} className="flex items-center gap-2 text-xs bg-black/60 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full">
                                    <IconArrowUpTray className="w-4 h-4" /> Substituir
                                </button>
                            </div>
                         </div>
                    </div>
                    
                    {/* Content Column */}
                    <div className="md:col-span-1 p-4 flex flex-col">
                        <h3 className="text-lg font-bold mb-1">Slide {currentSlide + 1}</h3>
                        <p className="text-sm text-slate-300 mb-2 min-h-[2rem]">
                            {post.slides[currentSlide]?.title || <span className="italic text-slate-500">Este slide não tem título.</span>}
                        </p>

                        <h3 className="text-lg font-bold mb-2 mt-4 border-t border-white/10 pt-4">Legenda Final & Hashtags</h3>
                        <div className="flex-grow">
                            <textarea 
                                value={`${post.legenda_final}\n\n${post.hashtags.join(' ')}`} 
                                onChange={(e) => { 
                                    const parts = e.target.value.split('\n\n');
                                    const legend = parts[0] || '';
                                    const hashtags = (parts[1] || '').split(' ').filter(h => h.length > 0);
                                    onContentChange({ ...post, legenda_final: legend, hashtags }); 
                                }} 
                                rows={8} 
                                className="w-full h-full bg-black/20 text-sm text-slate-200 p-2 rounded-md border border-transparent focus:border-teal-500 focus:ring-0"
                            />
                        </div>
                        <div className="mt-4 flex gap-2">
                            <button onClick={handleCopy} className="flex-1 bg-white/10 text-white font-semibold py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2">
                                <IconCopy className="w-4 h-4" />Copiar
                            </button>
                            <button onClick={handleDownloadPackage} className="flex-1 bg-teal-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 text-sm">
                                <IconDownload className="w-4 h-4" /> Baixar Pacote
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CarouselPreview;