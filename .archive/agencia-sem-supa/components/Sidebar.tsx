import React from 'react';
import { IconPencilSquare, IconWand, IconCalendarDays, IconSparkles, IconSwatch, IconArrowLeftOnRectangle, IconArchiveBox, IconCamera, IconCog } from './Icon';

export type View = 'content' | 'logo' | 'strategist' | 'visual_studio' | 'gallery' | 'photo_studio';

interface SidebarProps {
    activeView: View;
    setActiveView: (view: View) => void;
    onSignOut: () => void;
    onOpenSettings: () => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors duration-200 ${isActive
            ? 'bg-teal-600/30 text-teal-200'
            : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
            }`}
    >
        {icon}
        <span className="font-semibold">{label}</span>
    </button>
);

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, onSignOut, onOpenSettings }) => {
    return (
        <aside className="w-64 bg-slate-900/50 p-4 border-r border-white/10 flex-shrink-0 flex flex-col">
            <div className="flex items-center gap-2 mb-8 px-2">
                <IconSparkles className="w-7 h-7 text-teal-400" />
                <h1 className="text-xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text">
                    AgencIA
                </h1>
            </div>
            <nav className="flex flex-col gap-2 flex-grow">
                <NavItem
                    icon={<IconPencilSquare className="w-5 h-5" />}
                    label="Geração de Conteúdo"
                    isActive={activeView === 'content'}
                    onClick={() => setActiveView('content')}
                />
                <NavItem
                    icon={<IconArchiveBox className="w-5 h-5" />}
                    label="Galeria de Criações"
                    isActive={activeView === 'gallery'}
                    onClick={() => setActiveView('gallery')}
                />
                <NavItem
                    icon={<IconCamera className="w-5 h-5" />}
                    label="Estúdio Fotográfico"
                    isActive={activeView === 'photo_studio'}
                    onClick={() => setActiveView('photo_studio')}
                />
                <NavItem
                    icon={<IconSwatch className="w-5 h-5" />}
                    label="Estúdio Visual"
                    isActive={activeView === 'visual_studio'}
                    onClick={() => setActiveView('visual_studio')}
                />
                <NavItem
                    icon={<IconWand className="w-5 h-5" />}
                    label="Gerador de Logo"
                    isActive={activeView === 'logo'}
                    onClick={() => setActiveView('logo')}
                />
                <NavItem
                    icon={<IconCalendarDays className="w-5 h-5" />}
                    label="Estrategista"
                    isActive={activeView === 'strategist'}
                    onClick={() => setActiveView('strategist')}
                />
            </nav>
            <div className="mt-auto space-y-1">
                <button
                    onClick={onOpenSettings}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-slate-400 hover:bg-white/10 hover:text-slate-200 transition-colors duration-200"
                >
                    <IconCog className="w-5 h-5" />
                    <span className="font-semibold">Configurações</span>
                </button>
                <button
                    onClick={onSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-slate-400 hover:bg-white/10 hover:text-slate-200 transition-colors duration-200"
                >
                    <IconArrowLeftOnRectangle className="w-5 h-5" />
                    <span className="font-semibold">Sair</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;