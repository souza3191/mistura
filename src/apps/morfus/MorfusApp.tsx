import React, { useState, useEffect } from 'react';
import UploadSection from './components/UploadSection';
import ResultsDashboard from './components/ResultsDashboard';
import TRGSection from './components/TRGSection';
import FinalReport from './components/FinalReport';
import SendAnamnesisModal from './components/SendAnamnesisModal';
import AnamnesisViewer from './components/AnamnesisViewer';
import PatientDetailModal from './components/PatientDetailModal';
import PatientManagement from './components/PatientManagement';
import ChatMestreTRG from './components/ChatMestreTRG';
import { analyzeBodyImage, analyzeTRGAnamnesis, synthesizeFinalDossier } from './services/geminiService';
import { anamnesisToText } from './services/anamnesisUtils';
import { SessionData, TRGAnalysisResult, Model, MODELS, VISION_MODELS, PatientRecord } from './types';
import { Check, ChevronRight, Cpu, FolderOpen, Trash2, Eye, Send, Phone, MessageCircle, MapPin } from 'lucide-react';
import { ToastProvider, useToast } from './components/ToastProvider';
// Import NEXUS AI styles
import './index.css';
import nexusLogo from '../../assets/nexus-logo.png';

interface MorfusAppProps {
  startWithHistory?: boolean;
  bodyOnlyMode?: boolean; // Modo direto: LC → Dossiê (sem anamnese)
}

