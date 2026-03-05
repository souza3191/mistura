import React, { useState } from 'react';
import { IconCopy, IconCheck, IconExternalLink } from './Icon';

interface PromptDisplayProps {
  prompt: string;
}

const PromptDisplay: React.FC<PromptDisplayProps> = ({ prompt }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'gemini'>('idle');

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt).then(() => {
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000); // Reset after 2 seconds
    });
  };

  const handleGemini = () => {
      navigator.clipboard.writeText(prompt).then(() => {
          setCopyStatus('gemini');
          window.open('https://aistudio.google.com/multimodal', '_blank');
          setTimeout(() => setCopyStatus('idle'), 2000);
      });
  };

  return (
    <div className="mt-4 p-3 bg-black/30 rounded-lg border border-white/10">
      <div className="flex justify-between items-center mb-2">
        <h5 className="text-sm font-semibold text-slate-400">Prompt Visual</h5>
        <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 text-slate-300 font-semibold py-1 px-2 rounded-md transition-colors duration-200 disabled:opacity-50"
              disabled={copyStatus !== 'idle'}
            >
              {copyStatus === 'copied' ? <IconCheck className="w-3.5 h-3.5 text-green-400" /> : <IconCopy className="w-3.5 h-3.5" />}
              {copyStatus === 'copied' ? 'Copiado!' : 'Copiar'}
            </button>
            <button
              onClick={handleGemini}
              className="flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 text-slate-300 font-semibold py-1 px-2 rounded-md transition-colors duration-200 disabled:opacity-50"
              disabled={copyStatus !== 'idle'}
              title="Copiar prompt e abrir o Gemini AI Studio"
            >
              {copyStatus === 'gemini' ? <IconCheck className="w-3.5 h-3.5 text-green-400" /> : <IconExternalLink className="w-3.5 h-3.5" />}
              {copyStatus === 'gemini' ? 'Copiado!' : 'Copiar e Abrir'}
            </button>
        </div>
      </div>
      <p className="text-xs text-slate-300 bg-black/20 p-2 rounded-md font-mono break-words">
        {prompt}
      </p>
    </div>
  );
};

export default PromptDisplay;