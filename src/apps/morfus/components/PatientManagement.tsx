import React, { useState, useMemo } from 'react';
import {
    Search, Filter, Users, UserPlus, Calendar, Phone, MapPin,
    MessageCircle, Trash2, Eye, Sparkles, Camera, FileText,
    X, ChevronDown, Clock, Activity, ArrowLeft, Send
} from 'lucide-react';
import { PatientRecord } from '../types';

interface PatientManagementProps {
    patients: PatientRecord[];
    onBack: () => void;
    onSelectPatient: (patient: PatientRecord) => void;
    onDeletePatient: (id: string) => void;
    onSendAnamnesis: () => void;
}

type FilterStatus = 'all' | 'submitted' | 'analyzed' | 'pending';
type SortBy = 'date' | 'name' | 'status';

export const PatientManagement: React.FC<PatientManagementProps> = ({
    patients,
    onBack,
    onSelectPatient,
    onDeletePatient,
    onSendAnamnesis
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
    const [sortBy, setSortBy] = useState<SortBy>('date');
    const [showFilters, setShowFilters] = useState(false);

    // Filter and sort patients
    const filteredPatients = useMemo(() => {
        let result = [...patients];

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(p => {
                const name = (p.anamnesis?.personal?.name || p.name).toLowerCase();
                const phone = p.anamnesis?.personal?.phone || '';
                const email = p.anamnesis?.personal?.email || '';
                return name.includes(query) || phone.includes(query) || email.includes(query);
            });
        }

        // Status filter
        if (filterStatus !== 'all') {
            result = result.filter(p => {
                if (filterStatus === 'submitted') return p.status === 'submitted';
                if (filterStatus === 'analyzed') return !!p.data?.trgResult;
                if (filterStatus === 'pending') return p.status === 'submitted' && !p.data?.trgResult;
                return true;
            });
        }

        // Sort
        result.sort((a, b) => {
            if (sortBy === 'name') {
                const nameA = (a.anamnesis?.personal?.name || a.name).toLowerCase();
                const nameB = (b.anamnesis?.personal?.name || b.name).toLowerCase();
                return nameA.localeCompare(nameB);
            }
            if (sortBy === 'status') {
                const statusOrder = { submitted: 0, draft: 1, analyzed: 2 };
                return (statusOrder[a.status] || 1) - (statusOrder[b.status] || 1);
            }
            // Default: date (newest first)
            return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        return result;
    }, [patients, searchQuery, filterStatus, sortBy]);

    // Statistics
    const stats = useMemo(() => ({
        total: patients.length,
        new: patients.filter(p => p.status === 'submitted').length,
        analyzed: patients.filter(p => p.data?.trgResult).length,
        withAnamnesis: patients.filter(p => p.anamnesis).length
    }), [patients]);

    const openWhatsApp = (patient: PatientRecord, e: React.MouseEvent) => {
        e.stopPropagation();
        const phone = patient.anamnesis?.personal?.phone;
        if (phone) {
            const formattedPhone = phone.replace(/\D/g, '');
            const name = patient.anamnesis?.personal?.name || patient.name;
            const message = encodeURIComponent(`Olá ${name}!`);
            window.open(`https://wa.me/55${formattedPhone}?text=${message}`, '_blank');
        }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-slate-100">
            {/* Background Effects */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-teal-900/10 rounded-full blur-[100px]"></div>
            </div>

            {/* Header */}
            <header className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-slate-400" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-white flex items-center gap-2">
                                <Users className="w-6 h-6 text-cyan-500" />
                                Gestão de Pacientes
                            </h1>
                            <p className="text-xs text-slate-500">{stats.total} pacientes cadastrados</p>
                        </div>
                    </div>

                    <button
                        onClick={onSendAnamnesis}
                        className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg font-bold transition-colors"
                    >
                        <Send className="w-4 h-4" />
                        Enviar Anamnese
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                                <Users className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-white">{stats.total}</p>
                                <p className="text-xs text-slate-500">Total</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
                                <UserPlus className="w-5 h-5 text-teal-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-white">{stats.new}</p>
                                <p className="text-xs text-slate-500">Novos</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                <Activity className="w-5 h-5 text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-white">{stats.analyzed}</p>
                                <p className="text-xs text-slate-500">Analisados</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-teal-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-white">{stats.withAnamnesis}</p>
                                <p className="text-xs text-slate-500">Com Anamnese</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search Input */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                            <input
                                type="text"
                                placeholder="Buscar por nome, telefone ou email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-700 rounded"
                                >
                                    <X className="w-4 h-4 text-slate-500" />
                                </button>
                            )}
                        </div>

                        {/* Filter Toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-colors ${showFilters || filterStatus !== 'all'
                                ? 'bg-cyan-600 text-white'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                        >
                            <Filter className="w-4 h-4" />
                            Filtros
                            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                        </button>
                    </div>

                    {/* Expanded Filters */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap gap-3 animate-fade-in">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs text-slate-500 font-bold uppercase">Status</label>
                                <div className="flex gap-2">
                                    {[
                                        { value: 'all', label: 'Todos' },
                                        { value: 'submitted', label: 'Novos' },
                                        { value: 'analyzed', label: 'Analisados' },
                                        { value: 'pending', label: 'Pendentes' }
                                    ].map(option => (
                                        <button
                                            key={option.value}
                                            onClick={() => setFilterStatus(option.value as FilterStatus)}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterStatus === option.value
                                                ? 'bg-cyan-600 text-white'
                                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 ml-auto">
                                <label className="text-xs text-slate-500 font-bold uppercase">Ordenar por</label>
                                <div className="flex gap-2">
                                    {[
                                        { value: 'date', label: 'Data' },
                                        { value: 'name', label: 'Nome' },
                                        { value: 'status', label: 'Status' }
                                    ].map(option => (
                                        <button
                                            key={option.value}
                                            onClick={() => setSortBy(option.value as SortBy)}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${sortBy === option.value
                                                ? 'bg-teal-600 text-white'
                                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Count */}
                <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-slate-500">
                        {filteredPatients.length === patients.length
                            ? `Mostrando todos os ${patients.length} pacientes`
                            : `Mostrando ${filteredPatients.length} de ${patients.length} pacientes`
                        }
                    </p>
                </div>

                {/* Patient Grid */}
                {filteredPatients.length === 0 ? (
                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center">
                        <Users className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">
                            {searchQuery ? 'Nenhum paciente encontrado' : 'Nenhum paciente cadastrado'}
                        </h3>
                        <p className="text-slate-500 mb-6">
                            {searchQuery
                                ? 'Tente buscar com outros termos'
                                : 'Envie uma anamnese para começar a cadastrar pacientes'
                            }
                        </p>
                        {!searchQuery && (
                            <button
                                onClick={onSendAnamnesis}
                                className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-xl font-bold transition-colors"
                            >
                                <Send className="w-5 h-5" />
                                Enviar Anamnese
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredPatients.map(patient => {
                            const anamnesis = patient.anamnesis;
                            const name = anamnesis?.personal?.name || patient.name;
                            const phone = anamnesis?.personal?.phone;
                            const email = anamnesis?.personal?.email;
                            const address = anamnesis?.personal?.address;
                            const complaint = anamnesis?.personal?.complaint;
                            const hasAnalysis = !!patient.data?.trgResult;

                            // Get face photo from patient photos (first photo is face)
                            const facePhoto = anamnesis?.photos?.[0] || patient.data?.bodyImages?.[0];

                            return (
                                <div
                                    key={patient.id}
                                    onClick={() => onSelectPatient(patient)}
                                    className="group bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 rounded-2xl cursor-pointer transition-all overflow-hidden"
                                >
                                    {/* Header */}
                                    <div className="p-4 flex items-start gap-4">
                                        {/* Avatar with photo or initial */}
                                        {facePhoto ? (
                                            <img
                                                src={facePhoto}
                                                alt={name}
                                                className="w-14 h-14 rounded-full object-cover flex-shrink-0 border-2 border-cyan-500/30"
                                            />
                                        ) : (
                                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 text-white flex items-center justify-center text-xl font-bold flex-shrink-0">
                                                {name.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-white text-lg truncate group-hover:text-cyan-400 transition-colors">
                                                {name}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                                {patient.status === 'submitted' && (
                                                    <span className="text-[10px] bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded-full border border-teal-500/30 uppercase font-bold">
                                                        Novo
                                                    </span>
                                                )}
                                                {hasAnalysis && (
                                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 uppercase font-bold">
                                                        Analisado
                                                    </span>
                                                )}
                                                {anamnesis && (
                                                    <span className="text-[10px] bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded-full border border-teal-500/30 uppercase font-bold">
                                                        Anamnese
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contact Info */}
                                    <div className="px-4 pb-3 space-y-2">
                                        {phone && (
                                            <div className="flex items-center gap-2 text-sm text-slate-400">
                                                <Phone className="w-4 h-4 text-slate-500" />
                                                <span>{phone}</span>
                                            </div>
                                        )}
                                        {email && (
                                            <div className="flex items-center gap-2 text-sm text-slate-400 truncate">
                                                <span className="text-slate-500">@</span>
                                                <span className="truncate">{email}</span>
                                            </div>
                                        )}
                                        {address && (
                                            <div className="flex items-center gap-2 text-sm text-slate-400">
                                                <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0" />
                                                <span className="truncate">{address}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Complaint Preview */}
                                    {complaint && (
                                        <div className="px-4 pb-3">
                                            <p className="text-xs text-slate-500 line-clamp-2">
                                                <span className="font-bold">Queixa:</span> {complaint}
                                            </p>
                                        </div>
                                    )}

                                    {/* Footer Actions */}
                                    <div className="px-4 py-3 border-t border-slate-700/50 flex items-center justify-between">
                                        <span className="text-xs text-slate-500 flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {patient.date}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            {phone && (
                                                <button
                                                    onClick={(e) => openWhatsApp(patient, e)}
                                                    className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
                                                    title="Abrir WhatsApp"
                                                >
                                                    <MessageCircle className="w-4 h-4 text-white" />
                                                </button>
                                            )}
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onDeletePatient(patient.id); }}
                                                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                                title="Excluir paciente"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

export default PatientManagement;
