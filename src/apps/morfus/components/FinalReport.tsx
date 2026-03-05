
import React, { useState } from 'react';
import { SessionData, TRAIT_NAMES, TraitScores, TRG_COLORS, TRAIT_COLORS } from '../types';
import { Printer, Layers, Activity, FileText, Brain, HeartPulse, Shield, Image as ImageIcon, MessageCircleQuestion, Anchor, Share2, Clock, Zap, AlertTriangle, Fingerprint, Save, Check, Link as LinkIcon, Users, Search, Repeat, HelpCircle } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface FinalReportProps {
    sessionData: SessionData;
    onSave?: (data: SessionData) => void;
}

const FinalReport: React.FC<FinalReportProps> = ({ sessionData, onSave }) => {
    const { trgResult, bodyResult, bodyImages, dossierSynthesis } = sessionData;
    const [saved, setSaved] = useState(false);

    const handlePrint = () => {
        window.print();
    };

    const handleSave = () => {
        if (onSave) {
            onSave(sessionData);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }
    };

    const chartData = bodyResult ? Object.keys(bodyResult.scores).map((key) => ({
        subject: TRAIT_NAMES[key as keyof TraitScores],
        A: bodyResult.scores[key as keyof TraitScores],
        fullMark: 100,
    })) : [];

    const calculateTotalCost = () => {
        let total = 0;
        if (trgResult?.usage) total += trgResult.usage.totalCostBRL;
        if (bodyResult?.usage) total += bodyResult.usage.totalCostBRL;
        return total;
    };

    const PageHeader = ({ title, subtitle, icon: Icon, color, sectionNum }: { title: string, subtitle: string, icon: any, color: string, sectionNum?: string }) => (
        <div className="bg-slate-100 -mx-12 -mt-12 mb-8 px-12 py-6 border-b-2 border-slate-200">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-5">
                    {sectionNum && (
                        <span className="text-5xl font-black text-slate-200 select-none">{sectionNum}</span>
                    )}
                    <div className="p-3 rounded-xl bg-white shadow-md border border-slate-200" style={{ boxShadow: `0 4px 12px ${color}20` }}>
                        <Icon className="w-8 h-8" style={{ color: color }} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{title}</h1>
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mt-1" style={{ color: `${color}99` }}>{subtitle}</p>
                    </div>
                </div>
                <div className="text-right hidden md:block">
                    <div className="w-10 h-10 relative opacity-80">
                        <svg viewBox="0 0 100 100" className="w-full h-full">
                            <circle cx="50" cy="50" r="45" fill="none" stroke={TRG_COLORS.navy} strokeWidth="2" opacity="0.1" />
                            <path d="M50 5 A45 45 0 0 1 95 50" fill="none" stroke={TRG_COLORS.red} strokeWidth="12" />
                            <path d="M95 50 A45 45 0 0 1 50 95" fill="none" stroke={TRG_COLORS.green} strokeWidth="12" />
                            <path d="M50 95 A45 45 0 0 1 5 50" fill="none" stroke={TRG_COLORS.blue} strokeWidth="12" />
                            <path d="M5 50 A45 45 0 0 1 50 5" fill="none" stroke={TRG_COLORS.maroon} strokeWidth="12" />
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );

    const ReportFooter = ({ pageNum }: { pageNum: number }) => (
        <div className="mt-auto pt-8 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400">
            <span>CONFIDENCIAL • USO EXCLUSIVO TERAPÊUTICO</span>
            <span>PRISMA AI • Página {pageNum}</span>
            <span>{sessionData.date || new Date().toLocaleDateString()}</span>
        </div>
    );

    // Componente de Anotações do Terapeuta (10 linhas)
    const TherapistNotes = ({ title = "Anotações do Terapeuta", color = "slate" }: { title?: string; color?: string }) => (
        <div className={`mt-6 border-2 border-dashed border-${color}-200 rounded-xl p-4 bg-${color}-50/30`}>
            <p className={`text-[9px] text-${color}-500 uppercase font-bold mb-2 flex items-center gap-1`}>
                ✏️ {title}
            </p>
            <div className="space-y-3">
                {[...Array(10)].map((_, i) => (
                    <div key={i} className={`h-5 border-b border-${color}-200/60`}></div>
                ))}
            </div>
        </div>
    );

    const hypothesisText = typeof trgResult?.clinical_hypothesis === 'string'
        ? trgResult?.clinical_hypothesis
        : trgResult?.clinical_hypothesis?.text;

    const hypothesisEvidence = typeof trgResult?.clinical_hypothesis === 'string'
        ? []
        : trgResult?.clinical_hypothesis?.evidence || [];

    let pageCounter = 0;
    const getPageNum = () => {
        pageCounter++;
        return pageCounter;
    };

    return (
        <div className="w-full max-w-5xl mx-auto animate-fade-in pb-20">

            {/* Estilos de Impressão A4 Otimizados - 1 Página por Folha Garantido */}
            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 0;
                    }
                    html, body {
                        width: 210mm;
                        height: 297mm;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: white;
                    }
                    .no-print {
                        display: none !important;
                    }
                    
                    /* Container mestre da página de impressão */
                    .print-page {
                        width: 210mm;
                        height: 296mm; /* Levemente menor que 297mm para evitar overflow acidental */
                        margin: 0 !important;
                        padding: 15mm 10mm !important; /* Margem interna: Top/Bottom 15mm, Lateral 10mm */
                        page-break-after: always !important;
                        break-after: page !important;
                        page-break-inside: avoid !important;
                        
                        /* Garante layout fixo */
                        display: flex !important;
                        flex-direction: column !important;
                        justify-content: space-between !important;
                        
                        /* Remove estilos de tela */
                        box-shadow: none !important;
                        border: none !important;
                        border-radius: 0 !important;
                        background: white !important;
                        
                        /* Previne transbordo */
                        overflow: hidden !important;
                        position: relative !important;
                    }
                    
                    /* Utilitários de ajuste de conteúdo */
                    .print-content-shrink {
                        flex: 1;
                        overflow: hidden;
                        display: flex;
                        flex-direction: column;
                    }
                    
                    /* Esconde a barra de cores na impressão para ganhar espaço vertical se necessário, 
                       ou ajusta para ficar absoluta */
                    .color-bar-top {
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        height: 6px !important;
                        z-index: 10;
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
            `}</style>

            <div className="flex justify-between items-end mb-8 no-print px-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Dossiê Completo</h2>
                    <p className="text-slate-400">Paciente: <span className="text-white font-bold">{sessionData.patientName}</span></p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleSave}
                        disabled={saved}
                        className={`px-6 py-3 font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all hover:scale-105 ${saved ? 'bg-green-600 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
                    >
                        {saved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
                        {saved ? 'Salvo!' : 'Salvar no Banco de Dados'}
                    </button>
                    <button
                        onClick={handlePrint}
                        className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all hover:scale-105"
                    >
                        <Printer className="w-5 h-5" /> Imprimir Dossiê (A4)
                    </button>
                </div>
            </div>

            <div id="printable-area">

                {/* --- PÁGINA 0: SÍNTESE INTEGRADA (Quando disponível) --- */}
                {dossierSynthesis && (
                    <div className="print-page bg-white text-black shadow-2xl mx-auto mb-8 relative flex flex-col">
                        <div className="color-bar-top h-2 w-full flex absolute top-0 left-0 right-0">
                            <div className="h-full flex-1 bg-gradient-to-r from-teal-500 to-emerald-500"></div>
                            <div className="h-full flex-1 bg-gradient-to-r from-emerald-500 to-lime-500"></div>
                        </div>

                        <div className="p-12 pt-16 flex-1 flex flex-col">
                            <PageHeader
                                title="Síntese Integrada"
                                subtitle="Correlação Anamnese + Análise Corporal"
                                icon={LinkIcon}
                                color="#14b8a6"
                                sectionNum="01"
                            />

                            <div className="space-y-6 flex-1">
                                {/* Headline Integrada */}
                                <div className="bg-gradient-to-r from-teal-50 to-emerald-50 p-6 rounded-2xl border-l-8 border-teal-500">
                                    <h3 className="text-xs font-bold text-teal-600 uppercase mb-3 tracking-wider flex items-center gap-2">
                                        <Zap className="w-4 h-4" /> Síntese em Uma Frase
                                    </h3>
                                    <p className="text-lg text-slate-800 leading-relaxed font-bold font-serif">
                                        "{dossierSynthesis.integrated_headline}"
                                    </p>
                                </div>

                                {/* Correlações Corpo-TRG */}
                                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                                    <h4 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center gap-2">
                                        <LinkIcon className="w-4 h-4 text-teal-500" /> Correlações Corpo ↔ Anamnese
                                    </h4>
                                    <div className="space-y-3">
                                        {dossierSynthesis.body_trg_correlations?.map((corr, idx) => (
                                            <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                                                <div className="grid grid-cols-3 gap-4">
                                                    <div>
                                                        <span className="text-[9px] font-bold text-teal-600 uppercase block mb-1">Marca Corporal</span>
                                                        <p className="text-xs text-slate-800 font-medium">{corr.body_marker}</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-bold text-teal-600 uppercase block mb-1">Conexão TRG</span>
                                                        <p className="text-xs text-slate-800">{corr.trg_connection}</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-bold text-amber-600 uppercase block mb-1">Insight Terapêutico</span>
                                                        <p className="text-xs text-slate-700 italic">"{corr.therapeutic_insight}"</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Padrões Confirmados e Divergências */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
                                        <h4 className="text-sm font-bold text-emerald-700 uppercase mb-3 flex items-center gap-2">
                                            <Check className="w-4 h-4" /> Padrões Confirmados
                                        </h4>
                                        <ul className="space-y-2">
                                            {dossierSynthesis.confirmed_patterns?.map((pattern, idx) => (
                                                <li key={idx} className="text-xs text-emerald-800 flex gap-2">
                                                    <span className="text-emerald-500 font-bold">✓</span> {pattern}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    {dossierSynthesis.divergent_observations && dossierSynthesis.divergent_observations.length > 0 && (
                                        <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                                            <h4 className="text-sm font-bold text-amber-700 uppercase mb-3 flex items-center gap-2">
                                                <AlertTriangle className="w-4 h-4" /> Pontos de Atenção
                                            </h4>
                                            <ul className="space-y-2">
                                                {dossierSynthesis.divergent_observations.map((obs, idx) => (
                                                    <li key={idx} className="text-xs text-amber-800 flex gap-2">
                                                        <span className="text-amber-500 font-bold">!</span> {obs}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                {/* Plano Terapêutico Integrado */}
                                <div className="bg-cyan-50 p-5 rounded-xl border border-cyan-200">
                                    <h4 className="text-sm font-bold text-cyan-700 uppercase mb-4 flex items-center gap-2">
                                        <Layers className="w-4 h-4" /> Plano Terapêutico Integrado
                                    </h4>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="bg-white p-3 rounded-lg border border-cyan-100">
                                            <span className="text-[9px] font-bold text-cyan-500 uppercase block mb-1">Fase 1 (Sessões 1-3)</span>
                                            <p className="text-xs text-slate-700">{dossierSynthesis.integrated_treatment_plan?.phase_1}</p>
                                        </div>
                                        <div className="bg-white p-3 rounded-lg border border-cyan-100">
                                            <span className="text-[9px] font-bold text-cyan-600 uppercase block mb-1">Fase 2 (Sessões 4-8)</span>
                                            <p className="text-xs text-slate-700">{dossierSynthesis.integrated_treatment_plan?.phase_2}</p>
                                        </div>
                                        <div className="bg-white p-3 rounded-lg border border-cyan-100">
                                            <span className="text-[9px] font-bold text-cyan-700 uppercase block mb-1">Fase 3 (Consolidação)</span>
                                            <p className="text-xs text-slate-700">{dossierSynthesis.integrated_treatment_plan?.phase_3}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Perguntas Poderosas Integradas */}
                                {dossierSynthesis.powerful_questions && dossierSynthesis.powerful_questions.length > 0 && (
                                    <div className="bg-teal-50 p-4 rounded-xl border border-teal-200">
                                        <h4 className="text-xs font-bold text-teal-700 uppercase mb-3 flex items-center gap-2">
                                            <MessageCircleQuestion className="w-4 h-4" /> Perguntas Poderosas (Síntese)
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {dossierSynthesis.powerful_questions.map((q, idx) => (
                                                <div key={idx} className="bg-white p-2 rounded border border-teal-100">
                                                    <span className="text-teal-400 font-bold text-xs mr-1">{idx + 1}.</span>
                                                    <span className="text-xs text-slate-700 italic">"{q}"</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Notas Finais */}
                                {dossierSynthesis.final_notes && (
                                    <div className="bg-slate-100 p-4 rounded-xl border border-slate-200">
                                        <p className="text-xs text-slate-600 italic">
                                            <strong className="text-slate-700">Considerações do Sistema:</strong> {dossierSynthesis.final_notes}
                                        </p>
                                    </div>
                                )}

                                {/* Área de Anotações do Terapeuta */}
                                <TherapistNotes title="Anotações sobre a Síntese" color="teal" />
                            </div>

                            <ReportFooter pageNum={getPageNum()} />
                        </div>
                    </div>
                )}

                {/* --- PÁGINA 1: CONTEXTO CLÍNICO (TRG) --- */}
                {trgResult && (
                    <div className="print-page bg-white text-black shadow-2xl mx-auto mb-8 relative flex flex-col">
                        <div className="color-bar-top h-2 w-full flex absolute top-0 left-0 right-0">
                            <div className="h-full flex-1" style={{ backgroundColor: TRG_COLORS.maroon }}></div>
                            <div className="h-full flex-1" style={{ backgroundColor: TRG_COLORS.red }}></div>
                            <div className="h-full flex-1" style={{ backgroundColor: TRG_COLORS.orange }}></div>
                            <div className="h-full flex-1" style={{ backgroundColor: TRG_COLORS.green }}></div>
                            <div className="h-full flex-1" style={{ backgroundColor: TRG_COLORS.blue }}></div>
                        </div>

                        <div className="p-12 pt-16 flex-1 flex flex-col">
                            <PageHeader
                                title="Contexto Clínico TRG"
                                subtitle="Anamnese & Linha do Tempo"
                                icon={Brain}
                                color={TRG_COLORS.navy}
                                sectionNum="02"
                            />

                            <div className="space-y-8 flex-1">
                                {/* Resumo Executivo (Novo) ou Hipótese Central (Legado) */}
                                {/* 1.1 RESUMO EXECUTIVO */}
                                {trgResult.executive_summary ? (
                                    <div className="bg-slate-100 p-6 rounded-2xl border-l-8 border-blue-600">
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                                <Activity className="w-4 h-4 text-blue-600" /> 1.1 Resumo Executivo
                                            </h3>
                                            {trgResult.executive_summary.risk_level && (
                                                <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full
                                                    ${trgResult.executive_summary.risk_level === 'alto' ? 'bg-red-500 text-white' :
                                                        trgResult.executive_summary.risk_level === 'médio' ? 'bg-amber-500 text-white' :
                                                            'bg-emerald-500 text-white'}
                                                `}>
                                                    Risco {trgResult.executive_summary.risk_level}
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-base text-slate-800 leading-relaxed font-bold font-serif mb-5 bg-white p-4 rounded-lg border border-slate-200">
                                            "{trgResult.executive_summary.headline}"
                                        </p>

                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <div className="bg-white p-4 rounded-lg border-2 border-rose-200">
                                                <span className="text-[10px] font-bold text-rose-500 uppercase block mb-2">💔 Ferida Central</span>
                                                <p className="text-sm text-slate-800 font-semibold">{trgResult.executive_summary.core_wound}</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg border-2 border-amber-200">
                                                <span className="text-[10px] font-bold text-amber-600 uppercase block mb-2">🛡️ Mecanismo de Defesa</span>
                                                <p className="text-sm text-slate-800 font-semibold">{trgResult.executive_summary.defense_mechanism}</p>
                                            </div>
                                        </div>

                                        <div className="bg-white p-4 rounded-lg border-2 border-teal-200">
                                            <span className="text-[10px] font-bold text-teal-600 uppercase block mb-2">🎯 Ponto de Entrada Terapêutico</span>
                                            <p className="text-sm text-slate-700">{trgResult.executive_summary.therapeutic_entry_point}</p>
                                        </div>
                                    </div>
                                ) : (
                                    /* Fallback para Hipótese Antiga */
                                    trgResult.clinical_hypothesis && (
                                        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-2xl border-l-8 border-blue-600 shadow-sm">
                                            <h3 className="text-xs font-bold text-blue-600 uppercase mb-3 tracking-wider flex items-center gap-2">
                                                <Activity className="w-4 h-4" /> Hipótese Central (Lógica da Emoção)
                                            </h3>
                                            <p className="text-sm text-slate-800 leading-relaxed text-justify font-bold font-serif mb-4">
                                                {hypothesisText}
                                            </p>
                                            {hypothesisEvidence.length > 0 && (
                                                <div className="bg-white/50 rounded-lg p-3 border border-blue-100">
                                                    <h4 className="text-[10px] font-bold text-blue-400 uppercase mb-2 flex items-center gap-2">
                                                        <Search className="w-3 h-3" /> Fatos Observados
                                                    </h4>
                                                    <ul className="space-y-1">
                                                        {hypothesisEvidence.map((ev, i) => (
                                                            <li key={i} className="text-[10px] text-slate-600 italic flex gap-2">
                                                                <span className="text-blue-400 font-bold">•</span> {ev}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    )
                                )}

                                {/* 1.2 ALERTAS CLÍNICOS */}
                                {trgResult.clinical_alerts && trgResult.clinical_alerts.length > 0 && (
                                    <div className="bg-red-50 border-2 border-red-200 rounded-xl p-5">
                                        <h4 className="text-sm font-bold text-red-600 uppercase mb-4 flex items-center gap-2">
                                            <AlertTriangle className="w-4 h-4" /> 1.2 Alertas Clínicos (Red Flags)
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            {trgResult.clinical_alerts.map((alert, idx) => (
                                                <div key={idx} className="bg-white p-4 rounded-lg border-l-4 border-red-400 shadow-sm">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="text-xs font-bold text-red-700 uppercase">{alert.category}</span>
                                                        {alert.type === 'danger' && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
                                                    </div>
                                                    <p className="text-xs text-slate-700 leading-relaxed">{alert.message}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* 1.3 RESUMO E DADOS CHAVE */}
                                <div className="grid grid-cols-3 gap-6">
                                    <div className="col-span-2 bg-slate-100 p-6 rounded-xl border-l-4 border-slate-400">
                                        <h3 className="text-sm font-bold text-slate-600 uppercase mb-4 tracking-wider flex items-center gap-2">
                                            <FileText className="w-4 h-4" /> 1.3 Resumo do Caso
                                        </h3>
                                        <p className="text-sm text-slate-700 leading-relaxed text-justify bg-white p-4 rounded-lg border border-slate-200">{trgResult.summary}</p>
                                    </div>
                                    <div className="space-y-4">
                                        {/* Congelamento */}
                                        <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-center">
                                            <h4 className="text-[10px] font-bold text-rose-400 uppercase mb-1 flex items-center justify-center gap-1">
                                                <Activity className="w-3 h-3" /> Congelamento
                                            </h4>
                                            {/* @ts-ignore */}
                                            <p className="text-xl font-black text-rose-600">{trgResult.emotional_freeze_age?.age || trgResult.emotional_freeze_age?.text || "?"}</p>
                                        </div>

                                        {/* Ganhos Secundários */}
                                        {trgResult.secondary_gains && trgResult.secondary_gains.length > 0 && (
                                            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                                                <h4 className="text-[10px] font-bold text-amber-600 uppercase mb-2 flex items-center gap-1">
                                                    <Anchor className="w-3 h-3" /> Ganhos Secundários
                                                </h4>
                                                <ul className="space-y-1">
                                                    {trgResult.secondary_gains.slice(0, 3).map((g, i) => (
                                                        <li key={i} className="text-[10px] text-amber-900 leading-tight">• {g}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Linha do Tempo */}
                                {trgResult.timeline && trgResult.timeline.length > 0 && (
                                    <div className="bg-teal-50/50 rounded-2xl p-6 border border-teal-100">
                                        <h4 className="text-xs font-bold text-teal-600 uppercase mb-4 flex items-center gap-2 border-b border-teal-200 pb-2">
                                            <Clock className="w-4 h-4" /> Linha do Tempo Traumática
                                        </h4>
                                        <div className="relative">
                                            <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-teal-200"></div>
                                            <div className="space-y-4">
                                                {trgResult.timeline.slice(0, 5).map((event, i) => (
                                                    <div key={i} className="flex gap-4 items-start relative pl-6">
                                                        <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 border-white bg-teal-400 shadow-sm z-10"></div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="text-[10px] font-black text-teal-700 bg-white px-2 py-0.5 rounded shadow-sm border border-teal-100">{event.age}</span>
                                                                <span className={`text-[8px] font-bold uppercase px-1.5 rounded text-white
                                                            ${event.emotional_impact === 'alto' ? 'bg-rose-500' : event.emotional_impact === 'médio' ? 'bg-amber-500' : 'bg-blue-500'}`}>
                                                                    Impacto {event.emotional_impact}
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-slate-700 font-medium">{event.event}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Temas Principais (Novo) ou Temas Extraídos (Legado) */}
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                                        <Layers className="w-4 h-4" /> Temas para Reprocessamento
                                    </h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        {trgResult.main_themes ? (
                                            trgResult.main_themes.slice(0, 4).map((theme, i) => (
                                                <div key={i} className="border border-slate-200 rounded-xl p-3 hover:bg-slate-50 transition-colors bg-white shadow-sm">
                                                    <div className="flex justify-between items-start mb-1">
                                                        <span className="text-xs font-bold text-slate-800">{theme.theme}</span>
                                                        <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase bg-slate-100 text-slate-600 border border-slate-200">
                                                            Prioridade {theme.priority}
                                                        </span>
                                                    </div>
                                                    <p className="text-[10px] text-slate-500 leading-relaxed mb-1">{theme.description}</p>
                                                    <span className="text-[9px] text-blue-500 font-medium">{theme.suggested_approach}</span>
                                                </div>
                                            ))
                                        ) : (
                                            trgResult.extracted_themes?.slice(0, 4).map((theme, i) => (
                                                <div key={i} className="border border-slate-200 rounded-xl p-3 hover:bg-slate-50 transition-colors bg-white shadow-sm">
                                                    <div className="flex justify-between items-start mb-1">
                                                        <span className="text-xs font-bold text-slate-800">{theme.theme}</span>
                                                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase
                                                    ${theme.intensity === 'alta' ? 'bg-rose-100 text-rose-600' :
                                                                theme.intensity === 'média' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                                            {theme.intensity}
                                                        </span>
                                                    </div>
                                                    <p className="text-[10px] text-slate-500 leading-relaxed mb-1">{theme.description}</p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Área de Anotações do Terapeuta */}
                            <TherapistNotes title="Anotações sobre Contexto Clínico" color="blue" />

                            <ReportFooter pageNum={getPageNum()} />
                        </div>
                    </div>
                )}

                {/* --- PÁGINA 2: DINÂMICA INCONSCIENTE (TRG) --- */}
                {trgResult && (
                    <div className="print-page bg-white text-black shadow-2xl mx-auto mb-8 relative flex flex-col">
                        <div className="p-12 pt-16 flex-1 flex flex-col">
                            <PageHeader
                                title="Mapeamento do Inconsciente"
                                subtitle="Marcas, Loopings e Defesas"
                                icon={Fingerprint}
                                color={TRG_COLORS.red}
                                sectionNum="03"
                            />

                            <div className="flex-1 space-y-8">

                                {/* SEÇÃO 1: MARCAS EMOCIONAIS (ROSA/MAGENTA) */}
                                {trgResult.emotional_marks && trgResult.emotional_marks.length > 0 && (
                                    <div className="bg-rose-50/50 p-6 rounded-2xl border border-rose-100">
                                        <h3 className="text-sm font-bold text-rose-600 uppercase mb-6 flex items-center gap-2 tracking-wider">
                                            <HeartPulse className="w-5 h-5" /> Marcas Emocionais (Pilha de Dor)
                                        </h3>
                                        <div className="space-y-4">
                                            {trgResult.emotional_marks.map((w, i) => (
                                                <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-rose-100/50">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="font-bold text-rose-900 text-sm flex items-center gap-2">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                                            {w.name}
                                                        </span>
                                                        <span className="text-xs font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full">{w.score}%</span>
                                                    </div>
                                                    <div className="h-2.5 w-full bg-rose-100 rounded-full mb-2 overflow-hidden">
                                                        <div className="h-full bg-gradient-to-r from-rose-400 to-rose-600" style={{ width: `${w.score}%` }}></div>
                                                    </div>
                                                    {w.evidence && (
                                                        <p className="text-[10px] text-slate-500 italic flex gap-1">
                                                            <span className="font-semibold text-rose-400">Sinais:</span> {w.evidence}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-6">
                                    {/* SEÇÃO 2: LOOPINGS & CRENÇAS (LARANJA/ÂMBAR) */}
                                    <div className="bg-orange-50/50 p-5 rounded-2xl border border-orange-100 flex flex-col h-full">
                                        <h3 className="text-sm font-bold text-orange-600 uppercase mb-4 flex items-center gap-2 tracking-wider">
                                            <Repeat className="w-4 h-4" /> Compulsão à Repetição (Looping)
                                        </h3>
                                        <div className="space-y-3 flex-1">
                                            {trgResult.unconscious_patterns?.filter(p => p.type.includes('Looping') || p.type.includes('Crença')).map((p, i) => (
                                                <div key={i} className="bg-white border-l-4 border-orange-400 p-3 rounded-r-lg shadow-sm">
                                                    <span className="text-xs font-bold text-orange-800 block mb-1">{p.name}</span>
                                                    <p className="text-[10px] text-slate-600 leading-tight">{p.description}</p>
                                                </div>
                                            ))}
                                            {!trgResult.unconscious_patterns?.length && <p className="text-xs text-orange-400 italic">Nenhum padrão identificado.</p>}
                                        </div>
                                    </div>

                                    {/* SEÇÃO 3: CÉREBRO REPTILIANO (ÍNDIGO/AZUL) */}
                                    <div className="bg-cyan-50/50 p-5 rounded-2xl border border-cyan-100 flex flex-col h-full">
                                        <h3 className="text-sm font-bold text-cyan-600 uppercase mb-4 flex items-center gap-2 tracking-wider">
                                            <Shield className="w-4 h-4" /> Reações Reptilianas
                                        </h3>
                                        <div className="space-y-3 flex-1">
                                            {trgResult.reptilian_reactions?.map((p, i) => (
                                                <div key={i} className="bg-white border-l-4 border-cyan-500 p-3 rounded-r-lg shadow-sm">
                                                    <span className="text-xs font-bold text-cyan-800 block mb-1">{p.type}</span>
                                                    <p className="text-[10px] text-slate-600 leading-tight">{p.trigger}</p>
                                                </div>
                                            ))}
                                            {!trgResult.reptilian_reactions?.length && <p className="text-xs text-cyan-400 italic">Nenhuma reação detectada.</p>}
                                        </div>
                                    </div>
                                </div>

                                {/* SEÇÃO 4: DINÂMICA SISTÊMICA (ROXO/VIOLETA) */}
                                {trgResult.systemic_dynamics && trgResult.systemic_dynamics.length > 0 && (
                                    <div className="bg-teal-50 p-6 rounded-2xl border-2 border-dashed border-teal-200 mt-4">
                                        <h3 className="text-xs font-bold text-teal-600 uppercase mb-3 flex items-center gap-2 tracking-wider">
                                            <Share2 className="w-4 h-4" /> Lealdades Invisíveis
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            {trgResult.systemic_dynamics.map((d, i) => (
                                                <div key={i} className="flex gap-3 items-start p-2 rounded-lg bg-white/60">
                                                    <span className="text-teal-500 mt-0.5">•</span>
                                                    <span className="text-xs text-teal-900 font-medium">{d}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Mapa de Emoções (NOVO) */}
                                {trgResult.emotion_map && (
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-4">
                                        <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2 tracking-wider">
                                            <Activity className="w-4 h-4" /> Mapa de Emoções
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {trgResult.emotion_map.dominant_high.map((emo, i) => (
                                                <span key={i} className="px-2 py-1 bg-rose-100 text-rose-700 text-[10px] font-bold rounded uppercase border border-rose-200">
                                                    {emo}
                                                </span>
                                            ))}
                                            {trgResult.emotion_map.blocked.map((emo, i) => (
                                                <span key={i} className="px-2 py-1 bg-slate-200 text-slate-600 text-[10px] font-bold rounded uppercase border border-slate-300 opacity-70">
                                                    Bloqueio: {emo}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>

                            {/* Padrões Intergeracionais (CORRIGIDO) */}
                            {trgResult.intergenerational_patterns && trgResult.intergenerational_patterns.length > 0 && (
                                <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 mt-4">
                                    <h3 className="text-xs font-bold text-amber-600 uppercase mb-3 flex items-center gap-2 tracking-wider">
                                        <Users className="w-4 h-4" /> Herança Intergeracional
                                    </h3>
                                    <div className="space-y-3">
                                        {trgResult.intergenerational_patterns.map((pattern, idx) => (
                                            <div key={idx} className="bg-white p-3 rounded-lg border border-amber-100">
                                                <div className="grid grid-cols-2 gap-4 mb-2">
                                                    <div>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Padrão dos Pais</span>
                                                        <p className="text-[10px] text-slate-700 leading-tight">{pattern.parent_pattern}</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Manifestação Atual</span>
                                                        <p className="text-[10px] text-slate-700 leading-tight">{pattern.current_manifestation}</p>
                                                    </div>
                                                </div>
                                                <div className="bg-amber-50 p-2 rounded border border-amber-100/50">
                                                    <span className="text-[9px] font-bold text-amber-700 uppercase block mb-0.5">Crença Subjacente</span>
                                                    <p className="text-[10px] text-amber-900 italic">"{pattern.underlying_belief}"</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Área de Anotações do Terapeuta */}
                                    <TherapistNotes title="Anotações - Padrões Intergeracionais" color="amber" />
                                </div>
                            )}

                            {/* Área de Anotações do Terapeuta */}
                            <TherapistNotes title="Anotações sobre Dinâmica Inconsciente" color="rose" />

                            <ReportFooter pageNum={getPageNum()} />
                        </div>
                    </div>
                )}

                {/* --- PÁGINA EXTRA: ANÁLISE DETALHADA POR FASES (CORRIGIDO & EXPANDIDO) --- */}
                {trgResult && trgResult.phase_analysis && (
                    <div className="print-page bg-white text-black shadow-2xl mx-auto mb-8 relative flex flex-col">
                        <div className="p-12 pt-16 flex-1 flex flex-col">
                            <PageHeader
                                title="Análise Forense por Fases"
                                subtitle="Detalhamento Cronológico & Temático"
                                icon={Search}
                                color={TRG_COLORS.navy}
                                sectionNum="04"
                            />

                            <div className="flex-1 space-y-6">
                                {/* Fase 1: Vida Pessoal */}
                                {trgResult.phase_analysis.vida_pessoal && (
                                    <div className="border-l-4 border-blue-500 pl-4 py-1">
                                        <h3 className="text-sm font-bold text-blue-800 uppercase mb-2">1. Vida Pessoal & Atual</h3>
                                        <p className="text-xs text-slate-700 mb-2 text-justify">{trgResult.phase_analysis.vida_pessoal.summary}</p>

                                        <div className="grid grid-cols-2 gap-4 mb-2">
                                            {/* Insights & Recursos */}
                                            <div className="bg-blue-50/50 p-2 rounded border border-blue-100">
                                                <span className="text-[9px] font-bold text-blue-700 uppercase block mb-1">Insights & Recursos</span>
                                                <ul className="space-y-1">
                                                    {trgResult.phase_analysis.vida_pessoal.resources?.map((res, i) => (
                                                        <li key={i} className="text-[9px] text-slate-600 leading-tight flex gap-1"><span className="text-blue-400">•</span> {res}</li>
                                                    ))}
                                                    {trgResult.phase_analysis.vida_pessoal.key_insights?.map((ins, i) => (
                                                        <li key={i} className="text-[9px] text-slate-600 leading-tight flex gap-1"><span className="text-blue-400">•</span> {ins}</li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* Red Flags */}
                                            <div className="bg-rose-50/50 p-2 rounded border border-rose-100">
                                                <span className="text-[9px] font-bold text-rose-700 uppercase block mb-1">Pontos de Atenção</span>
                                                <ul className="space-y-1">
                                                    {trgResult.phase_analysis.vida_pessoal.red_flags?.map((flag, i) => (
                                                        <li key={i} className="text-[9px] text-rose-600 leading-tight flex gap-1"><span className="text-rose-400">⚠</span> {flag}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        {/* Área de Anotações Fase 1 */}
                                        <div className="border border-dashed border-blue-200 rounded h-8 bg-blue-50/20 w-full relative">
                                            <span className="absolute top-0.5 left-1 text-[8px] text-blue-300 uppercase">Notas:</span>
                                        </div>
                                    </div>
                                )}

                                {/* Fase 2: Mental */}
                                {trgResult.phase_analysis.mental && (
                                    <div className="border-l-4 border-teal-500 pl-4 py-1 bg-teal-50/30 rounded-r-lg">
                                        <h3 className="text-sm font-bold text-teal-800 uppercase mb-2">2. Esfera Mental & Crenças</h3>
                                        <p className="text-xs text-slate-700 mb-2 text-justify">{trgResult.phase_analysis.mental.summary}</p>

                                        <div className="grid grid-cols-2 gap-4 mb-2">
                                            <div className="bg-teal-50/50 p-2 rounded border border-teal-100">
                                                <span className="text-[9px] font-bold text-teal-700 uppercase block mb-1">Padrões Cognitivos</span>
                                                <ul className="space-y-1">
                                                    {trgResult.phase_analysis.mental.cognitive_patterns?.map((pat, i) => (
                                                        <li key={i} className="text-[9px] text-slate-600 leading-tight flex gap-1"><span className="text-teal-400">•</span> {pat}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div className="bg-white p-2 rounded border border-teal-100">
                                                <span className="text-[9px] font-bold text-teal-700 uppercase block mb-1">Crenças Limitantes</span>
                                                <ul className="space-y-1">
                                                    {trgResult.phase_analysis.mental.limiting_beliefs?.map((belief, i) => (
                                                        <li key={i} className="text-[9px] text-slate-600 leading-tight flex gap-1"><span className="text-teal-400">🔒</span> {belief}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        {/* Área de Anotações Fase 2 */}
                                        <div className="border border-dashed border-teal-200 rounded h-8 bg-teal-50/20 w-full relative">
                                            <span className="absolute top-0.5 left-1 text-[8px] text-teal-300 uppercase">Notas:</span>
                                        </div>
                                    </div>
                                )}

                                {/* Fase 3: Infância */}
                                {trgResult.phase_analysis.infancia && (
                                    <div className="border-l-4 border-amber-500 pl-4 py-1">
                                        <h3 className="text-sm font-bold text-amber-800 uppercase mb-2">3. Infância & Formação</h3>
                                        <p className="text-xs text-slate-700 mb-2 text-justify">{trgResult.phase_analysis.infancia.summary}</p>

                                        <div className="grid grid-cols-2 gap-4 mb-2">
                                            <div className="bg-amber-50/50 p-2 rounded border border-amber-100">
                                                <span className="text-[9px] font-bold text-amber-700 uppercase block mb-1">Traumas Identificados</span>
                                                <ul className="space-y-1">
                                                    {trgResult.phase_analysis.infancia.traumas?.map((t, i) => (
                                                        <li key={i} className="text-[9px] text-slate-600 leading-tight flex gap-1"><span className="text-amber-400">•</span> {t}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div className="bg-white p-2 rounded border border-amber-100">
                                                <span className="text-[9px] font-bold text-amber-700 uppercase block mb-1">Crenças Familiares</span>
                                                <ul className="space-y-1">
                                                    {trgResult.phase_analysis.infancia.family_beliefs?.map((b, i) => (
                                                        <li key={i} className="text-[9px] text-slate-600 leading-tight flex gap-1"><span className="text-amber-400">👪</span> {b}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        {/* Área de Anotações Fase 3 */}
                                        <div className="border border-dashed border-amber-200 rounded h-8 bg-amber-50/20 w-full relative">
                                            <span className="absolute top-0.5 left-1 text-[8px] text-amber-300 uppercase">Notas:</span>
                                        </div>
                                    </div>
                                )}

                                {/* Fase 4: Emocional */}
                                {trgResult.phase_analysis.emocional && (
                                    <div className="border-l-4 border-rose-500 pl-4 py-1 bg-rose-50/30 rounded-r-lg">
                                        <h3 className="text-sm font-bold text-rose-800 uppercase mb-2">4. Esfera Emocional</h3>
                                        <p className="text-xs text-slate-700 mb-2 text-justify">{trgResult.phase_analysis.emocional.summary}</p>

                                        <div className="grid grid-cols-2 gap-4 mb-2">
                                            <div className="bg-rose-50/50 p-2 rounded border border-rose-100">
                                                <span className="text-[9px] font-bold text-rose-700 uppercase block mb-1">Emoções Dominantes</span>
                                                <div className="flex flex-wrap gap-1">
                                                    {trgResult.phase_analysis.emocional.dominant_emotions?.map((e, i) => (
                                                        <span key={i} className="text-[8px] font-bold text-rose-600 bg-white px-1.5 py-0.5 rounded border border-rose-100">{e}</span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="bg-white p-2 rounded border border-rose-100">
                                                <span className="text-[9px] font-bold text-rose-700 uppercase block mb-1">Padrões de Defesa</span>
                                                <ul className="space-y-1">
                                                    {trgResult.phase_analysis.emocional.defense_patterns?.map((d, i) => (
                                                        <li key={i} className="text-[9px] text-slate-600 leading-tight flex gap-1"><span className="text-rose-400">🛡</span> {d}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        {/* Área de Anotações Fase 4 */}
                                        <div className="border border-dashed border-rose-200 rounded h-8 bg-rose-50/20 w-full relative">
                                            <span className="absolute top-0.5 left-1 text-[8px] text-rose-300 uppercase">Notas:</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Área de Anotações do Terapeuta */}
                            <TherapistNotes title="Anotações sobre Análise por Fases" color="purple" />

                            <ReportFooter pageNum={getPageNum()} />
                        </div>
                    </div>
                )}

                {/* --- PÁGINA 3: ANÁLISE MORFOLÓGICA (BIOTRAITS) --- */}
                {bodyResult && (
                    <div className="print-page bg-white text-black shadow-2xl mx-auto mb-8 relative flex flex-col">
                        <div className="p-12 pt-16 flex-1 flex flex-col">
                            <PageHeader
                                title="Morfologia Corporal"
                                subtitle="Análise Bioenergética & Reichiana"
                                icon={Activity}
                                color={TRG_COLORS.green}
                                sectionNum="05"
                            />

                            <div className="space-y-8 flex-1">

                                {/* Topo: Foto e Gráfico */}
                                <div className="grid grid-cols-2 gap-8 h-[350px]">
                                    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-2 relative overflow-hidden flex flex-col items-center justify-center">
                                        {bodyImages.length > 0 ? (
                                            <div className="w-full h-full relative">
                                                <img
                                                    src={bodyImages[0]}
                                                    alt="Principal"
                                                    className="w-full h-full object-contain mix-blend-multiply"
                                                />
                                                {bodyImages.length > 1 && (
                                                    <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-[9px] font-bold text-slate-600 shadow-sm border border-slate-100">
                                                        +{bodyImages.length - 1} FOTOS ADICIONAIS
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center text-slate-400">
                                                <ImageIcon className="w-12 h-12 mb-2 opacity-30" />
                                                <span className="text-xs uppercase">Imagem não disponível</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Gráfico Radar */}
                                    <div className="flex flex-col">
                                        <div className="flex-1 relative">
                                            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                                                    <PolarGrid stroke="#e2e8f0" />
                                                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#475569', fontWeight: 600 }} />
                                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                                    <Radar
                                                        name="Traits"
                                                        dataKey="A"
                                                        stroke={TRG_COLORS.green}
                                                        strokeWidth={3}
                                                        fill={TRG_COLORS.green}
                                                        fillOpacity={0.3}
                                                    />
                                                </RadarChart>
                                            </ResponsiveContainer>
                                        </div>

                                        <div className="grid grid-cols-5 gap-2 mt-4">
                                            {chartData.map(d => {
                                                const traitKey = Object.keys(TRAIT_NAMES).find(key => TRAIT_NAMES[key as keyof TraitScores] === d.subject) as keyof TraitScores;
                                                return (
                                                    <div key={d.subject} className="text-center p-2 rounded bg-slate-50 border border-slate-100">
                                                        <div className="text-[8px] font-bold uppercase tracking-wider mb-1" style={{ color: TRAIT_COLORS[traitKey] }}>
                                                            {d.subject.slice(0, 3)}
                                                        </div>
                                                        <div className="text-lg font-bold text-slate-800">{d.A}%</div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Tira de Imagens Secundárias */}
                                {bodyImages.length > 1 && (
                                    <div className="flex gap-2 h-20 overflow-hidden">
                                        {bodyImages.slice(1, 5).map((img, idx) => (
                                            <div key={idx} className="w-20 h-20 border border-slate-100 rounded-lg overflow-hidden bg-slate-50">
                                                <img src={img} className="w-full h-full object-cover mix-blend-multiply opacity-80" alt="" />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2 border-b border-slate-100 pb-2">
                                        <Activity className="w-3 h-3" /> Parecer Técnico Visual (Multiperspectiva)
                                    </h4>
                                    <div className="bg-slate-50 p-5 rounded-xl text-justify border-l-4 border-slate-300">
                                        <p className="text-sm text-slate-700 leading-relaxed">{bodyResult.physical_analysis}</p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2 border-b border-slate-100 pb-2">
                                        <HeartPulse className="w-3 h-3" /> Mapeamento de Tensões (Couraças)
                                    </h4>
                                    <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                                        {bodyResult.regions.slice(0, 6).map((r, i) => (
                                            <div key={i} className="flex justify-between items-start text-xs border-b border-slate-50 pb-2 last:border-0">
                                                <div>
                                                    <span className="font-bold text-slate-700 block">{r.name}</span>
                                                    <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">{r.trait}</span>
                                                </div>
                                                <span className="text-slate-600 italic text-right max-w-[60%]">{r.observation}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                            </div>

                            {/* Área de Anotações do Terapeuta */}
                            <TherapistNotes title="Anotações sobre Morfologia Corporal" color="emerald" />

                            <ReportFooter pageNum={getPageNum()} />
                        </div>
                    </div>
                )}

                {/* --- PÁGINA EXTRA: SÍNTESE INTEGRATIVA (Mental + Corporal) --- */}
                {trgResult && bodyResult && (
                    <div className="print-page bg-white text-black shadow-2xl mx-auto mb-8 relative flex flex-col">
                        <div className="color-bar-top h-2 w-full flex absolute top-0 left-0 right-0">
                            <div className="h-full flex-1 bg-gradient-to-r from-teal-500 to-teal-500"></div>
                        </div>

                        <div className="p-12 pt-16 flex-1 flex flex-col">
                            <PageHeader
                                title="Síntese Integrativa"
                                subtitle="Mente & Corpo Unificados"
                                icon={Activity}
                                color="#8b5cf6"
                                sectionNum="05"
                            />

                            <div className="space-y-8 flex-1">
                                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                    <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
                                        <Repeat className="w-5 h-5 text-teal-600" /> A Conexão Mente-Corpo
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed text-justify mb-4">
                                        A análise conjunta revela como a estrutura de caráter do paciente (Traços Corporais) foi moldada pelas experiências emocionais relatadas na Anamnese, criando um sistema de retroalimentação entre dores físicas e bloqueios emocionais.
                                    </p>

                                    <div className="grid grid-cols-2 gap-8 mt-6">
                                        <div>
                                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Conflito Central (Anamnese)</h4>
                                            <div className="bg-white p-4 rounded-xl border-l-4 border-red-400 shadow-sm text-sm text-slate-700 italic">
                                                "{trgResult.reason_for_consultation || "Não especificado"}"
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Dor Existencial (Corpo)</h4>
                                            <div className="bg-white p-4 rounded-xl border-l-4 border-orange-400 shadow-sm text-sm text-slate-700 italic">
                                                {bodyResult.weaknesses && bodyResult.weaknesses.length > 0 ? `"${bodyResult.weaknesses[0]}"` : '"Não identificado"'}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                            <Brain className="w-5 h-5 text-teal-600" /> Origem & Causa
                                        </h3>
                                        <div className="text-sm text-slate-600 space-y-2">
                                            <p className="bg-teal-50 p-3 rounded-lg border border-teal-100">
                                                <strong>Na Infância (Anamnese):</strong> {trgResult.timeline && trgResult.timeline.childhood ? trgResult.timeline.childhood.substring(0, 150) + "..." : "Período de formação dos traços de caráter."}
                                            </p>
                                            <p className="bg-teal-50 p-3 rounded-lg border border-teal-100">
                                                <strong>No Corpo (Bioenergética):</strong> Prevalência de traços rígidos ou orais indica defesas formadas para lidar com {bodyResult.scores && bodyResult.scores.rigidez > 20 ? "exigências de performance" : "medo do abandono"}.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                            <Zap className="w-5 h-5 text-amber-500" /> Potencial de Cura
                                        </h3>
                                        <div className="text-sm text-slate-600 space-y-2">
                                            <p className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                                                <strong>Recurso Principal:</strong> O paciente possui alta capacidade de {bodyResult.strengths && bodyResult.strengths.length > 0 ? bodyResult.strengths[0] : "resiliência"}, que pode ser usada para reprocessar memórias traumáticas.
                                            </p>
                                            <p className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                                <strong>Foco Terapêutico:</strong> Utilizar o método cronológico para dessensibilizar a dor {bodyResult.weaknesses && bodyResult.weaknesses.length > 0 ? `do(a) ${bodyResult.weaknesses[0]}` : "emocional"}.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
                                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                        <Anchor className="w-5 h-5 text-teal-400" /> Conclusão Integrada
                                    </h3>
                                    <p className="text-sm text-slate-300 leading-relaxed opacity-90">
                                        O tratamento deve focar não apenas na queixa verbalizada, mas na liberação da energia retida nos músculos associados aos traços predominantes. A "Anamnese Corporal" confirma que a dor emocional relatada tem um correspondente físico que precisa ser trabalhado via Método Somático (trabalhando as sensações físicas durante o reprocessamento).
                                    </p>
                                </div>
                            </div>

                            <ReportFooter pageNum={getPageNum()} />
                        </div>
                    </div>
                )}

                {/* --- PÁGINA 4: ESTRATÉGIA & CONCLUSÃO --- */}
                <div className="bg-white text-black shadow-2xl mx-auto mb-8 overflow-hidden print:mb-0 print:shadow-none min-h-[297mm] w-[210mm] relative flex flex-col">
                    <div className="p-12 flex-1 flex flex-col">
                        <PageHeader
                            title="Estratégia Terapêutica"
                            subtitle="Protocolo de Reprocessamento & Recomendações"
                            icon={Shield}
                            color={TRG_COLORS.blue}
                        />

                        <div className="space-y-8 flex-1">

                            {bodyResult && (
                                <div className="bg-cyan-50/50 p-6 rounded-2xl border border-cyan-100">
                                    <h3 className="text-xs font-bold text-cyan-400 uppercase mb-2 tracking-wider flex items-center gap-2">
                                        <Brain className="w-3 h-3" /> Funcionamento Psicológico (Traços)
                                    </h3>
                                    <p className="text-sm text-slate-800 leading-relaxed text-justify font-medium">
                                        {bodyResult.psychological_profile}
                                    </p>
                                </div>
                            )}

                            {bodyResult && bodyResult.clinical_questions && bodyResult.clinical_questions.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-teal-600 uppercase mb-3 flex items-center gap-2 pb-2 border-b border-teal-100">
                                        <MessageCircleQuestion className="w-4 h-4" /> Perguntas Chave para a Sessão
                                    </h4>
                                    <div className="grid gap-3">
                                        {bodyResult.clinical_questions.map((q, i) => (
                                            <div key={i} className="bg-teal-50 border border-teal-100 p-3 rounded-lg flex gap-3 items-center">
                                                <div className="w-6 h-6 rounded-full bg-teal-200 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0">{i + 1}</div>
                                                <p className="text-sm text-slate-700 font-medium italic">"{q}"</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-4 border-t border-dashed border-slate-200 pt-2">
                                        <p className="text-[9px] text-slate-400 uppercase font-bold mb-1">Anotações do Terapeuta:</p>
                                        <div className="h-16 border border-slate-100 rounded bg-slate-50/50"></div>
                                    </div>
                                </div>
                            )}

                            {/* Perguntas Chave (Bioenergética) */}
                            {bodyResult && bodyResult.clinical_questions && bodyResult.clinical_questions.length > 0 && (
                                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                    <h3 className="text-xs font-bold text-slate-500 uppercase mb-4 flex items-center gap-2 tracking-wider">
                                        <HelpCircle className="w-4 h-4" /> Perguntas Chave (Bioenergética)
                                    </h3>
                                    <ul className="space-y-2">
                                        {bodyResult.clinical_questions.map((q, i) => (
                                            <li key={i} className="flex gap-3 items-start bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                                                <span className="text-slate-400 font-bold text-xs mt-0.5">{i + 1}.</span>
                                                <span className="text-xs text-slate-700 italic">"{q}"</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-4 border-t border-dashed border-slate-200 pt-2">
                                        <p className="text-[9px] text-slate-400 uppercase font-bold mb-1">Anotações do Terapeuta:</p>
                                        <div className="h-16 border border-slate-100 rounded bg-slate-50/50"></div>
                                    </div>
                                </div>
                            )}
                            {bodyResult && (
                                <div className="grid grid-cols-2 gap-8">
                                    <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                                        <h4 className="text-xs font-bold text-emerald-600 uppercase mb-3 flex items-center gap-2">
                                            <Zap className="w-4 h-4" /> Recursos Essenciais (A Essência)
                                        </h4>
                                        <ul className="space-y-3">
                                            {bodyResult.strengths.slice(0, 5).map((s, i) => (
                                                <li key={i} className="flex items-start gap-3 text-xs text-slate-700">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
                                                    {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                                        <h4 className="text-xs font-bold text-rose-600 uppercase mb-3 flex items-center gap-2">
                                            <AlertTriangle className="w-4 h-4" /> Dores Existenciais & Bloqueios
                                        </h4>
                                        <ul className="space-y-3">
                                            {bodyResult.weaknesses.slice(0, 5).map((w, i) => (
                                                <li key={i} className="flex items-start gap-3 text-xs text-slate-700">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></div>
                                                    {w}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {trgResult && (
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
                                        <Shield className="w-3 h-3" /> Plano de Ação (Protocolo de Reprocessamento)
                                    </h4>

                                    {/* Perguntas Poderosas (NOVO) */}
                                    {trgResult.powerful_questions && (
                                        <div className="mb-6 grid grid-cols-2 gap-4">
                                            <div className="bg-rose-50 p-3 rounded-lg border border-rose-100">
                                                <h5 className="text-[10px] font-bold text-rose-500 uppercase mb-2">Para Acessar a Dor</h5>
                                                <ul className="space-y-1">
                                                    {trgResult.powerful_questions.access_pain.map((q, i) => (
                                                        <li key={i} className="text-[10px] text-slate-700 italic">"{q}"</li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                                <h5 className="text-[10px] font-bold text-blue-500 uppercase mb-2">Quebra de Defesa</h5>
                                                <p className="text-[10px] text-slate-700 italic">"{trgResult.powerful_questions.break_defense}"</p>
                                            </div>
                                        </div>
                                    )}

                                    {trgResult.suggested_protocol && trgResult.suggested_protocol.length > 0 && (
                                        <div className="space-y-4">
                                            {trgResult.suggested_protocol.map((step, i) => (
                                                <div key={i} className="flex gap-4 items-start bg-slate-50 p-3 rounded-lg border border-slate-100">
                                                    <div className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                                                        {i + 1}
                                                    </div>
                                                    <p className="text-sm text-slate-700 leading-relaxed">{step}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-5 rounded-r-xl">
                                        <h5 className="text-[10px] font-bold text-blue-500 uppercase mb-2">Nota do Supervisor</h5>
                                        <p className="text-sm text-slate-700 italic">"{trgResult.therapist_guidance}"</p>
                                    </div>
                                </div>
                            )}


                            {/* Removed cost section - internal use only */}


                        </div>
                        <ReportFooter pageNum={getPageNum()} />
                    </div>
                </div>
            </div>

        </div >
    );
};

export default FinalReport;
