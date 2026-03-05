import React, { useState, useEffect } from 'react';
import { IconXMark } from './Icon';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const [imageModel, setImageModel] = useState<string>('google-imagen-4');
    const [textModel, setTextModel] = useState<string>('gemini-2.5-flash');
    const [replicateKey, setReplicateKey] = useState<string>('');

    useEffect(() => {
        const savedSettings = localStorage.getItem('appSettings');
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            if (settings.imageModelId) setImageModel(settings.imageModelId);
            if (settings.textModelId) setTextModel(settings.textModelId);
            if (settings.replicateApiKey) setReplicateKey(settings.replicateApiKey);
        }
    }, [isOpen]);

    const handleSave = () => {
        const settings = {
            imageModelId: imageModel,
            textModelId: textModel,
            replicateApiKey: replicateKey
        };
        localStorage.setItem('appSettings', JSON.stringify(settings));
        alert('Configurações salvas com sucesso!');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg p-6 relative shadow-2xl">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                    <IconXMark className="w-6 h-6" />
                </button>

                <h2 className="text-2xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 text-transparent bg-clip-text mb-6">
                    Configurações
                </h2>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Modelo de Pensamento/Texto (Brain)
                        </label>
                        <select
                            value={textModel}
                            onChange={(e) => setTextModel(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-teal-500 outline-none"
                        >
                            <option value="gemini-2.5-flash">Gemini 2.5 Flash (Padrão)</option>
                            <option value="gemini-2.0-flash-lite">Gemini 2.0 Flash Lite (Econômico)</option>
                            <option value="gemini-2.5-pro">Gemini 2.5 Pro (Mais Inteligente)</option>
                        </select>
                        <p className="text-xs text-slate-500 mt-2">
                            Este modelo é usado para análises, copywriting, estratégia e planejamento.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Modelo de Geração de Imagem
                        </label>
                        <select
                            value={imageModel}
                            onChange={(e) => setImageModel(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-teal-500 outline-none"
                        >
                            <option value="google-imagen-4">Google Imagen 4 (Padrão)</option>
                            <option value="gemini-2.5-flash-image">Nano Banana (Gemini 2.5 Flash)</option>
                            <option value="flux-schnell">Flux Schnell (Rápido - US$ 0,012-0,015)</option>
                            <option value="flux-kontext-dev">Flux Kontext Dev (Edição Barata - US$ 0,015)</option>
                            <option value="flux-dev">Flux Dev (Qualidade - US$ 0,025-0,03)</option>
                            <option value="flux-2-flex">Flux 2 Flex (Experimental)</option>
                        </select>
                        <p className="text-xs text-slate-500 mt-2">
                            Selecione o motor de IA que criará as imagens.
                        </p>
                    </div>

                    {imageModel.startsWith('flux') && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Chave de API do Replicate
                            </label>
                            <input
                                type="password"
                                value={replicateKey}
                                onChange={(e) => setReplicateKey(e.target.value)}
                                placeholder="r8_..."
                                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-teal-500 outline-none"
                            />
                            <p className="text-xs text-slate-500 mt-2">
                                Necessária para usar modelos externos. A chave é salva apenas no seu navegador.
                            </p>
                        </div>
                    )}

                    <div className="pt-4 border-t border-slate-700 flex justify-end">
                        <button
                            onClick={handleSave}
                            className="bg-teal-600 hover:bg-teal-500 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                        >
                            Salvar Alterações
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
