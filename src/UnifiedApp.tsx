import React, { useState, useEffect } from 'react';
import {
    Brain, Sparkles, Users, TrendingUp, FileText, Image, Settings,
    Menu, X, Home, Activity, Calculator, Palette, FolderOpen,
    PenTool, Camera, BarChart3, Layers, Zap, ChevronLeft, HeartPulse, UserCheck, PlayCircle, ChevronRight, ArrowLeft, Lock
} from 'lucide-react';
import MorfusApp from './apps/morfus/MorfusApp';
import ImpactarApp from './apps/impactar/ImpactarApp';
import { ToastProvider, useToast } from './apps/morfus/components/ToastProvider';
import PatientAnamnesisView from './apps/morfus/views/PatientAnamnesisView';
import PatientManagement from './apps/morfus/components/PatientManagement';
import PatientDetailModal from './apps/morfus/components/PatientDetailModal';
import ChatMestreTRG from './apps/morfus/components/ChatMestreTRG';
import SendAnamnesisModal from './apps/morfus/components/SendAnamnesisModal';
import GlobalSettingsModal from './components/GlobalSettingsModal';
import { InstallPWA } from './components/InstallPWA';
import { PatientRecord } from './apps/morfus/types';
import './apps/morfus/index.css';
import nexusLogo from './assets/nexus-logo.png';

// Update types to match ImpactarApp's internal types
type View = 'dashboard' | 'creation_wizard' | 'brand_kit' | 'media_gallery' | 'ensaio_fotografico' | 'visual_studio' | 'canva_editor' | 'calculator' | 'usage_dashboard';

type UnifiedView =
    | 'dashboard'
    // Therapy Routes
    | 'therapy_anamnese'
    | 'therapy_body'
    | 'therapy_history'
    | 'patient_management'
    // Content Routes - Direct mapping
    | 'content_wizard'
    | 'content_portrait'
    | 'content_gallery'
    | 'content_brand'
    | 'content_calculator'
    | 'content_costs'
    // Public/Remote Routes
    | 'patient_anamnesis';

interface FeatureCard {
    id: string;
    title: string;
    description: string;
    icon: React.ReactNode;
    action: UnifiedView;
    category: 'therapy' | 'management' | 'content' | 'tools';
    isPrimary?: boolean;
}

