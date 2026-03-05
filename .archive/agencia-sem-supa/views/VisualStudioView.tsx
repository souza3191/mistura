import React, { useState, useRef } from 'react';
import { VisualAssetOptions, GeneratedContent, ContentType } from '../types';
import { IconSparkles, IconImage, IconXMark, IconDownload } from '../components/Icon';
import LoadingSpinner from '../components/LoadingSpinner';
import PromptDisplay from '../components/PromptDisplay';

interface VisualStudioViewProps {
    companyDescription: string;
    onGenerate: (imageFile: File | null, options: VisualAssetOptions) => void;
    isLoading: boolean;
    generatedContent: GeneratedContent;
    error: string | null;
}

const VisualStudioView: React.FC<VisualStudioViewProps> = ({
    companyDescription,
    onGenerate,
    isLoading,
    generatedContent,
    error,
}) => {
    const [materialType, setMaterialType] = useState('Cartaz / Poster');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [briefing, setBriefing] = useState('');
    const [texts, setTexts] = useState({ title: '', cta: '', contact: '' });
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isProfileSet = !!companyDescription.trim();

    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTexts({ ...texts, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(imageFile, { materialType, briefing, texts });
    };

    const renderResult = () => {
        if (isLoading) {
            return <LoadingSpinner message="Seu designer de IA está criando a arte..." progress={100} />;
        }
        if (error) {
            return <div className="text-center p-8 bg-red-900/20 text-red-300 rounded-lg border border-red-500 h-full flex items-center justify-center">{error}</div>;
        }
        if (generatedContent && generatedContent.type === ContentType.VisualAsset) {
            return (
                 <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-white/10">
                    <img src={generatedContent.imageUrl} alt="Material de marketing gerado" className="w-full object-contain bg-slate-700"/>
                    <div className="p-4">
                        <PromptDisplay prompt={generatedContent.prompt} />
                    </div>
                     <div className="p-4 bg-black/20 flex gap-2 sm:gap-4">
                        <a 
                            href={generatedContent.imageUrl} 
                            download={`material-${(texts.title || 'arte').toLowerCase().replace(/\s+/g, '-')}.png`} 
                            className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 text-sm"
                        >
                            <IconDownload className="w-4 h-4" />
                            Baixar Arte
                        </a>
                    </div>
                 </div>
            );
        }
        return (
             <div className="text-center text-slate-400 p-10 border-2 border-dashed border-white/10 rounded-xl h-full flex flex-col justify-center items-center">
                <IconSparkles className="w-16 h-16 text-slate-600 mb-4" />
                <p className="text-lg font-semibold">Sua arte aparecerá aqui.</p>
                <p className="text-sm">Preencha as informações para começar.</p>
            </div>
        );
    };
    
    const briefingPlaceholder = `Ex: "Um cartaz para o lançamento do nosso novo café 'Astro Blend'. Quero um visual cósmico e sonhador, com a foto do pacote de café flutuando entre estrelas. Use uma paleta de roxos e azuis escuros. O título 'Astro Blend' deve ser grande e com uma fonte elegante. O CTA 'Disponível Agora' deve chamar a atenção."`;

    return (
        <div className="max-w-7xl mx-auto space-y-8">
             <header className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text mb-2">Estúdio Visual</h1>
                <p className="text-slate-400 text-lg">Crie materiais de marketing profissionais usando suas próprias imagens de produto.</p>
            </header>

            <main className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 space-y-6">
                        {!isProfileSet && (
                            <div className="p-3 text-sm bg-yellow-900/30 text-yellow-300 border border-yellow-700 rounded-lg">
                                Por favor, selecione uma empresa e defina sua descrição na aba "Geração de Conteúdo" para melhores resultados.
                            </div>
                        )}
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Tipo de Material</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['Cartaz / Poster', 'Banner para Site', 'Flyer / Panfleto'].map(type => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setMaterialType(type)}
                                        className={`p-2 rounded-lg text-center transition-all text-xs font-semibold ${
                                            materialType === type
                                            ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md' 
                                            : 'bg-black/20 hover:bg-black/40 text-slate-300'
                                        }`}
                                    >{type}</button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">1. Imagem de Referência (Opcional)</label>
                            {imagePreview ? (
                                <div className="relative">
                                    <img src={imagePreview} alt="Preview" className="w-full rounded-lg object-cover" />
                                    <button type="button" onClick={handleRemoveImage} className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 rounded-full p-1 text-white shadow-lg">
                                        <IconXMark className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="mt-2 flex justify-center rounded-lg border border-dashed border-white/25 px-6 py-10 bg-black/20">
                                        <div className="text-center">
                                            <IconImage className="mx-auto h-12 w-12 text-gray-500" />
                                            <label htmlFor="visual-asset-upload" className="relative cursor-pointer mt-4 text-sm rounded-md font-semibold text-teal-400 hover:text-teal-300">
                                                <span>Carregue um arquivo</span>
                                                <input ref={fileInputRef} id="visual-asset-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                                            </label>
                                            <p className="text-xs leading-5 text-gray-400">PNG, JPG, WEBP</p>
                                        </div>
                                    </div>
                                    <p className="text-xs text-center text-slate-500 mt-2">Se nenhuma imagem for enviada, a IA criará uma do zero com base no seu briefing.</p>
                                </>
                            )}
                        </div>
                        
                        <div>
                            <label htmlFor="briefing-desc" className="block text-sm font-medium text-slate-300 mb-2">Briefing Criativo: O que você quer criar?</label>
                            <textarea id="briefing-desc" name="briefing" value={briefing} placeholder={briefingPlaceholder} onChange={(e) => setBriefing(e.target.value)} rows={5} className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm" />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Textos Essenciais (Obrigatório)</label>
                             <div className="space-y-3">
                                <input name="title" value={texts.title} onChange={handleTextChange} placeholder="Título Principal" className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm" required />
                                <input name="cta" value={texts.cta} onChange={handleTextChange} placeholder="Chamada para Ação (Ex: Compre Agora)" className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm" />
                                <input name="contact" value={texts.contact} onChange={handleTextChange} placeholder="Contato (site, @social, telefone)" className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm" />
                            </div>
                        </div>

                    </div>

                     <button
                        type="submit"
                        disabled={isLoading || !briefing.trim() || !texts.title.trim()}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-teal-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                    >
                        <IconSparkles className="w-5 h-5" />
                        {isLoading ? 'Gerando Arte...' : 'Gerar Material Visual'}
                    </button>
                </form>

                <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 animate-fade-in">
                    <h2 className="text-2xl font-bold text-teal-300 mb-6">Prévia da Arte</h2>
                    {renderResult()}
                </div>
            </main>
        </div>
    );
};

export default VisualStudioView;