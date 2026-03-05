import React, { useState } from 'react';
import { Activity, X, User, Heart, Brain, Baby, Zap, Image as ImageIcon, Sparkles, ChevronDown, ChevronRight } from 'lucide-react';
import { AnamnesisData } from '../types';
import { FIELD_LABELS } from '../services/anamnesisUtils';

interface AnamnesisViewerProps {
    anamnesis: AnamnesisData;
    isOpen: boolean;
    onClose: () => void;
    onAnalyze?: () => void;
    isAnalyzing?: boolean;
}

interface SectionProps {
    title: string;
    icon: React.ReactNode;
    color: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

const Section: React.FC<SectionProps> = ({ title, icon, color, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors ${color}`}
            >
                <div className="flex items-center gap-3">
                    {icon}
                    <span className="font-bold text-white">{title}</span>
                </div>
                {isOpen ? (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                ) : (
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                )}
            </button>
            {isOpen && (
                <div className="p-6 pt-2 border-t border-slate-700/50 animate-fade-in">
                    {children}
                </div>
            )}
        </div>
    );
};

interface FieldProps {
    label: string;
    value: string | boolean | undefined | null;
    fullWidth?: boolean;
}

const Field: React.FC<FieldProps> = ({ label, value, fullWidth = false }) => {
    if (!value || (typeof value === 'string' && !value.trim())) return null;

    const displayValue = typeof value === 'boolean' ? (value ? 'Sim' : 'Não') : value;

    return (
        <div className={fullWidth ? 'col-span-2' : ''}>
            <span className="text-xs text-slate-500 block mb-1">{label}</span>
            {displayValue.length > 100 ? (
                <p className="text-white bg-slate-900/50 p-3 rounded-lg text-sm leading-relaxed">
                    {displayValue}
                </p>
            ) : (
                <span className="text-white text-sm">{displayValue}</span>
            )}
        </div>
    );
};

export const AnamnesisViewer: React.FC<AnamnesisViewerProps> = ({
    anamnesis,
    isOpen,
    onClose,
    onAnalyze,
    isAnalyzing = false
}) => {
    if (!isOpen) return null;

    const getLabel = (field: string): string => FIELD_LABELS[field] || field;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-slate-900 border border-slate-700 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-teal-900/30 to-cyan-900/30 rounded-t-2xl">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Activity className="w-6 h-6 text-teal-500" />
                                Anamnese: {anamnesis.personal.name || 'Paciente'}
                            </h3>
                            <p className="text-slate-400 text-sm mt-1">
                                Enviado em {new Date(anamnesis.submittedAt).toLocaleDateString('pt-BR', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {onAnalyze && (
                                <button
                                    onClick={onAnalyze}
                                    disabled={isAnalyzing}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-teal-500/20"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Analisando...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4" />
                                            Analisar com IA
                                        </>
                                    )}
                                </button>
                            )}
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6 space-y-4 custom-scrollbar flex-1">
                    {/* Dados Pessoais */}
                    <Section
                        title="Dados Pessoais"
                        icon={<User className="w-5 h-5 text-cyan-400" />}
                        color="border-l-4 border-l-cyan-500"
                        defaultOpen={true}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label={getLabel('name')} value={anamnesis.personal.name} />
                            <Field label={getLabel('birthDate')} value={anamnesis.personal.birthDate} />
                            <Field label={getLabel('civilState')} value={anamnesis.personal.civilState} />
                            <Field label={getLabel('profession')} value={anamnesis.personal.profession} />
                            <Field label={getLabel('phone')} value={anamnesis.personal.phone} />
                            <Field label={getLabel('email')} value={anamnesis.personal.email} />
                            <Field label={getLabel('complaint')} value={anamnesis.personal.complaint} fullWidth />
                        </div>
                    </Section>

                    {/* Fase 1 - Vida Pessoal */}
                    <Section
                        title="Fase 1 - Vida Pessoal"
                        icon={<Heart className="w-5 h-5 text-rose-400" />}
                        color="border-l-4 border-l-rose-500"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label="Relacionamento com Parceiro(a)" value={anamnesis.phase1.partnerRelationship} fullWidth />
                            <Field label="Filhos" value={anamnesis.phase1.children} />
                            <Field label="Ambiente em Casa" value={anamnesis.phase1.homeEnvironment} />
                            <Field label="Uso de Álcool/Drogas" value={anamnesis.phase1.healthAndHabits?.alcohol} />
                            <Field label="Nível de Stress" value={anamnesis.phase1.healthAndHabits?.stressLevel} />
                            <Field label="Se considera feliz" value={anamnesis.phase1.happiness} fullWidth />
                            <Field label="O que gostaria de mudar" value={anamnesis.phase1.desiredChanges} fullWidth />
                            <Field label="Definição de vida" value={anamnesis.phase1.lifeDefinition} fullWidth />
                        </div>
                    </Section>

                    {/* Fase 2 - Mental */}
                    <Section
                        title="Fase 2 - Mental"
                        icon={<Brain className="w-5 h-5 text-teal-400" />}
                        color="border-l-4 border-l-teal-500"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label="Pensamentos sobre Si" value={anamnesis.phase2.selfThoughts} />
                            <Field label="Pensamentos sobre Aparência" value={anamnesis.phase2.appearanceThoughts} />
                            <Field label="Pensamentos sobre o Futuro" value={anamnesis.phase2.futureThoughts} />
                            <Field label="Visão sobre Si" value={anamnesis.phase2.selfVision} fullWidth />
                        </div>
                    </Section>

                    {/* Fase 3 - Infância */}
                    <Section
                        title="Fase 3 - Infância"
                        icon={<Baby className="w-5 h-5 text-amber-400" />}
                        color="border-l-4 border-l-amber-500"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label="Relação com o Pai" value={anamnesis.phase3.fatherDistancing} />
                            <Field label="Relação com a Mãe" value={anamnesis.phase3.motherDistancing} />
                            <Field label="Pais eram agressivos" value={anamnesis.phase3.parentsAggression} />
                            <Field label="Relacionamento dos Pais" value={anamnesis.phase3.parentsRelationshipQuality} />
                            <Field label="Fato Marcante" value={anamnesis.phase3.strikingEvent} fullWidth />
                            <Field label="O que era ser um bom filho" value={anamnesis.phase3.goodChildConcept} fullWidth />
                        </div>
                    </Section>

                    {/* Fase 4 - Emocional */}
                    <Section
                        title="Fase 4 - Emocional"
                        icon={<Zap className="w-5 h-5 text-teal-400" />}
                        color="border-l-4 border-l-teal-500"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label="Medos Atuais" value={anamnesis.phase4.currentFears} fullWidth />
                            <Field label="Papel na Vida" value={anamnesis.phase4.lifeRole} />
                            <Field label="Atitude" value={anamnesis.phase4.audacity} />

                            {/* Mapa Emocional */}
                            {anamnesis.phase4.emotionalMap && Object.keys(anamnesis.phase4.emotionalMap).length > 0 && (
                                <div className="col-span-2 mt-4">
                                    <span className="text-xs text-slate-500 block mb-3">Mapa de Emoções</span>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {Object.entries(anamnesis.phase4.emotionalMap).map(([emotion, intensity]) => {
                                            const intensityStr = String(intensity);
                                            const colors: Record<string, string> = {
                                                muita: 'bg-red-500/20 border-red-500/50 text-red-300',
                                                média: 'bg-amber-500/20 border-amber-500/50 text-amber-300',
                                                pouca: 'bg-teal-500/20 border-teal-500/50 text-teal-300',
                                                nenhuma: 'bg-slate-500/20 border-slate-500/50 text-slate-400',
                                            };
                                            return (
                                                <div
                                                    key={emotion}
                                                    className={`px-3 py-2 rounded-lg border text-sm font-medium ${colors[intensityStr] || colors.nenhuma}`}
                                                >
                                                    {emotion}: <span className="font-bold">{intensityStr}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Section>

                    {/* Fotos */}
                    {anamnesis.photos && anamnesis.photos.length > 0 ? (
                        <Section
                            title={`Fotos do Paciente (${anamnesis.photos.length})`}
                            icon={<ImageIcon className="w-5 h-5 text-cyan-400" />}
                            color="border-l-4 border-l-cyan-500"
                        >
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {anamnesis.photos.map((photo, idx) => {
                                    /* Debug log included to verify photo data presence */
                                    console.log(`Rendering photo ${idx}, length: ${photo?.length}`);
                                    return (
                                        <div
                                            key={idx}
                                            className="aspect-[3/4] bg-slate-800 rounded-lg overflow-hidden border border-slate-700 relative group"
                                        >
                                            <img
                                                src={photo}
                                                alt={`Foto ${idx + 1}`}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    console.error("Image load error", idx);
                                                    e.currentTarget.style.display = 'none';
                                                    e.currentTarget.parentElement?.classList.add('flex', 'items-center', 'justify-center', 'text-red-400', 'text-xs', 'p-2', 'text-center');
                                                    if (e.currentTarget.parentElement) {
                                                        e.currentTarget.parentElement.innerText = 'Erro ao carregar imagem';
                                                    }
                                                }}
                                            />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <a
                                                    href={photo}
                                                    download={`paciente-foto-${idx}.png`}
                                                    className="bg-white/20 hover:bg-white/30 backdrop-blur p-2 rounded-full text-white"
                                                    title="Baixar imagem"
                                                >
                                                    <ChevronDown className="w-6 h-6" />
                                                </a>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </Section>
                    ) : (
                        <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-lg text-center text-slate-400 text-sm">
                            Nenhuma foto anexada a esta anamnese.
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-950 rounded-b-2xl flex justify-between items-center">
                    <span className="text-xs text-slate-500">
                        {anamnesis.photos?.length || 0} fotos anexadas
                    </span>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold transition-colors"
                    >
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AnamnesisViewer;
