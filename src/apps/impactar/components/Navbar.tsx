import React from 'react';
import { View } from '../types';
import { IconHome, IconCollection, IconPalette, IconImpactPro, IconPortrait } from './Icon';

interface NavbarProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

const NavItem: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center gap-1 px-3 py-1 text-xs font-medium transition-colors rounded-md ${isActive
            ? 'text-brand-trgOrange bg-brand-trgOrange/10'
            : 'text-brand-sand/60 hover:text-brand-trgOrange hover:bg-slate-700/50'
            }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

const Navbar: React.FC<NavbarProps> = ({ activeView, setActiveView }) => {
    return (
        <header className="fixed top-0 left-0 right-0 bg-brand-bg/90 backdrop-blur-sm border-b border-white/5 z-50 h-20 flex items-center">
            <nav className="w-full max-w-7xl mx-auto px-4 sm:px-8 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-teal-500/20 to-orange-500/20 border border-teal-500/30">
                        <IconImpactPro className="w-5 h-5 text-teal-400" />
                    </div>
                    <div className="text-xl font-bold text-brand-sand tracking-wide">
                        PRISMA <span className="text-teal-400">AI</span>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-4">
                    <NavItem
                        label="Início"
                        icon={<IconHome className="w-5 h-5" />}
                        isActive={activeView === 'dashboard'}
                        onClick={() => setActiveView('dashboard')}
                    />
                    <NavItem
                        label="Minhas Criações"
                        icon={<IconCollection className="w-5 h-5" />}
                        isActive={activeView === 'media_gallery'}
                        onClick={() => setActiveView('media_gallery')}
                    />
                    <NavItem
                        label="Estúdio de Retratos"
                        icon={<IconPortrait className="w-5 h-5" />}
                        isActive={activeView === 'ensaio_fotografico_novo'}
                        onClick={() => setActiveView('ensaio_fotografico_novo')}
                    />
                    <NavItem
                        label="Minha Marca"
                        icon={<IconPalette className="w-5 h-5" />}
                        isActive={activeView === 'brand_kit'}
                        onClick={() => setActiveView('brand_kit')}
                    />
                </div>
            </nav>
        </header>
    );
};

export default Navbar;