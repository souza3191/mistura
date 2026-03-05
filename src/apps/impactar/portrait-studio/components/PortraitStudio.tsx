import React from 'react';
import { PortraitCreationProvider, PortraitCreationFlow } from './PortraitCreationFlow';

export const PortraitStudio: React.FC = () => {
    return (
        <div className="portrait-studio bg-gray-900 min-h-screen">
            <div className="container mx-auto px-4 py-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Estúdio de Retratos</h1>
                    <p className="text-gray-400">
                        Crie retratos profissionais com IA. Selecione um estilo, personalize sua cena e gere imagens de alta qualidade.
                    </p>
                </header>

                <PortraitCreationProvider>
                    <PortraitCreationFlow />
                </PortraitCreationProvider>
            </div>
        </div>
    );
};