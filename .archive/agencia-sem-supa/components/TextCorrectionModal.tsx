import React, { useState } from 'react';
import { IconXMark, IconArrowPath, IconSparkles } from './Icon';

interface TextCorrectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCorrect: (instruction: string) => void;
  isCorrecting: boolean;
  originalText: string;
}

const TextCorrectionModal: React.FC<TextCorrectionModalProps> = ({
  isOpen,
  onClose,
  onCorrect,
  isCorrecting,
  originalText,
}) => {
  const [instruction, setInstruction] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCorrect(instruction);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-lg z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-100">Corrigir Texto com IA</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10">
            <IconXMark className="w-6 h-6 text-slate-400" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
                <label className="text-sm font-semibold text-slate-400">Texto Original Selecionado</label>
                <p className="mt-1 p-2 bg-black/20 text-slate-300 rounded-md text-sm italic">"{originalText}"</p>
            </div>
            <div>
                <label htmlFor="correction-instruction" className="text-sm font-semibold text-slate-300">
                    Instrução para a IA
                </label>
                <textarea
                    id="correction-instruction"
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                    rows={4}
                    placeholder="Ex: Corrija 'vicisoo' para 'vicioso', mantendo o estilo."
                    className="w-full mt-1 bg-black/20 p-2 rounded-md text-sm border border-white/10 focus:ring-1 focus:ring-teal-500"
                    required
                />
            </div>
            <button
                type="submit"
                disabled={isCorrecting || !instruction.trim()}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50"
            >
                {isCorrecting ? <IconArrowPath className="w-5 h-5 animate-spin" /> : <IconSparkles className="w-5 h-5" />}
                {isCorrecting ? 'Corrigindo...' : 'Corrigir Texto'}
            </button>
        </form>
      </div>
    </div>
  );
};

export default TextCorrectionModal;