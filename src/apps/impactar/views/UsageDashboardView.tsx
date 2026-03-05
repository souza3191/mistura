import React, { useState, useEffect } from 'react';
import { getUsageReport, calculateTotalCost, clearUsageLogs } from '../services/usageService';
import { UsageLog, UsageCategory } from '../types';
import { IconArrowPath, IconTrash, IconChartBar, IconImage, IconAlignLeft } from '../components/Icon';
import { Brain, MessageCircle, Camera, Image, FileText, Video, Sparkles, User } from 'lucide-react';

interface UsageDashboardViewProps {
    onBack: () => void;
}

const EXCHANGE_RATE_BRL = 6.0; // Taxa de câmbio estimada para conversão de custos da API (USD -> BRL)

// Configuração das categorias com cores e ícones
const CATEGORY_CONFIG: Record<UsageCategory, { label: string; icon: React.ReactNode; color: string; bgColor: string }> = {
    'chat-mestre-trg': { label: 'Chat Mestre TRG', icon: <Brain className="w-5 h-5" />, color: 'text-teal-400', bgColor: 'bg-teal-500/20' },
    'analise-trg': { label: 'Análise TRG', icon: <Sparkles className="w-5 h-5" />, color: 'text-teal-400', bgColor: 'bg-teal-500/20' },
    'analise-corporal': { label: 'Leitura Corporal', icon: <Camera className="w-5 h-5" />, color: 'text-rose-400', bgColor: 'bg-rose-500/20' },
    'carrossel': { label: 'Carrossel', icon: <Image className="w-5 h-5" />, color: 'text-amber-400', bgColor: 'bg-amber-500/20' },
    'post-unico': { label: 'Post Único', icon: <Image className="w-5 h-5" />, color: 'text-pink-400', bgColor: 'bg-pink-500/20' },
    'retrato': { label: 'Retratos', icon: <User className="w-5 h-5" />, color: 'text-cyan-400', bgColor: 'bg-cyan-500/20' },
    'edicao-imagem': { label: 'Edição de Imagem', icon: <Image className="w-5 h-5" />, color: 'text-cyan-400', bgColor: 'bg-cyan-500/20' },
    'blog': { label: 'Blog Post', icon: <FileText className="w-5 h-5" />, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
    'reel': { label: 'Reels/Vídeo', icon: <Video className="w-5 h-5" />, color: 'text-red-400', bgColor: 'bg-red-500/20' },
    'marketing': { label: 'Marketing', icon: <Sparkles className="w-5 h-5" />, color: 'text-orange-400', bgColor: 'bg-orange-500/20' },
    'sintese-dossie': { label: 'Síntese Dossiê', icon: <FileText className="w-5 h-5" />, color: 'text-gray-400', bgColor: 'bg-gray-500/20' },
    'outro': { label: 'Outros', icon: <Sparkles className="w-5 h-5" />, color: 'text-slate-400', bgColor: 'bg-slate-500/20' },
};

const UsageDashboardView: React.FC<UsageDashboardViewProps> = ({ onBack }) => {
    const [logs, setLogs] = useState<UsageLog[]>([]);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = () => {
        const data = getUsageReport();
        // Sort by date desc
        data.sort((a, b) => b.timestamp - a.timestamp);
        setLogs(data);
    };

    const handleClearLogs = () => {
        if (confirm('Tem certeza que deseja limpar o histórico de custos?')) {
            clearUsageLogs();
            loadLogs();
        }
    };

    // Calculate costs in USD first
    const totalCostUSD = calculateTotalCost(logs);
    const textLogs = logs.filter(l => l.type === 'text');
    const imageLogs = logs.filter(l => l.type === 'image');
    const textCostUSD = calculateTotalCost(textLogs);
    const imageCostUSD = calculateTotalCost(imageLogs);

    // Convert to BRL
    const totalCostBRL = totalCostUSD * EXCHANGE_RATE_BRL;
    const textCostBRL = textCostUSD * EXCHANGE_RATE_BRL;
    const imageCostBRL = imageCostUSD * EXCHANGE_RATE_BRL;

    // Calculate by category
    const categoryStats = Object.keys(CATEGORY_CONFIG).map(cat => {
        const catLogs = logs.filter(l => (l.category || 'outro') === cat);
        const costUSD = calculateTotalCost(catLogs);
        const costBRL = costUSD * EXCHANGE_RATE_BRL;
        return {
            category: cat as UsageCategory,
            logs: catLogs,
            count: catLogs.length,
            costBRL,
            imageCount: catLogs.reduce((acc, l) => acc + (l.imageCount || 0), 0),
            tokenCount: catLogs.reduce((acc, l) => acc + (l.tokens || 0), 0),
        };
    }).filter(s => s.count > 0); // Só mostra categorias com uso

    const formatDate = (ts: number) => new Date(ts).toLocaleString('pt-BR');

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 4
        }).format(value);
    };

    const getCategoryLabel = (cat: string | undefined) => {
        return CATEGORY_CONFIG[cat as UsageCategory]?.label || 'Outro';
    };

    const getCategoryConfig = (cat: string | undefined) => {
        return CATEGORY_CONFIG[cat as UsageCategory] || CATEGORY_CONFIG['outro'];
    };

    return (
        <div className="max-w-6xl mx-auto p-4 sm:p-8 space-y-8 animate-fade-in">
            <header className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100">Custos de API do Aplicativo</h1>
                    <p className="text-slate-400">Monitore o consumo de tokens e geração de imagens por categoria.</p>
                </div>
                <button
                    onClick={onBack}
                    className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                >
                    Voltar ao Dashboard
                </button>
            </header>

            {/* Cards principais */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Card */}
                <div className="bg-[#162233] p-6 rounded-2xl border border-slate-700 shadow-xl flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <IconChartBar className="w-24 h-24 text-white" />
                    </div>
                    <div>
                        <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Custo Total Estimado</p>
                        <h2 className="text-4xl font-bold text-white mt-2">{formatCurrency(totalCostBRL)}</h2>
                    </div>
                    <div className="mt-4 text-xs text-slate-500">
                        Convertido de USD (Cotação aprox. R$ {EXCHANGE_RATE_BRL.toFixed(2)})
                    </div>
                </div>

                {/* Text Breakdown */}
                <div className="bg-[#162233] p-6 rounded-2xl border border-slate-700 shadow-xl flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><IconAlignLeft className="w-6 h-6" /></div>
                        <h3 className="font-bold text-slate-200">Processamento de Texto</h3>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-blue-300">{formatCurrency(textCostBRL)}</p>
                        <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-xl font-bold text-white">{textLogs.length}</span>
                            <span className="text-sm text-slate-400">Operações Realizadas</span>
                        </div>
                    </div>
                    <div className="mt-4 w-full bg-slate-800 rounded-full h-1.5">
                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(textCostBRL / (totalCostBRL || 1)) * 100}%` }}></div>
                    </div>
                </div>

                {/* Image Breakdown */}
                <div className="bg-[#162233] p-6 rounded-2xl border border-slate-700 shadow-xl flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-teal-500/20 rounded-lg text-teal-400"><IconImage className="w-6 h-6" /></div>
                        <h3 className="font-bold text-slate-200">Geração de Imagem</h3>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-teal-300">{formatCurrency(imageCostBRL)}</p>
                        <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-xl font-bold text-white">{imageLogs.length}</span>
                            <span className="text-sm text-slate-400">Imagens Geradas</span>
                        </div>
                    </div>
                    <div className="mt-4 w-full bg-slate-800 rounded-full h-1.5">
                        <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: `${(imageCostBRL / (totalCostBRL || 1)) * 100}%` }}></div>
                    </div>
                </div>
            </div>

            {/* Breakdown por Categoria */}
            {categoryStats.length > 0 && (
                <div className="bg-[#162233] rounded-2xl border border-slate-700 shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-slate-700">
                        <h3 className="text-xl font-bold text-slate-100">Custos por Funcionalidade</h3>
                        <p className="text-sm text-slate-400 mt-1">Veja quanto cada recurso do app está consumindo</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 p-6">
                        {categoryStats.map(stat => {
                            const config = getCategoryConfig(stat.category);
                            return (
                                <div key={stat.category} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                                    <div className={`p-2 ${config.bgColor} rounded-lg inline-flex mb-3`}>
                                        <span className={config.color}>{config.icon}</span>
                                    </div>
                                    <h4 className="text-sm font-bold text-white mb-1">{config.label}</h4>
                                    <p className={`text-lg font-bold ${config.color}`}>{formatCurrency(stat.costBRL)}</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {stat.count} op{stat.count > 1 ? 's' : ''}
                                        {stat.imageCount > 0 && ` • ${stat.imageCount} img`}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Tabela de logs */}
            <div className="bg-[#162233] rounded-2xl border border-slate-700 shadow-xl overflow-hidden">
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-100">Log de Operações Recentes</h3>
                    <div className="flex gap-2">
                        <button onClick={loadLogs} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
                            <IconArrowPath className="w-5 h-5" />
                        </button>
                        <button onClick={handleClearLogs} className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors">
                            <IconTrash className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                        <thead className="bg-slate-900/50 text-slate-400 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-6 py-3">Data</th>
                                <th className="px-6 py-3">Categoria</th>
                                <th className="px-6 py-3">Tipo</th>
                                <th className="px-6 py-3">Modelo</th>
                                <th className="px-6 py-3">Detalhes</th>
                                <th className="px-6 py-3 text-right">Custo (R$)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {logs.length > 0 ? logs.slice(0, 100).map((log) => {
                                const config = getCategoryConfig(log.category);
                                return (
                                    <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-mono text-xs">{formatDate(log.timestamp)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold ${config.bgColor} ${config.color}`}>
                                                {config.icon}
                                                {config.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${log.type === 'image' ? 'bg-teal-900/30 text-teal-300' : 'bg-blue-900/30 text-blue-300'}`}>
                                                {log.type === 'image' ? 'Imagem' : 'Texto'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-mono text-slate-400">{log.model}</td>
                                        <td className="px-6 py-4 text-xs max-w-xs truncate">{log.details}</td>
                                        <td className="px-6 py-4 text-right font-mono text-green-400">{formatCurrency(log.cost * EXCHANGE_RATE_BRL)}</td>
                                    </tr>
                                );
                            }) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                                        Nenhum registro de uso encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UsageDashboardView;