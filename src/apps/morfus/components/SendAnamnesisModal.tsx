import React, { useState, useEffect } from 'react';
import { X, Copy, Check, MessageCircle, Mail, QrCode, Link2 } from 'lucide-react';

interface SendAnamnesisModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SendAnamnesisModal: React.FC<SendAnamnesisModalProps> = ({ isOpen, onClose }) => {
    const [copied, setCopied] = useState(false);
    const [qrCodeUrl, setQrCodeUrl] = useState('');

    const patientFormUrl = `${window.location.origin}${window.location.pathname}?view=patient_form`;

    useEffect(() => {
        if (isOpen) {
            // Generate QR Code using a free API
            const encodedUrl = encodeURIComponent(patientFormUrl);
            setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedUrl}&bgcolor=1e293b&color=ffffff`);
        }
    }, [isOpen, patientFormUrl]);

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(patientFormUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleWhatsApp = () => {
        const message = encodeURIComponent(
            `Olá! 👋\n\nPor favor, preencha o formulário de anamnese antes da nossa sessão:\n\n${patientFormUrl}\n\nÉ muito importante para sua avaliação. Obrigado! 🙏`
        );
        window.open(`https://wa.me/?text=${message}`, '_blank');
    };

    const handleEmail = () => {
        const subject = encodeURIComponent('Formulário de Anamnese - Preencher antes da sessão');
        const body = encodeURIComponent(
            `Olá!\n\nPor favor, preencha o formulário de anamnese clicando no link abaixo:\n\n${patientFormUrl}\n\nEste formulário é essencial para sua avaliação terapêutica.\n\nAbraços!`
        );
        window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-cyan-900/30 to-teal-900/30">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Link2 className="w-6 h-6 text-cyan-400" />
                                Enviar Anamnese ao Paciente
                            </h3>
                            <p className="text-slate-400 text-sm mt-1">
                                Escolha como enviar o formulário
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Quick Actions */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={handleWhatsApp}
                            className="flex flex-col items-center gap-3 p-5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 rounded-xl transition-all hover:scale-[1.02] group"
                        >
                            <div className="w-14 h-14 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-500/50 transition-shadow">
                                <MessageCircle className="w-7 h-7 text-white" />
                            </div>
                            <div className="text-center">
                                <span className="text-white font-bold block">WhatsApp</span>
                                <span className="text-emerald-400 text-xs">Enviar mensagem</span>
                            </div>
                        </button>

                        <button
                            onClick={handleEmail}
                            className="flex flex-col items-center gap-3 p-5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 rounded-xl transition-all hover:scale-[1.02] group"
                        >
                            <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
                                <Mail className="w-7 h-7 text-white" />
                            </div>
                            <div className="text-center">
                                <span className="text-white font-bold block">Email</span>
                                <span className="text-blue-400 text-xs">Abrir cliente de email</span>
                            </div>
                        </button>
                    </div>

                    {/* Copy Link */}
                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                        <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-2">
                            Link do Formulário
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                readOnly
                                value={patientFormUrl}
                                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white text-sm font-mono truncate"
                            />
                            <button
                                onClick={handleCopyLink}
                                className={`px-4 py-3 rounded-lg font-bold flex items-center gap-2 transition-all ${copied
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                                    }`}
                            >
                                {copied ? (
                                    <>
                                        <Check className="w-4 h-4" />
                                        Copiado!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-4 h-4" />
                                        Copiar
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* QR Code */}
                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                        <div className="flex items-center gap-2 mb-3">
                            <QrCode className="w-4 h-4 text-slate-400" />
                            <label className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                                QR Code
                            </label>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="bg-slate-900 p-3 rounded-lg border border-slate-700">
                                {qrCodeUrl ? (
                                    <img
                                        src={qrCodeUrl}
                                        alt="QR Code para formulário"
                                        className="w-32 h-32 rounded"
                                    />
                                ) : (
                                    <div className="w-32 h-32 flex items-center justify-center text-slate-500">
                                        Carregando...
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="text-slate-300 text-sm">
                                    O paciente pode escanear este QR Code com o celular para acessar o formulário diretamente.
                                </p>
                                <p className="text-teal-400 text-xs mt-2">
                                    💡 Dica: Mostre na tela durante a sessão ou envie uma captura de tela.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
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

export default SendAnamnesisModal;
