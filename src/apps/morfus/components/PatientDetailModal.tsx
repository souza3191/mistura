import React from 'react';
import { X, User, Phone, Mail, MapPin, Eye, Sparkles, Camera, FileText, MessageCircle, Calendar, Clock, Brain } from 'lucide-react';
import { PatientRecord } from '../types';

interface PatientDetailModalProps {
    patient: PatientRecord;
    isOpen: boolean;
    onClose: () => void;
    onViewAnamnesis: () => void;
    onAnalyzeWithAI: () => void;
    onContinueBodyAnalysis: () => void;
    onViewReport: () => void;
    onChatWithMestre?: () => void; // NEW: Chat com o Mestre TRG
    isAnalyzing?: boolean;
}

export const PatientDetailModal: React.FC<PatientDetailModalProps> = ({
    patient,
    isOpen,
    onClose,
    onViewAnamnesis,
    onAnalyzeWithAI,
    onContinueBodyAnalysis,
    onViewReport,
    onChatWithMestre,
    isAnalyzing = false
}) => {
    if (!isOpen) return null;

    const anamnesis = patient.anamnesis;
    const hasAnamnesis = !!anamnesis;
    const hasAnalysis = !!patient.data?.trgResult;
    const hasBodyAnalysis = !!patient.data?.bodyResult;

    // Format phone for WhatsApp (remove non-numeric characters)
    const formatPhoneForWhatsApp = (phone: string): string => {
        return phone.replace(/\D/g, '');
    };

    const openWhatsApp = (phone: string) => {
        const formattedPhone = formatPhoneForWhatsApp(phone);
        const message = encodeURIComponent(`Olá ${anamnesis?.personal.name || patient.name}!`);
        window.open(`https://wa.me/55${formattedPhone}?text=${message}`, '_blank');
    };

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-cyan-900/30 to-teal-900/30">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                            {(anamnesis?.photos?.[0] || patient.data.bodyImages?.[0]) ? (
                                <div className="w-16 h-16 rounded-full border-2 border-teal-500 shadow-lg overflow-hidden relative group">
                                    <img
                                        src={anamnesis?.photos?.[0] || patient.data.bodyImages?.[0]}
                                        alt={anamnesis?.personal.name || patient.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            // Fallback se a imagem falhar
                                            e.currentTarget.style.display = 'none';
                                            e.currentTarget.parentElement?.classList.remove('border-teal-500');
                                            e.currentTarget.parentElement?.classList.add('bg-gradient-to-br', 'from-cyan-500', 'to-teal-500', 'flex', 'items-center', 'justify-center');
                                            if (e.currentTarget.parentElement) {
                                                e.currentTarget.parentElement.innerText = (anamnesis?.personal.name || patient.name).charAt(0).toUpperCase();
                                            }
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                    {(anamnesis?.personal.name || patient.name).charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    {anamnesis?.personal.name || patient.name}
                                </h3>
                                <div className="flex items-center gap-2 mt-1">
                                    {patient.status === 'submitted' && (
                                        <span className="text-[10px] bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded-full border border-teal-500/30 uppercase font-bold">
                                            Novo
                                        </span>
                                    )}
                                    {hasAnamnesis && (
                                        <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/30 uppercase font-bold">
                                            Anamnese
                                        </span>
                                    )}
                                    {hasAnalysis && (
                                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 uppercase font-bold">
                                            Analisado
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>
                </div>

                {/* Contact Info */}
                <div className="p-6 border-b border-slate-800">
                    <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-4">Informações de Contato</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Phone with WhatsApp */}
                        {anamnesis?.personal.phone && (
                            <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700 hover:border-emerald-500/30 transition-colors group">
                                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500/30 transition-colors">
                                    <Phone className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div className="flex-1 cursor-pointer" onClick={() => openWhatsApp(anamnesis.personal.phone)}>
                                    <span className="text-xs text-slate-500 block">Telefone / WhatsApp</span>
                                    <span className="text-white font-medium group-hover:text-emerald-300 transition-colors underline decoration-emerald-500/30 underline-offset-4">
                                        {anamnesis.personal.phone}
                                    </span>
                                </div>
                                <button
                                    onClick={() => openWhatsApp(anamnesis.personal.phone)}
                                    className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors shadow-lg shadow-emerald-900/20"
                                    title="Abrir Conversa no WhatsApp"
                                >
                                    <MessageCircle className="w-5 h-5 text-white" />
                                </button>
                            </div>
                        )}

                        {/* Email */}
                        {anamnesis?.personal.email && (
                            <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700">
                                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                                    <Mail className="w-5 h-5 text-blue-400" />
                                </div>
                                <div className="flex-1">
                                    <span className="text-xs text-slate-500 block">Email</span>
                                    <span className="text-white font-medium truncate">{anamnesis.personal.email}</span>
                                </div>
                            </div>
                        )}

                        {/* Address */}
                        {anamnesis?.personal.address && (
                            <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700 md:col-span-2">
                                <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                                    <MapPin className="w-5 h-5 text-amber-400" />
                                </div>
                                <div className="flex-1">
                                    <span className="text-xs text-slate-500 block">Endereço</span>
                                    <span className="text-white font-medium">{anamnesis.personal.address}</span>
                                </div>
                            </div>
                        )}

                        {/* Profession & Birth Date */}
                        <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700">
                            <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center">
                                <User className="w-5 h-5 text-teal-400" />
                            </div>
                            <div>
                                <span className="text-xs text-slate-500 block">Profissão</span>
                                <span className="text-white font-medium">{anamnesis?.personal.profession || 'Não informado'}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700">
                            <div className="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-rose-400" />
                            </div>
                            <div>
                                <span className="text-xs text-slate-500 block">Nascimento</span>
                                <span className="text-white font-medium">{anamnesis?.personal.birthDate || 'Não informado'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Queixa Principal */}
                    {anamnesis?.personal.complaint && (
                        <div className="mt-4 p-4 bg-slate-800/30 rounded-xl border border-slate-700">
                            <span className="text-xs text-slate-500 font-bold uppercase block mb-2">Queixa Principal</span>
                            <p className="text-slate-300 text-sm leading-relaxed">{anamnesis.personal.complaint}</p>
                        </div>
                    )}

                    {/* Submission Date */}
                    {anamnesis?.submittedAt && (
                        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                            <Clock className="w-4 h-4" />
                            <span>Anamnese enviada em {new Date(anamnesis.submittedAt).toLocaleDateString('pt-BR', {
                                day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                            })}</span>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="p-6 bg-slate-950">
                    <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-4">Ações Disponíveis</h4>

                    <div className="grid grid-cols-2 gap-3">
                        {/* View Anamnesis */}
                        {hasAnamnesis && (
                            <button
                                onClick={onViewAnamnesis}
                                className="flex items-center gap-3 p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 rounded-xl transition-all text-left group"
                            >
                                <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center group-hover:bg-cyan-500/30 transition-colors">
                                    <Eye className="w-5 h-5 text-cyan-400" />
                                </div>
                                <div>
                                    <span className="text-white font-bold block">Ver Anamnese</span>
                                    <span className="text-slate-500 text-xs">Visualizar respostas</span>
                                </div>
                            </button>
                        )}

                        {/* Analyze with AI */}
                        {hasAnamnesis && !hasAnalysis && (
                            <button
                                onClick={onAnalyzeWithAI}
                                disabled={isAnalyzing}
                                className="flex items-center gap-3 p-4 bg-gradient-to-r from-teal-600/20 to-cyan-600/20 hover:from-teal-600/30 hover:to-cyan-600/30 border border-teal-500/30 hover:border-teal-500/50 rounded-xl transition-all text-left group disabled:opacity-50"
                            >
                                <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center group-hover:bg-teal-500/30 transition-colors">
                                    {isAnalyzing ? (
                                        <div className="w-5 h-5 border-2 border-teal-400/30 border-t-teal-400 rounded-full animate-spin" />
                                    ) : (
                                        <Sparkles className="w-5 h-5 text-teal-400" />
                                    )}
                                </div>
                                <div>
                                    <span className="text-white font-bold block">
                                        {isAnalyzing ? 'Analisando...' : 'Analisar com IA'}
                                    </span>
                                    <span className="text-slate-500 text-xs">Análise TRG automática</span>
                                </div>
                            </button>
                        )}

                        {/* Body Analysis */}
                        <button
                            onClick={onContinueBodyAnalysis}
                            className="flex items-center gap-3 p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-rose-500/50 rounded-xl transition-all text-left group"
                        >
                            <div className="w-10 h-10 rounded-lg bg-rose-500/20 flex items-center justify-center group-hover:bg-rose-500/30 transition-colors">
                                <Camera className="w-5 h-5 text-rose-400" />
                            </div>
                            <div>
                                <span className="text-white font-bold block">Leitura Corporal</span>
                                <span className="text-slate-500 text-xs">
                                    {hasBodyAnalysis ? 'Ver análise' : 'Iniciar análise'}
                                </span>
                            </div>
                        </button>

                        {/* View Report */}
                        {(hasAnalysis || hasBodyAnalysis) && (
                            <button
                                onClick={onViewReport}
                                className="flex items-center gap-3 p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-xl transition-all text-left group"
                            >
                                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500/30 transition-colors">
                                    <FileText className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div>
                                    <span className="text-white font-bold block">Ver Dossiê</span>
                                    <span className="text-slate-500 text-xs">Relatório completo</span>
                                </div>
                            </button>
                        )}

                        {/* NEW: Chat with Mestre TRG */}
                        {(hasAnamnesis || hasAnalysis) && onChatWithMestre && (
                            <button
                                onClick={onChatWithMestre}
                                className="flex items-center gap-3 p-4 bg-gradient-to-r from-teal-600/20 to-teal-600/20 hover:from-teal-600/30 hover:to-teal-600/30 border border-teal-500/30 hover:border-teal-500/50 rounded-xl transition-all text-left group col-span-2"
                            >
                                <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center group-hover:bg-teal-500/30 transition-colors">
                                    <Brain className="w-5 h-5 text-teal-400" />
                                </div>
                                <div>
                                    <span className="text-white font-bold block">Conversar com o Mestre TRG</span>
                                    <span className="text-slate-500 text-xs">Obtenha insights e tire dúvidas sobre este paciente</span>
                                </div>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDetailModal;