const AppContent: React.FC<MorfusAppProps> = ({ startWithHistory, bodyOnlyMode }) => {
  const { showToast } = useToast();
  // Se bodyOnlyMode, começa no step 2 (LC) em vez de 1 (Anamnese)
  const [currentStep, setCurrentStep] = useState(bodyOnlyMode ? 2 : 1);
  const [sessionData, setSessionData] = useState<SessionData>({
    patientName: "",
    trgResult: null,
    bodyResult: null,
    bodyImages: []
  });
  // Helper para ler modelo de visão global
  const getGlobalVisionModel = () => {
    try {
      const configStr = localStorage.getItem('trgConteudo_aiConfig');
      if (configStr) {
        const config = JSON.parse(configStr);
        // V2.1: Leitura Corporal
        if (config.activeModels?.bodyReading) return config.activeModels.bodyReading;
        // V2: Fallback vision
        if (config.activeModels?.vision) return config.activeModels.vision;
        // V1: Fallback default
        return 'gemini-2.0-flash';
      }
    } catch (e) { console.error(e); }
    return VISION_MODELS[0].id;
  };

  const [selectedModelId, setSelectedModelId] = useState<Model['id']>(MODELS[0].id);
  const [selectedVisionModelId, setSelectedVisionModelId] = useState<Model['id']>(getGlobalVisionModel());
  const [isAnalyzingBody, setIsAnalyzingBody] = useState(false);
  const [isAnalyzingAnamnesis, setIsAnalyzingAnamnesis] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false); // Síntese final do dossiê
  const [bodyError, setBodyError] = useState<string | null>(null);

  // Database state
  const [savedPatients, setSavedPatients] = useState<PatientRecord[]>([]);
  const [showHistory, setShowHistory] = useState(startWithHistory || false);
  const [showAnamnesis, setShowAnamnesis] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showPatientDetail, setShowPatientDetail] = useState(false);
  const [showPatientManagement, setShowPatientManagement] = useState(false);
  const [showMestreChat, setShowMestreChat] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);

  useEffect(() => {
    // Load patients from localStorage on mount
    const loadFromStorage = () => {
      const stored = localStorage.getItem('biotraits_patients');
      if (stored) {
        setSavedPatients(JSON.parse(stored));
      }
    };
    loadFromStorage();
  }, []);

  const savePatient = (data: SessionData) => {
    const newRecord: PatientRecord = {
      id: data.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9)),
      name: data.patientName || "Paciente Sem Nome",
      date: new Date().toLocaleDateString(),
      status: 'analyzed', // Default when saving from app
      anamnesis: data.anamnesis, // Preserve anamnesis if it exists
      data: { ...data, id: data.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9)) }
    };

    // Check if exists and update, or add new
    const existingIndex = savedPatients.findIndex(p => p.id === newRecord.id);
    let updatedList = [];
    if (existingIndex >= 0) {
      updatedList = [...savedPatients];
      updatedList[existingIndex] = newRecord;
    } else {
      updatedList = [newRecord, ...savedPatients];
    }

    try {
      localStorage.setItem('biotraits_patients', JSON.stringify(updatedList));
      // Only execute the following if storage was successful
      setSavedPatients(updatedList);
      setSessionData(newRecord.data); // Update state with ID
      showToast("Paciente salvo com sucesso!", "success");
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      if (error.name === 'QuotaExceededError' || error.message?.toLowerCase().includes('quota')) {
        alert("⚠️ ARMAZENAMENTO CHEIO!\n\nO navegador não tem mais espaço para salvar este paciente com todas as fotos.\n\nPor favor, vá em 'Banco de Pacientes' e exclua registros antigos para liberar espaço.");
      } else {
        showToast("Erro ao salvar paciente: " + (error.message || "Erro desconhecido"), "error");
      }
    }
  };

  // Open patient detail modal instead of loading directly
  const openPatientDetail = (patient: PatientRecord) => {
    setSelectedPatient(patient);
    setShowPatientDetail(true);
  };

  const loadPatient = (record: PatientRecord, step?: number) => {
    // Start with default session data
    let loadedData: SessionData = {
      id: record.id,
      patientName: record.anamnesis?.personal?.name || record.name || "Paciente",
      trgResult: record.data?.trgResult || null,
      bodyResult: record.data?.bodyResult || null,
      bodyImages: [],
      anamnesis: record.anamnesis
    };

    // Priority: use photos from anamnesis if available
    if (record.anamnesis?.photos && record.anamnesis.photos.length > 0) {
      loadedData.bodyImages = record.anamnesis.photos;
    }
    // Fallback: use from record.data if available
    else if (record.data?.bodyImages && record.data.bodyImages.length > 0) {
      loadedData.bodyImages = record.data.bodyImages;
    }

    console.log('Loading patient:', record.name, 'Photos:', loadedData.bodyImages.length);

    setSessionData(loadedData);

    // If step is specified, use it; otherwise, default logic
    const nextStep = step || (record.status === 'submitted' ? 1 : 3);
    setCurrentStep(nextStep);

    setShowHistory(false);
    setShowPatientDetail(false);
    window.scrollTo(0, 0);
  };

  // Handle actions from PatientDetailModal
  // Effect to handle navigation from UnifiedApp (Dashboard)
  useEffect(() => {
    const pendingPatientId = localStorage.getItem('morfus_load_patient_id');
    const pendingStep = localStorage.getItem('morfus_load_step');

    if (pendingPatientId && savedPatients.length > 0) {
      const patient = savedPatients.find(p => p.id === pendingPatientId);

      if (patient) {
        console.log("Auto-loading patient from dashboard:", patient.name);
        loadPatient(patient, pendingStep ? parseInt(pendingStep) : undefined);

        // Clear flags
        localStorage.removeItem('morfus_load_patient_id');
        localStorage.removeItem('morfus_load_step');
      }
    }
  }, [savedPatients]);

  const handleViewPatientAnamnesis = () => {
    if (selectedPatient?.anamnesis) {
      loadPatient(selectedPatient, 1);
      setShowAnamnesis(true);
    }
  };

  const handleAnalyzePatientWithAI = async () => {
    if (!selectedPatient?.anamnesis) return;

    setIsAnalyzingAnamnesis(true);
    setShowPatientDetail(false);

    try {
      const anamnesisText = anamnesisToText(selectedPatient.anamnesis);
      const result = await analyzeTRGAnamnesis({ text: anamnesisText }, selectedModelId);

      // Load patient data and set result
      let loadedData = { ...selectedPatient.data, anamnesis: selectedPatient.anamnesis };
      if (selectedPatient.anamnesis?.photos?.length && (!loadedData.bodyImages || loadedData.bodyImages.length === 0)) {
        loadedData.bodyImages = selectedPatient.anamnesis.photos;
      }

      setSessionData({
        ...loadedData,
        trgResult: result,
        patientName: selectedPatient.anamnesis.personal.name || selectedPatient.name
      });

      showToast("Anamnese analisada com sucesso!", "success");
      setCurrentStep(2);
      setShowHistory(false);
      window.scrollTo(0, 0);
    } catch (err: any) {
      showToast(err.message || "Erro ao analisar anamnese", "error");
    } finally {
      setIsAnalyzingAnamnesis(false);
    }
  };

  const handleContinueBodyAnalysis = () => {
    if (selectedPatient) {
      loadPatient(selectedPatient, 2);
    }
  };

  const handleViewPatientReport = () => {
    if (selectedPatient) {
      loadPatient(selectedPatient, 3);
    }
  };

  const deletePatient = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedPatients.filter(p => p.id !== id);
    setSavedPatients(updated);
    localStorage.setItem('biotraits_patients', JSON.stringify(updated));
  };

  const handleTRGComplete = (data: TRGAnalysisResult, name: string) => {
    setSessionData(prev => ({ ...prev, trgResult: data, patientName: name }));
    // We stay on Step 1 now to show the analysis in the TRGSection component
    // The TRGSection will trigger navigation to Step 2 when user is ready
    if (currentStep === 1) {
      setCurrentStep(2);
    }
  };

  const handleTRGProceed = (data: TRGAnalysisResult, name: string) => {
    // This is called when user clicks "Proceed" in TRGSection
    setSessionData(prev => ({ ...prev, trgResult: data, patientName: name }));
    setCurrentStep(2);
    window.scrollTo(0, 0);
  };

  const handleSkipTRG = () => {
    // User wants to do only Body Analysis
    setSessionData(prev => ({ ...prev, trgResult: null }));
    setCurrentStep(2);
    window.scrollTo(0, 0);
  };

  const handleImageAnalysis = async (images: { base64: string, mimeType: string }[]) => {
    setIsAnalyzingBody(true);
    setBodyError(null);

    // Always read the latest config from storage
    const currentVisionModelId = getGlobalVisionModel();

    // Store data URIs for display
    const imagesForDisplay = images.map(img => `data:${img.mimeType};base64,${img.base64}`);

    try {
      const analysis = await analyzeBodyImage(images, currentVisionModelId);
      setSessionData(prev => ({
        ...prev,
        bodyResult: analysis,
        bodyImages: imagesForDisplay
      }));
    } catch (err: any) {
      setBodyError(err.message || "Ocorreu um erro desconhecido durante a análise.");
    } finally {
      setIsAnalyzingBody(false);
    }
  };

  const handleSkipBodyAnalysis = () => {
    setSessionData(prev => ({
      ...prev,
      bodyResult: null,
      bodyImages: []
    }));
    setCurrentStep(3);
    window.scrollTo(0, 0);
  };

  const handleGenerateDossier = async () => {
    // Se ambas análises existem, gerar síntese integrada
    if (sessionData.trgResult && sessionData.bodyResult) {
      setIsSynthesizing(true);
      try {
        console.log("[Dossiê] ⚡ Gerando síntese integrada...");
        const synthesis = await synthesizeFinalDossier(
          sessionData.trgResult,
          sessionData.bodyResult
        );
        setSessionData(prev => ({
          ...prev,
          dossierSynthesis: synthesis
        }));
        showToast("✅ Dossiê unificado gerado com sucesso!", "success");
      } catch (error: any) {
        console.error("[Dossiê] ❌ Erro na síntese:", error);
        showToast("Erro ao gerar síntese: " + error.message, "error");
        // Continua para o dossiê mesmo com erro (mostra dados básicos)
      } finally {
        setIsSynthesizing(false);
      }
    }

    setCurrentStep(3);
    window.scrollTo(0, 0);
  };

  const handleReset = () => {
    setSessionData({
      patientName: "",
      trgResult: null,
      bodyResult: null,
      bodyImages: []
    });
    setCurrentStep(1);
    setBodyError(null);
    window.scrollTo(0, 0);
  };

  // New function: Analyze anamnesis with AI
  const handleAnalyzeAnamnesis = async () => {
    if (!sessionData.anamnesis) return;

    setIsAnalyzingAnamnesis(true);
    setShowAnamnesis(false);

    try {
      const anamnesisText = anamnesisToText(sessionData.anamnesis);
      const result = await analyzeTRGAnamnesis({ text: anamnesisText }, selectedModelId);

      setSessionData(prev => ({
        ...prev,
        trgResult: result,
        patientName: prev.anamnesis?.personal.name || prev.patientName
      }));

      showToast("Anamnese analisada com sucesso!", "success");
      setCurrentStep(2);
      window.scrollTo(0, 0);
    } catch (err: any) {
      showToast(err.message || "Erro ao analisar anamnese", "error");
    } finally {
      setIsAnalyzingAnamnesis(false);
    }
  };

  const renderStepper = () => {
    // Steps dinâmicos baseados no modo
    const fullSteps = [
      { step: 1, label: "Anamnese", description: "História do paciente" },
      { step: 2, label: "Leitura Corporal", description: "Análise morfológica" },
      { step: 3, label: "Dossiê Final", description: "Relatório completo" }
    ];

    const bodyOnlySteps = [
      { step: 2, label: "Leitura Corporal", description: "Análise morfológica", displayStep: 1 },
      { step: 3, label: "Dossiê Final", description: "Relatório completo", displayStep: 2 }
    ];

    const steps = bodyOnlyMode ? bodyOnlySteps : fullSteps;

    // Calcular progresso corretamente para ambos os modos
    const minStep = bodyOnlyMode ? 2 : 1;
    const maxStep = 3;
    const progressWidth = ((currentStep - minStep) / (maxStep - minStep)) * 100;

    return (
      <div className="max-w-3xl mx-auto mb-12 relative z-10 px-6">
        {/* Progress Bar Background */}
        <div className="absolute top-6 left-[10%] right-[10%] h-1 bg-slate-800 rounded-full -z-10">
          {/* Progress Bar Fill */}
          <div
            className="h-full bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressWidth}%` }}
          />
        </div>

        <div className="flex items-start justify-between">
          {steps.map((item) => {
            const isActive = currentStep === item.step;
            const isCompleted = currentStep > item.step;
            const isUpcoming = currentStep < item.step;

            return (
              <div
                key={item.step}
                className="flex flex-col items-center gap-3 cursor-pointer group relative"
                onClick={() => setCurrentStep(item.step)}
              >
                {/* Step Circle */}
                <div
                  className={`
                    relative w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold
                    border-2 transition-all duration-300 z-10
                    ${isActive
                      ? 'bg-gradient-to-br from-teal-500 to-teal-700 border-teal-400 text-white shadow-lg shadow-teal-500/40 scale-110'
                      : ''
                    }
                    ${isCompleted
                      ? 'bg-emerald-600 border-emerald-500 text-white group-hover:scale-105'
                      : ''
                    }
                    ${isUpcoming
                      ? 'bg-slate-900 border-slate-700 text-slate-500 group-hover:border-slate-500 group-hover:text-slate-400'
                      : ''
                    }
                  `}
                >
                  {/* Glow Effect */}
                  {isActive && (
                    <div className="absolute inset-0 rounded-full bg-teal-500/30 animate-ping" style={{ animationDuration: '2s' }} />
                  )}

                  {/* Icon or Number */}
                  {isCompleted ? (
                    <Check className="w-5 h-5 relative z-10" />
                  ) : (
                    <span className="relative z-10 font-bold">{(item as any).displayStep || item.step}</span>
                  )}
                </div>

                {/* Labels */}
                <div className="text-center">
                  <span className={`
                    block text-xs font-bold uppercase tracking-wider transition-colors
                    ${isActive ? 'text-white' : isCompleted ? 'text-emerald-400' : 'text-slate-500'}
                  `}>
                    {item.label}
                  </span>
                  <span className={`
                    block text-[10px] mt-0.5 transition-colors
                    ${isActive ? 'text-slate-400' : 'text-slate-600'}
                  `}>
                    {item.description}
                  </span>
                </div>

                {/* Active indicator dot */}
                {isActive && (
                  <div className="absolute -bottom-1 w-2 h-2 rounded-full bg-teal-500" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Handle delete from management screen
  const handleDeleteFromManagement = (id: string) => {
    const updated = savedPatients.filter(p => p.id !== id);
    setSavedPatients(updated);
    localStorage.setItem('biotraits_patients', JSON.stringify(updated));
    showToast("Paciente excluído", "success");
  };

  // Handle select patient from management screen
  const handleSelectFromManagement = (patient: PatientRecord) => {
    setSelectedPatient(patient);
    setShowPatientDetail(true);
  };

  // If showing patient management, render full screen with modals
  if (showPatientManagement) {
    return (
      <>
        <PatientManagement
          patients={savedPatients}
          onBack={() => setShowPatientManagement(false)}
          onSelectPatient={handleSelectFromManagement}
          onDeletePatient={handleDeleteFromManagement}
          onSendAnamnesis={() => setShowSendModal(true)}
        />

        {/* Modals that should be available on management screen */}
        <SendAnamnesisModal
          isOpen={showSendModal}
          onClose={() => setShowSendModal(false)}
        />

        {selectedPatient && (
          <PatientDetailModal
            patient={selectedPatient}
            isOpen={showPatientDetail}
            onClose={() => setShowPatientDetail(false)}
            onViewAnamnesis={() => {
              if (selectedPatient?.anamnesis) {
                loadPatient(selectedPatient, 1);
                setShowPatientManagement(false);
                setShowAnamnesis(true);
              }
            }}
            onAnalyzeWithAI={handleAnalyzePatientWithAI}
            onContinueBodyAnalysis={() => {
              if (selectedPatient) {
                loadPatient(selectedPatient, 2);
                setShowPatientManagement(false);
              }
            }}
            onViewReport={() => {
              if (selectedPatient) {
                loadPatient(selectedPatient, 3);
                setShowPatientManagement(false);
              }
            }}
            onChatWithMestre={() => {
              setShowPatientDetail(false);
              setShowPatientManagement(false);
              setShowMestreChat(true);
            }}
            isAnalyzing={isAnalyzingAnamnesis}
          />
        )}

        {/* Chat com o Mestre TRG */}
        {selectedPatient && showMestreChat && (
          <ChatMestreTRG
            patient={selectedPatient}
            onBack={() => setShowMestreChat(false)}
          />
        )}

        {/* Loading overlay for anamnesis analysis */}
        {isAnalyzingAnamnesis && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-white font-bold text-lg">Analisando Anamnese...</p>
              <p className="text-slate-400 text-sm mt-1">Identificando padrões e feridas emocionais</p>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans selection:bg-teal-500/30 selection:text-white">

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-teal-900/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[100px]"></div>
      </div>

      <header className="bg-[#020617]/90 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleReset}>
            <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center bg-slate-900/50 p-1">
              <img src={nexusLogo} alt="PRISMA AI" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="text-xl font-bold tracking-tight text-white leading-none">PRISMA <span className="text-teal-400">AI</span></div>
              <p className="text-[10px] text-slate-400 tracking-[0.2em] uppercase font-medium mt-1">Análise Terapêutica</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Anamnesis Button - Hide in bodyOnlyMode */}
            {sessionData.anamnesis && !bodyOnlyMode && (
              <button
                onClick={() => setShowAnamnesis(true)}
                className="flex items-center gap-2 text-xs font-bold text-teal-400 hover:text-teal-300 px-3 py-1.5 rounded-lg border border-teal-500/30 hover:bg-teal-500/10 transition-colors animate-fade-in"
              >
                <Eye className="w-4 h-4" />
                Ver Anamnese
              </button>
            )}

            {/* History Button - Hide in bodyOnlyMode */}
            {!bodyOnlyMode && (
              <button
                onClick={() => setShowPatientManagement(true)}
                className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                Banco de Pacientes
                {savedPatients.filter(p => p.status === 'submitted').length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                )}
              </button>
            )}

            {/* Model Selector removido. Todas as configurações de modelo agora vêm do Painel Global (engrenagem). */}
          </div>
        </div>
      </header>

      {/* History Modal / Drawer */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowHistory(false)}>
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
              <h3 className="font-bold text-white flex items-center gap-2"><FolderOpen className="w-5 h-5 text-cyan-500" /> Pacientes Salvos</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setShowHistory(false); setShowSendModal(true); }}
                  className="flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                  title="Enviar formulário ao paciente"
                >
                  <Send className="w-3 h-3" /> Enviar Anamnese
                </button>
                <button onClick={() => setShowHistory(false)} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"><Check className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {savedPatients.length === 0 ? (
                <div className="text-center py-10 text-slate-500">Nenhum paciente salvo no navegador.</div>
              ) : (
                savedPatients.map(patient => {
                  const anamnesis = patient.anamnesis;
                  const phone = anamnesis?.personal?.phone;
                  const address = anamnesis?.personal?.address;

                  const openWhatsApp = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    if (phone) {
                      const formattedPhone = phone.replace(/\D/g, '');
                      const message = encodeURIComponent(`Olá ${anamnesis?.personal?.name || patient.name}!`);
                      window.open(`https://wa.me/55${formattedPhone}?text=${message}`, '_blank');
                    }
                  };

                  return (
                    <div
                      key={patient.id}
                      onClick={() => openPatientDetail(patient)}
                      className="group bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 rounded-xl cursor-pointer transition-all overflow-hidden"
                    >
                      {/* Main Row */}
                      <div className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                            {(anamnesis?.personal?.name || patient.name).charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-white group-hover:text-cyan-400 truncate">
                              {anamnesis?.personal?.name || patient.name}
                            </p>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs text-slate-500">{patient.date}</span>
                              {patient.status === 'submitted' && (
                                <span className="text-[10px] bg-teal-500/20 text-teal-400 px-1.5 py-0.5 rounded border border-teal-500/30 uppercase font-bold">Novo</span>
                              )}
                              {patient.data?.trgResult && (
                                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 uppercase font-bold">Analisado</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex items-center gap-2">
                          {phone && (
                            <button
                              onClick={openWhatsApp}
                              className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
                              title="Abrir WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4 text-white" />
                            </button>
                          )}
                          <button
                            onClick={(e) => deletePatient(patient.id, e)}
                            className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Contact Info Row */}
                      {(phone || address) && (
                        <div className="px-4 pb-3 flex items-center gap-4 text-xs text-slate-400 border-t border-slate-700/50 pt-3 mt-0">
                          {phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {phone}
                            </span>
                          )}
                          {address && (
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3" />
                              {address}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Send Anamnesis Modal */}
      <SendAnamnesisModal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
      />

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <PatientDetailModal
          patient={selectedPatient}
          isOpen={showPatientDetail}
          onClose={() => setShowPatientDetail(false)}
          onViewAnamnesis={handleViewPatientAnamnesis}
          onAnalyzeWithAI={handleAnalyzePatientWithAI}
          onContinueBodyAnalysis={handleContinueBodyAnalysis}
          onViewReport={handleViewPatientReport}
          onChatWithMestre={() => {
            setShowPatientDetail(false);
            setShowMestreChat(true);
          }}
          isAnalyzing={isAnalyzingAnamnesis}
        />
      )}

      {/* Chat com o Mestre TRG (tela principal) */}
      {selectedPatient && showMestreChat && !showPatientManagement && (
        <ChatMestreTRG
          patient={selectedPatient}
          onBack={() => setShowMestreChat(false)}
        />
      )}

      {/* Anamnesis Viewer - Using new component */}
      {sessionData.anamnesis && (
        <AnamnesisViewer
          anamnesis={sessionData.anamnesis}
          isOpen={showAnamnesis}
          onClose={() => setShowAnamnesis(false)}
          onAnalyze={handleAnalyzeAnamnesis}
          isAnalyzing={isAnalyzingAnamnesis}
        />
      )}

      {/* Loading overlay for anamnesis analysis */}
      {isAnalyzingAnamnesis && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white font-bold text-lg">Analisando Anamnese...</p>
            <p className="text-slate-400 text-sm mt-1">Identificando padrões e feridas emocionais</p>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-12 relative z-10">

        <div className="no-print">
          {renderStepper()}
        </div>

        {currentStep === 1 && (
          <TRGSection
            onNextStep={handleTRGProceed}
            onSkip={handleSkipTRG}
            modelId={selectedModelId}
            initialData={sessionData.trgResult} // Pass existing data if navigating back
            savedName={sessionData.patientName}
            hasAnamnesis={!!sessionData.anamnesis}
          />
        )}

        {currentStep === 2 && (
          <div className="animate-fade-in w-full max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white">{bodyOnlyMode ? 'Leitura Corporal' : 'Etapa 2: Leitura Corporal'}</h2>
                <p className="text-slate-400 text-sm">Paciente: {sessionData.patientName || "Não identificado"}</p>
              </div>
              {/* Hide skip button in bodyOnlyMode */}
              {!bodyOnlyMode && (
                <button
                  onClick={handleSkipBodyAnalysis}
                  className="text-slate-400 hover:text-white text-sm flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-800 transition-all"
                >
                  Pular esta etapa (Ir para Dossiê) <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {bodyError && (
              <div className="max-w-3xl mx-auto mb-10 bg-red-500/10 backdrop-blur border border-red-500/30 text-red-200 p-5 rounded-2xl flex items-center justify-between shadow-xl">
                <span className="flex items-center gap-3">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  {bodyError}
                </span>
                <button onClick={() => setBodyError(null)} className="text-sm font-bold hover:text-white px-3 py-1 rounded hover:bg-red-500/20 transition-colors">Fechar</button>
              </div>
            )}

            {!sessionData.bodyResult ? (
              <div className="bg-slate-900/20 border border-slate-800 rounded-3xl p-8">
                <UploadSection
                  onImagesSelected={handleImageAnalysis}
                  isLoading={isAnalyzingBody}
                  initialImages={sessionData.bodyImages}
                  modelId={selectedVisionModelId}
                />
              </div>
            ) : (
              <div className="space-y-8">
                <ResultsDashboard
                  result={sessionData.bodyResult}
                  images={sessionData.bodyImages}
                  onReset={() => setSessionData(prev => ({ ...prev, bodyResult: null, bodyImages: [] }))}
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleGenerateDossier}
                    disabled={isSynthesizing}
                    className="bg-teal-600 hover:bg-teal-500 disabled:bg-slate-600 disabled:cursor-wait text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-teal-900/40 hover:scale-105 disabled:hover:scale-100 transition-all"
                  >
                    {isSynthesizing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Gerando Síntese...
                      </>
                    ) : (
                      <>
                        Gerar Dossiê Final <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 3 && (
          <FinalReport sessionData={sessionData} onSave={savePatient} />
        )}

      </main>
    </div>
  );
};

// Wrapper component to provide Toast context
const App: React.FC<MorfusAppProps> = (props) => {
  return (
    <ToastProvider>
      <AppContent {...props} />
    </ToastProvider>
  );
};

export default App;