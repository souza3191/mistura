
import React, { useState } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { AnalysisResult, TRAIT_NAMES, TraitScores, TRAIT_COLORS } from '../types';
import { Brain, Zap, ScanEye, Crown, MapPin, User, Lightbulb, AlertOctagon, DollarSign, ChevronLeft, ChevronRight, MessageCircleQuestion, Eye } from 'lucide-react';

interface ResultsDashboardProps {
  result: AnalysisResult;
  images: string[];
  onReset: () => void;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ result, images, onReset }) => {
  const [activeRegion, setActiveRegion] = useState<number | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Transform data for Recharts
  const chartData = Object.keys(result.scores).map((key) => ({
    subject: TRAIT_NAMES[key as keyof TraitScores],
    A: result.scores[key as keyof TraitScores],
    fullMark: 100,
  }));

  const sortedTraits = Object.entries(result.scores)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 2);

  const dominantTraitKey = sortedTraits[0][0] as keyof TraitScores;
  const secondaryTraitKey = sortedTraits[1][0] as keyof TraitScores;

  const dominantColor = TRAIT_COLORS[dominantTraitKey];

  const getCombinationText = () => {
    return `A combinação predominante de ${TRAIT_NAMES[dominantTraitKey]} (${sortedTraits[0][1]}%) e ${TRAIT_NAMES[secondaryTraitKey]} (${sortedTraits[1][1]}%) define seu modo de operação.`;
  };

  const nextImage = () => {
    setCurrentImageIndex(prev => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length);
  };

  // Render Functions
  const renderOverview = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Top Row: Chart + Dominant Structure */}
      <div className="grid lg:grid-cols-5 gap-4">
        {/* Radar Chart - Compact */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-slate-300 text-xs font-bold uppercase tracking-wider">Mapa de Caracteres</h4>
            {result.usage && (
              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                R$ {result.usage.totalCostBRL.toFixed(4)}
              </span>
            )}
          </div>
          <div className="h-[200px]" style={{ minHeight: '200px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                <PolarGrid stroke="#334155" strokeDasharray="3 3" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="%" dataKey="A" stroke={dominantColor} strokeWidth={2} fill={dominantColor} fillOpacity={0.25} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          {/* Mini Stats Row */}
          <div className="flex justify-between pt-2 border-t border-slate-800">
            {chartData.map((item) => {
              const traitKey = Object.keys(TRAIT_NAMES).find(key => TRAIT_NAMES[key as keyof TraitScores] === item.subject) as keyof TraitScores;
              return (
                <div key={item.subject} className="text-center">
                  <div className="text-[9px] uppercase" style={{ color: TRAIT_COLORS[traitKey] }}>{item.subject.slice(0, 3)}</div>
                  <div className="text-sm font-bold text-white">{item.A}%</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dominant Structure - Larger */}
        <div className="lg:col-span-3 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-15" style={{ backgroundColor: dominantColor }}></div>
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-4 h-4" style={{ color: dominantColor }} />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: dominantColor }}>Estrutura Dominante</span>
          </div>
          <p className="text-white text-base font-light mb-3">{getCombinationText()}</p>
          <div className="bg-black/30 rounded-xl p-3 border border-white/5 max-h-[150px] overflow-y-auto custom-scrollbar">
            <p className="text-slate-300 text-sm leading-relaxed italic">"{result.psychological_profile}"</p>
          </div>
        </div>
      </div>

      {/* Facial Analysis - Compact Grid */}
      {result.facial_analysis && (
        <div className="bg-amber-950/20 border border-amber-500/20 rounded-2xl p-4">
          <h4 className="text-amber-300 font-bold text-xs mb-3 flex items-center gap-2 uppercase tracking-wider">
            <Eye className="w-4 h-4" /> Análise Facial (Prioritária)
          </h4>
          <div className="grid md:grid-cols-3 gap-3">
            <div className="bg-slate-900/60 p-3 rounded-xl">
              <span className="text-amber-400 text-[10px] font-bold uppercase block mb-1">Ocular</span>
              <p className="text-slate-300 text-xs leading-relaxed">{result.facial_analysis.ocular_segment}</p>
            </div>
            <div className="bg-slate-900/60 p-3 rounded-xl">
              <span className="text-orange-400 text-[10px] font-bold uppercase block mb-1">Oral</span>
              <p className="text-slate-300 text-xs leading-relaxed">{result.facial_analysis.oral_segment}</p>
            </div>
            {result.facial_analysis.asymmetries && (
              <div className="bg-slate-900/60 p-3 rounded-xl">
                <span className="text-teal-400 text-[10px] font-bold uppercase block mb-1">Assimetrias</span>
                <p className="text-slate-300 text-xs leading-relaxed">{result.facial_analysis.asymmetries}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Physical Analysis - Full Width */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <User className="text-slate-400 w-4 h-4" />
          <h4 className="text-white font-medium text-sm">Parecer Técnico</h4>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{result.physical_analysis}</p>
      </div>
    </div>
  );

  const renderVisual = () => (
    <div className="grid lg:grid-cols-12 gap-4 animate-fade-in">
      {/* Image Area with Pins */}
      <div className="lg:col-span-6 bg-gradient-to-b from-slate-900/50 to-black/40 rounded-2xl border border-slate-800 p-2 flex items-center justify-center overflow-hidden">

        {images.length > 0 && (
          <div className="relative inline-block">
            {/* Image */}
            <img
              key={currentImageIndex}
              src={images[currentImageIndex]}
              alt="Análise"
              className="max-h-[500px] w-auto object-contain rounded-xl"
            />

            {/* Anatomical Pins Overlay - Smart Image Selection */}
            {((images.length === 1 && currentImageIndex === 0) || (images.length > 1 && currentImageIndex === 1)) && result.regions?.map((region, idx) => {
              const isActive = activeRegion === idx;
              const traitKey = region.trait?.toLowerCase() as keyof typeof TRAIT_COLORS;
              const pinColor = TRAIT_COLORS[traitKey] || dominantColor;

              return (
                <div
                  key={idx}
                  className="absolute cursor-pointer transition-all duration-300 z-10 -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${region.x}%`,
                    top: `${region.y}%`,
                  }}
                  onMouseEnter={() => setActiveRegion(idx)}
                  onMouseLeave={() => setActiveRegion(null)}
                  onClick={() => setActiveRegion(activeRegion === idx ? null : idx)}
                >
                  {/* Pin Body */}
                  <div
                    className={`
                      relative flex items-center justify-center 
                      rounded-full shadow-lg transition-all duration-300 border-2 border-white/30
                      ${isActive ? 'w-8 h-8 z-50 scale-125' : 'w-6 h-6 hover:scale-110'} 
                    `}
                    style={{
                      backgroundColor: isActive ? pinColor : 'rgba(255,255,255,0.95)',
                      boxShadow: isActive ? `0 0 15px ${pinColor}` : '0 2px 8px rgba(0,0,0,0.4)'
                    }}
                  >
                    <span className={`text-xs font-bold ${isActive ? 'text-white' : 'text-slate-800'}`}>
                      {idx + 1}
                    </span>
                  </div>

                  {/* Tooltip */}
                  {isActive && (
                    <div
                      className="absolute left-1/2 bottom-full mb-3 -translate-x-1/2 min-w-[180px] bg-slate-900/95 backdrop-blur text-white p-3 rounded-xl border shadow-xl text-left pointer-events-none z-50"
                      style={{ borderColor: `${pinColor}50` }}
                    >
                      <p className="text-xs font-bold mb-1" style={{ color: pinColor }}>{region.name}</p>
                      <p className="text-[10px] text-slate-300 leading-relaxed">{region.observation}</p>
                      <span className="text-[9px] text-slate-500 mt-1 block">Traço: {region.trait}</span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-teal-600 rounded-full text-white z-20">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-teal-600 rounded-full text-white z-20">
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 bg-black/40 px-2 py-1 rounded-full">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentImageIndex ? 'bg-teal-500 w-4' : 'bg-white/30'}`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Image Counter */}
            <div className="absolute top-2 right-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded-full z-20">
              IMG {currentImageIndex + 1}/{images.length}
            </div>
          </div>
        )}
      </div>

      {/* List Area - Interactive */}
      <div className="lg:col-span-6 max-h-[500px] overflow-y-auto custom-scrollbar pr-2 space-y-2">
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur-xl py-3 z-10 border-b border-slate-800 mb-3">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <MapPin className="text-teal-400 w-4 h-4" />
            Mapeamento Anatômico
          </h3>
          <p className="text-[10px] text-slate-500 mt-1">Clique para destacar na imagem</p>
        </div>

        {result.regions?.map((region, idx) => {
          const isActive = activeRegion === idx;
          const traitKey = region.trait?.toLowerCase() as keyof typeof TRAIT_COLORS;
          const itemColor = TRAIT_COLORS[traitKey] || dominantColor;

          return (
            <div
              key={idx}
              className={`
                   p-4 rounded-xl border transition-all duration-300 cursor-pointer relative overflow-hidden
                   ${isActive
                  ? 'bg-slate-800 translate-x-1 shadow-lg'
                  : 'bg-slate-800/30 border-slate-800 hover:bg-slate-800/60'
                }
                 `}
              style={{
                borderColor: isActive ? `${itemColor}50` : undefined,
                boxShadow: isActive ? `0 0 20px ${itemColor}20` : undefined
              }}
              onMouseEnter={() => { setActiveRegion(idx); setCurrentImageIndex(images.length > 1 ? 1 : 0); }}
              onMouseLeave={() => setActiveRegion(null)}
              onClick={() => { setActiveRegion(isActive ? null : idx); setCurrentImageIndex(images.length > 1 ? 1 : 0); }}
            >
              {/* Active Indicator Strip */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0'}`}
                style={{ backgroundColor: itemColor }}
              />

              <div className="flex justify-between items-start mb-2 pl-3">
                <h4 className={`text-sm font-bold flex items-center gap-2 transition-colors ${isActive ? 'text-white' : 'text-slate-300'}`}>
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-[10px] border transition-all"
                    style={{
                      backgroundColor: isActive ? itemColor : 'transparent',
                      borderColor: isActive ? itemColor : 'rgb(51 65 85)',
                      color: isActive ? 'white' : 'rgb(148 163 184)'
                    }}
                  >
                    {idx + 1}
                  </span>
                  {region.name}
                </h4>
                <span
                  className="text-[9px] uppercase tracking-wider px-2 py-1 rounded border transition-colors"
                  style={{
                    color: isActive ? itemColor : 'rgb(100 116 139)',
                    borderColor: isActive ? `${itemColor}30` : 'rgb(51 65 85)',
                    backgroundColor: isActive ? `${itemColor}10` : 'rgb(15 23 42)'
                  }}
                >
                  {region.trait}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed pl-11">
                {region.observation}
              </p>
            </div>
          );
        })}
      </div>
    </div >
  );

  const renderAction = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Clinical Questions - Compact */}
      {result.clinical_questions && result.clinical_questions.length > 0 && (
        <div className="bg-teal-950/30 border border-teal-500/20 rounded-2xl p-4">
          <h4 className="text-teal-300 font-bold text-sm mb-3 flex items-center gap-2">
            <MessageCircleQuestion className="w-4 h-4" /> Perguntas Clínicas
          </h4>
          <div className="grid md:grid-cols-3 gap-2">
            {result.clinical_questions.map((q, idx) => (
              <div key={idx} className="bg-slate-900/60 p-3 rounded-xl border border-teal-500/10">
                <span className="text-teal-500/50 font-bold text-xs mr-2">{idx + 1}.</span>
                <span className="text-slate-200 text-xs italic">"{q}"</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strengths & Weaknesses - Side by side */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
          <h4 className="text-white font-bold text-sm flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-yellow-500" /> Seus Recursos
          </h4>
          <ul className="space-y-2">
            {result.strengths.map((s, idx) => (
              <li key={idx} className="flex gap-2 items-start">
                <span className="text-yellow-500 text-xs mt-1">✦</span>
                <span className="text-slate-300 text-xs leading-relaxed">{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
          <h4 className="text-white font-bold text-sm flex items-center gap-2 mb-3">
            <AlertOctagon className="w-4 h-4 text-red-500" /> Seus Desafios
          </h4>
          <ul className="space-y-2">
            {result.weaknesses.map((w, idx) => (
              <li key={idx} className="flex gap-2 items-start">
                <span className="text-red-500 text-xs mt-1">•</span>
                <span className="text-slate-300 text-xs leading-relaxed">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Advice Banner - Compact */}
      <div className="bg-teal-950/30 border border-teal-500/20 rounded-xl p-4 flex items-center gap-3">
        <Brain className="w-5 h-5 text-teal-400 shrink-0" />
        <p className="text-teal-300/90 text-xs leading-relaxed">
          <strong>Dica:</strong> Não tente eliminar seus "Desafios" — eles são o outro lado dos seus "Recursos".
          Use sua <strong>{TRAIT_NAMES[dominantTraitKey]}</strong> para acolher suas dificuldades.
        </p>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-12 animate-fade-in">

      {/* Header - Compact */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white">Análise Corporal</h2>
          <span className="px-2 py-0.5 bg-emerald-500/20 rounded-full text-[9px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            FINALIZADA
          </span>
        </div>
        <button
          onClick={onReset}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold uppercase rounded-lg transition-all"
        >
          Nova Leitura
        </button>
      </div>

      {/* Section: Diagnóstico Geral */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-lg font-bold text-white">Diagnóstico Geral</h3>
        </div>
        {renderOverview()}
      </section>

      {/* Divider */}
      <div className="border-t border-slate-800/40"></div>

      {/* Section: Raio-X Visual */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center">
            <ScanEye className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-lg font-bold text-white">Raio-X Visual</h3>
        </div>
        {renderVisual()}
      </section>

      {/* Divider */}
      <div className="border-t border-slate-800/40"></div>

      {/* Section: Plano de Ação */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-lg font-bold text-white">Plano de Ação</h3>
        </div>
        {renderAction()}
      </section>

    </div>
  );
};

export default ResultsDashboard;