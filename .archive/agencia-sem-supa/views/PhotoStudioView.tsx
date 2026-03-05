import React, { useState, useRef, FormEvent } from 'react';
import { IconSparkles, IconImage, IconXMark, IconDownload, IconArrowPath, IconCamera } from '../components/Icon';
import LoadingSpinner from '../components/LoadingSpinner';
import { generatePhotoStudioPrompt } from '../services/apiService';

interface PhotoStudioViewProps {
    onGeneratePhotos: (referenceImageFile: File, profession: string, clothing: string, prompt: string) => void;
    generatedPhotos: (string | null)[];
    isLoading: boolean;
    error: string | null;
}

const PhotoStudioView: React.FC<PhotoStudioViewProps> = ({
    onGeneratePhotos,
    generatedPhotos,
    isLoading,
    error,
}) => {
    const [referenceImageFile, setReferenceImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [profession, setProfession] = useState('');
    const [clothing, setClothing] = useState('');
    const [prompt, setPrompt] = useState('');
    const [isFilling, setIsFilling] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setReferenceImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setReferenceImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleAIFill = async () => {
        if (!profession) return;
        setIsFilling(true);
        try {
            const suggestions = await generatePhotoStudioPrompt(profession);
            setClothing(suggestions.clothing);
            setPrompt(suggestions.prompt);
        } catch (e) {
            console.error("Failed to get AI suggestions:", e);
            alert("Não foi possível obter sugestões da IA. Por favor, tente novamente.");
        } finally {
            setIsFilling(false);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (referenceImageFile) {
            onGeneratePhotos(referenceImageFile, profession, clothing, prompt);
        }
    };

    const renderResult = () => {
        if (isLoading) {
            return <LoadingSpinner message="Sua sessão de fotos com IA está em andamento..." progress={100} />;
        }
        if (error) {
            return <div className="text-center p-8 bg-red-900/20 text-red-300 rounded-lg border border-red-500 h-full flex items-center justify-center">{error}</div>;
        }
        if (generatedPhotos.length > 0) {
            return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
                    {generatedPhotos.map((photoUrl, index) => (
                        <div key={index} className="bg-slate-900/50 rounded-lg overflow-hidden border border-white/10 group">
                            {photoUrl ? (
                                <>
                                    <img src={photoUrl} alt={`Foto profissional gerada ${index + 1}`} className="w-full aspect-square object-cover" />
                                    <a 
                                        href={photoUrl}
                                        download={`foto_profissional_${profession.replace(/\s+/g, '_')}_${index + 1}.png`}
                                        className="block w-full text-center bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 transition-colors text-sm"
                                    >
                                        <IconDownload className="w-4 h-4 inline-block mr-2" />
                                        Baixar Foto
                                    </a>
                                </>
                            ) : (
                                <div className="w-full aspect-square flex flex-col items-center justify-center bg-slate-800 text-center p-2">
                                    <IconImage className="w-10 h-10 text-slate-500 mb-2"/>
                                    <p className="text-sm font-semibold text-slate-300">Falha na Geração</p>
                                    <p className="text-xs text-slate-400">A IA não gerou esta imagem, possivelmente devido a filtros de segurança.</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            );
        }
        return (
             <div className="text-center text-slate-400 p-10 border-2 border-dashed border-white/10 rounded-xl h-full flex flex-col justify-center items-center">
                <IconCamera className="w-16 h-16 text-slate-600 mb-4" />
                <p className="text-lg font-semibold">Suas fotos profissionais aparecerão aqui.</p>
                <p className="text-sm">Preencha as informações para começar a gerar.</p>
            </div>
        );
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <header className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text mb-2">Estúdio Fotográfico</h1>
                <p className="text-slate-400 text-lg">Crie fotos profissionais realistas para você ou sua equipe usando uma foto de referência.</p>
            </header>

            <main className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 space-y-6">
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">1. Foto de Referência</label>
                            {imagePreview ? (
                                <div className="relative">
                                    <img src={imagePreview} alt="Preview" className="w-full rounded-lg object-cover" />
                                    <button type="button" onClick={handleRemoveImage} className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 rounded-full p-1 text-white shadow-lg">
                                        <IconXMark className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-2 flex justify-center rounded-lg border border-dashed border-white/25 px-6 py-10 bg-black/20">
                                    <div className="text-center">
                                        <IconImage className="mx-auto h-12 w-12 text-gray-500" />
                                        <label htmlFor="photo-studio-upload" className="relative cursor-pointer mt-4 text-sm rounded-md font-semibold text-teal-400 hover:text-teal-300">
                                            <span>Carregue uma foto nítida do rosto</span>
                                            <input ref={fileInputRef} id="photo-studio-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} required />
                                        </label>
                                        <p className="text-xs leading-5 text-gray-400">PNG, JPG, WEBP</p>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        <div>
                            <label htmlFor="profession" className="block text-sm font-medium text-slate-300 mb-2">2. Profissão</label>
                            <input id="profession" name="profession" value={profession} onChange={(e) => setProfession(e.target.value)} placeholder="Ex: Engenheiro(a) de Software, CEO, Designer de Produto" className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm" required />
                        </div>
                        
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="clothing" className="block text-sm font-medium text-slate-300">3. Tipo de Roupa</label>
                                <button type="button" onClick={handleAIFill} disabled={!profession || isFilling} className="text-xs flex items-center gap-1 text-teal-400 hover:text-teal-300 disabled:opacity-50">
                                    {isFilling ? <IconArrowPath className="w-3 h-3 animate-spin"/> : <IconSparkles className="w-3 h-3"/>}
                                    Preencher com IA
                                </button>
                            </div>
                            <textarea id="clothing" name="clothing" value={clothing} onChange={(e) => setClothing(e.target.value)} placeholder="Ex: Terno azul marinho, camisa branca, sem gravata" rows={2} className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm" />
                        </div>

                         <div>
                            <label htmlFor="prompt" className="block text-sm font-medium text-slate-300 mb-2">4. Cenário / Ação (Prompt)</label>
                            <textarea id="prompt" name="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ex: Em um escritório moderno e iluminado, sorrindo para a câmera com um fundo desfocado de cidade." rows={4} className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm" />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || !referenceImageFile || !profession}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-teal-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                    >
                        <IconCamera className="w-5 h-5" />
                        {isLoading ? 'Gerando Fotos...' : 'Gerar 4 Fotos Profissionais'}
                    </button>
                </form>

                <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 animate-fade-in">
                    <h2 className="text-2xl font-bold text-teal-300 mb-6">Resultados</h2>
                    {renderResult()}
                </div>
            </main>
        </div>
    );
};

export default PhotoStudioView;