const PrismaApp: React.FC = () => {
    const [activeView, setActiveView] = useState<UnifiedView>('dashboard');

    // Patient management states
    const [savedPatients, setSavedPatients] = useState<PatientRecord[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);
    const [showPatientDetail, setShowPatientDetail] = useState(false);
    const [showSendModal, setShowSendModal] = useState(false);
    const [showMestreChat, setShowMestreChat] = useState(false);
    const [showGlobalSettings, setShowGlobalSettings] = useState(false);

    // Load patients from localStorage
    useEffect(() => {
        const stored = localStorage.getItem('biotraits_patients');
        if (stored) {
            setSavedPatients(JSON.parse(stored));
        }
    }, [activeView]); // Reload when view changes

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('view') === 'patient_form') {
            setActiveView('patient_anamnesis');
        }
    }, []);

    const therapyFeatures: FeatureCard[] = [
        {
            id: 'anamnese',
            title: 'Anamnese TRG',
            description: 'Análise de histórico e padrões emocionais',
            icon: <Brain className="w-[32px] h-[32px]" />,
            action: 'therapy_anamnese', // Maps to default Morfus
            category: 'therapy'
        },
        {
            id: 'body_reading',
            title: 'Leitura Corporal',
            description: 'Análise bioenergética com IA',
            icon: <Activity className="w-[32px] h-[32px]" />,
            action: 'therapy_body', // Maps to default Morfus
            category: 'therapy'
        }
    ];

    const managementFeatures: FeatureCard[] = [
        {
            id: 'patients',
            title: 'Banco de Pacientes',
            description: 'Histórico de pacientes e sessões salvas',
            icon: <Users className="w-[32px] h-[32px]" />,
            action: 'patient_management',
            category: 'management'
        }
    ];

    const contentFeatures: FeatureCard[] = [
        {
            id: 'create_content',
            title: 'Criar Conteúdo',
            description: 'Posts, carrossel e artigos com IA',
            icon: <PenTool className="w-[32px] h-[32px]" />,
            action: 'content_wizard',
            category: 'content',
            isPrimary: true
        },
        {
            id: 'portrait',
            title: 'Retrato Profissional',
            description: 'Fotos de alta qualidade com IA',
            icon: <Camera className="w-[32px] h-[32px]" />,
            action: 'content_portrait',
            category: 'content'
        },
        {
            id: 'gallery',
            title: 'Minhas Criações',
            description: 'Galeria de conteúdo gerado',
            icon: <Image className="w-[32px] h-[32px]" />,
            action: 'content_gallery',
            category: 'content'
        },
        {
            id: 'brand',
            title: 'Minha Marca',
            description: 'Configurações de identidade visual',
            icon: <Palette className="w-[32px] h-[32px]" />,
            action: 'content_brand',
            category: 'content'
        }
    ];

    const toolsFeatures: FeatureCard[] = [
        {
            id: 'calculator',
            title: 'Precificar Sessão',
            description: 'Calculadora financeira para terapeutas',
            icon: <Calculator className="w-[32px] h-[32px]" />,
            action: 'content_calculator',
            category: 'tools'
        },
        {
            id: 'api_costs',
            title: 'Custos da IA',
            description: 'Monitor de consumo e tokens',
            icon: <BarChart3 className="w-[32px] h-[32px]" />,
            action: 'content_costs',
            category: 'tools'
        }
    ];

    const getCategoryStyles = (category: string) => {
        switch (category) {
            case 'therapy':
                return {
                    bg: 'bg-slate-800/40',
                    border: 'border-teal-500/30 hover:border-teal-400/60',
                    icon: 'text-teal-400 group-hover:text-teal-300',
                    glow: 'hover:shadow-teal-500/20',
                    title: 'text-teal-300'
                };
            case 'management':
                return {
                    bg: 'bg-slate-800/40',
                    border: 'border-cyan-500/30 hover:border-cyan-400/60',
                    icon: 'text-cyan-400 group-hover:text-cyan-300',
                    glow: 'hover:shadow-cyan-500/20',
                    title: 'text-cyan-300'
                };
            case 'content':
                return {
                    bg: 'bg-slate-800/40',
                    border: 'border-orange-500/30 hover:border-orange-400/60',
                    icon: 'text-orange-400 group-hover:text-orange-300',
                    glow: 'hover:shadow-orange-500/20',
                    title: 'text-orange-300'
                };
            case 'tools':
                return {
                    bg: 'bg-slate-800/60',
                    border: 'border-slate-600/50 hover:border-slate-500/80',
                    icon: 'text-slate-300 group-hover:text-slate-200',
                    glow: 'hover:shadow-slate-500/10',
                    title: 'text-slate-300'
                };
            default:
                return {
                    bg: 'bg-slate-800/50',
                    border: 'border-slate-700',
                    icon: 'text-slate-300',
                    glow: '',
                    title: 'text-slate-300'
                };
        }
    };

    const FeatureCardComponent: React.FC<{ feature: FeatureCard; index: number }> = ({ feature, index }) => {
        const styles = getCategoryStyles(feature.category);
        return (
            <button
                onClick={() => setActiveView(feature.action)}
                className={`
          group p-6 rounded-2xl border transition-all duration-300
          ${styles.bg} ${styles.border}
          hover:shadow-2xl ${styles.glow}
          hover:scale-[1.02] hover:-translate-y-1
          text-left w-full h-full flex flex-col justify-between
          animate-fade-in ${feature.isPrimary ? 'ring-2 ring-orange-500 ring-offset-4 ring-offset-slate-950 shadow-lg shadow-orange-500/20' : ''}
        `}
                style={{ animationDelay: `${index * 50}ms` }}
            >
                <div>
                    <div className={`mb-4 ${styles.icon} transition-colors`}>
                        {feature.icon}
                    </div>
                    <h3 className={`text-lg font-bold ${styles.title} mb-1`}>
                        {feature.title}
                    </h3>
                    <p className="text-sm text-slate-300">
                        {feature.description}
                    </p>
                </div>

                <div className={`mt-4 flex items-center gap-2 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-wider ${styles.title}`}>
                    <span>Acessar</span>
                    <ChevronRight className="w-[48px] h-[48px]" />
                </div>
            </button>
        );
    };

    const handleBack = () => {
        setActiveView('dashboard');
    };

    // Patient management handlers
    const handleDeletePatient = (id: string) => {
        const updated = savedPatients.filter(p => p.id !== id);
        setSavedPatients(updated);
        localStorage.setItem('biotraits_patients', JSON.stringify(updated));
    };

    const handleSelectPatient = (patient: PatientRecord) => {
        setSelectedPatient(patient);
        setShowPatientDetail(true);
    };

    const handleLoadPatient = (patient: PatientRecord, step?: number) => {
        // Navigate to Morfus with this patient loaded
        setShowPatientDetail(false);
        setActiveView('therapy_anamnese');
        // Store the patient ID to load in localStorage for Morfus to pick up
        localStorage.setItem('morfus_load_patient_id', patient.id);
        if (step) {
            localStorage.setItem('morfus_load_step', step.toString());
        }
    };

    // Special case: Patient Management is its own full-screen view
    if (activeView === 'patient_management') {
        return (
            <ToastProvider>
                <PatientManagement
                    patients={savedPatients}
                    onBack={handleBack}
                    onSelectPatient={handleSelectPatient}
                    onDeletePatient={handleDeletePatient}
                    onSendAnamnesis={() => setShowSendModal(true)}
                />

                <SendAnamnesisModal
                    isOpen={showSendModal}
                    onClose={() => setShowSendModal(false)}
                />

                {selectedPatient && (
                    <PatientDetailModal
                        patient={selectedPatient}
                        isOpen={showPatientDetail}
                        onClose={() => setShowPatientDetail(false)}
                        onViewAnamnesis={() => handleLoadPatient(selectedPatient, 1)}
                        onAnalyzeWithAI={() => handleLoadPatient(selectedPatient, 1)}
                        onContinueBodyAnalysis={() => handleLoadPatient(selectedPatient, 2)}
                        onViewReport={() => handleLoadPatient(selectedPatient, 3)}
                        onChatWithMestre={() => {
                            setShowPatientDetail(false);
                            setShowMestreChat(true);
                        }}
                    />
                )}

                {/* Chat com o Mestre TRG */}
                {selectedPatient && showMestreChat && (
                    <ChatMestreTRG
                        patient={selectedPatient}
                        onBack={() => setShowMestreChat(false)}
                    />
                )}
                <InstallPWA />
            </ToastProvider>
        );
    }

    const renderContent = () => {
        switch (activeView) {
            case 'therapy_anamnese':
                return <MorfusApp startWithHistory={false} />;
            case 'therapy_body':
                return <MorfusApp startWithHistory={false} bodyOnlyMode={true} />;
            case 'therapy_history':
                return <MorfusApp startWithHistory={true} />;

            case 'content_wizard':
                return <ImpactarApp initialView="creation_wizard" hideNavigation={true} />;
            case 'content_portrait':
                return <ImpactarApp initialView="ensaio_fotografico" hideNavigation={true} />;
            case 'content_gallery':
                return <ImpactarApp initialView="media_gallery" hideNavigation={true} />;
            case 'content_brand':
                return <ImpactarApp initialView="brand_kit" hideNavigation={true} />;
            case 'content_calculator':
                return <ImpactarApp initialView="calculator" hideNavigation={true} />;
            case 'content_costs':
                return <ImpactarApp initialView="usage_dashboard" hideNavigation={true} />;

            case 'patient_anamnesis':
                return <PatientAnamnesisView />;

            default:
                return null;
        }
    };

    if (activeView !== 'dashboard') {
        return (
            <ToastProvider>
                <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
                    <header className={`bg-slate-900/80 backdrop-blur-xl border-b sticky top-0 z-50 transition-colors ${activeView.startsWith('therapy') ? 'border-teal-500/20' :
                        activeView.startsWith('content') ? 'border-orange-500/20' : 'border-slate-700'
                        }`}>
                        <div className="max-w-7xl mx-auto px-[24px] h-[64px] flex items-center gap-4">
                            <button
                                onClick={handleBack}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 transition-all text-slate-300 hover:text-white group min-w-[44px] min-h-[44px]"
                            >
                                <ChevronLeft className="w-[20px] h-[20px] group-hover:-translate-x-1 transition-transform" />
                                <span className="font-medium">Dashboard</span>
                            </button>

                            <div className="flex-1 flex items-center justify-center gap-3">
                                <div className="w-[32px] h-[32px] rounded-lg overflow-hidden">
                                    <img src={nexusLogo} alt="PRISMA AI" className="w-full h-full object-contain" />
                                </div>
                                <span className="text-lg font-bold bg-gradient-to-r from-teal-400 to-orange-400 bg-clip-text text-transparent">
                                    PRISMA AI
                                </span>
                            </div>

                            <button
                                onClick={() => setShowGlobalSettings(true)}
                                className="p-3 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-teal-500/50 hover:bg-slate-800 transition-all text-slate-300 hover:text-teal-400 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                title="Configurações de IA"
                            >
                                <Settings className="w-[20px] h-[20px]" />
                            </button>
                        </div>
                    </header>

                    <div className="flex-1">
                        {renderContent()}
                    </div>
                </div>
                <InstallPWA />
                <GlobalSettingsModal isOpen={showGlobalSettings} onClose={() => setShowGlobalSettings(false)} />
            </ToastProvider>
        );
    }

    return (
        <ToastProvider>
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
                {/* Header */}
                <header className="bg-slate-900/50 backdrop-blur-xl border-b border-teal-500/20">
                    <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-[56px] h-[56px] rounded-xl overflow-hidden bg-slate-900/50 p-2 border border-teal-500/20">
                                <img src={nexusLogo} alt="PRISMA AI" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <div className="text-[clamp(1.5rem,5vw,1.875rem)] font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-orange-400 bg-clip-text text-transparent tracking-tight leading-[1.2]">
                                    PRISMA AI
                                </div>
                                <p className="text-sm text-slate-300 leading-normal">Plataforma Integrada de IA</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500/10 border border-teal-500/20">
                                <div className="w-[8px] h-[8px] rounded-full bg-teal-400 animate-pulse"></div>
                                <span className="text-sm font-medium text-teal-300">Online</span>
                            </div>
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-teal-500/5 border border-teal-500/10 text-[10px] text-teal-300 font-bold uppercase tracking-wider">
                                <Lock className="w-[12px] h-[12px]" /> SSL Secure
                            </div>
                            <button
                                onClick={() => setShowGlobalSettings(true)}
                                className="p-3 rounded-xl hover:bg-slate-800/50 transition-colors text-slate-300 hover:text-slate-200 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                title="Configurações de IA"
                            >
                                <Settings className="w-[20px] h-[20px]" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="max-w-7xl mx-auto px-6 py-10">


                    <div className="space-y-10 max-w-4xl mx-auto">

                        {/* Therapy Section */}
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 rounded-lg bg-teal-500/20">
                                    <HeartPulse className="w-[20px] h-[20px] text-teal-400" />
                                </div>
                                <h2 className="text-xl font-bold text-teal-300 leading-tight">Análise Terapêutica</h2>
                                <div className="flex-1 h-px bg-teal-500/20"></div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {therapyFeatures.map((feature, index) => (
                                    <FeatureCardComponent key={feature.id} feature={feature} index={index} />
                                ))}
                            </div>
                        </section>

                        {/* Management Section */}
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 rounded-lg bg-cyan-500/20">
                                    <UserCheck className="w-[20px] h-[20px] text-cyan-400" />
                                </div>
                                <h2 className="text-xl font-bold text-cyan-300 leading-tight">Gestão de Pacientes</h2>
                                <div className="flex-1 h-px bg-cyan-500/20"></div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {managementFeatures.map((feature, index) => (
                                    <FeatureCardComponent key={feature.id} feature={feature} index={index + 2} />
                                ))}
                            </div>
                        </section>

                        {/* Content Section */}
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 rounded-lg bg-orange-500/20">
                                    <Sparkles className="w-[20px] h-[20px] text-orange-400" />
                                </div>
                                <h2 className="text-xl font-bold text-orange-300 leading-tight">Marketing</h2>
                                <div className="flex-1 h-px bg-orange-500/20"></div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {contentFeatures.map((feature, index) => (
                                    <FeatureCardComponent key={feature.id} feature={feature} index={index + 4} />
                                ))}
                            </div>
                        </section>

                        {/* Tools Section */}
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 rounded-lg bg-slate-700/50">
                                    <Layers className="w-[20px] h-[20px] text-slate-300" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-300 leading-tight">Ferramentas & Recursos</h2>
                                <div className="flex-1 h-px bg-slate-600/30"></div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {toolsFeatures.map((feature, index) => (
                                    <FeatureCardComponent key={feature.id} feature={feature} index={index + 8} />
                                ))}
                            </div>
                        </section>

                    </div>
                </main>

                {/* Footer */}
                <footer className="mt-auto py-8 border-t border-slate-800/50">
                    <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-sm text-slate-500">
                        <div className="flex items-center gap-2">
                            <Zap className="w-[16px] h-[16px] text-teal-500" />
                            <span>Powered by PRISMA AI</span>
                        </div>
                        <span>Intelligence Platform v1.1</span>
                    </div>
                </footer>
            </div>

            {/* Global Settings Modal */}
            <GlobalSettingsModal
                isOpen={showGlobalSettings}
                onClose={() => setShowGlobalSettings(false)}
            />
            <InstallPWA />
        </ToastProvider>
    );
};

export default PrismaApp;
