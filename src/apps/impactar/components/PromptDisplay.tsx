
import React, { useState } from 'react';
import { IconCopy, IconCheck, IconExternalLink } from './Icon';

interface PromptDisplayProps {
  prompt: string;
}

const PromptDisplay: React.FC<PromptDisplayProps> = ({ prompt }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'gemini'>('idle');

  const safeCopy = (text: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
          .then(resolve)
          .catch(() => {
            fallbackCopy(text) ? resolve() : reject();
          });
      } else {
        fallbackCopy(text) ? resolve() : reject();
      }
    });
  };

  const fallbackCopy = (text: string): boolean => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    } catch (err) {
      console.error('Fallback copy failed', err);
      return false;
    }
  };

  const handleCopy = () => {
    safeCopy(prompt).then(() => {
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    });
  };

  const handleGemini = () => {
    safeCopy(prompt).then(() => {
      setCopyStatus('gemini');
      window.open('https://lmarena.ai/pt?mode=direct&chat-modality=image', '_blank'); // Atualizado para LM Arena
      setTimeout(() => setCopyStatus('idle'), 2000);
    });
  };

  return (
    <div className="mt-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
      <div className="flex justify-between items-center mb-2">
        <h5 className="text-sm font-semibold text-slate-400">Prompt Visual</h5>
        {/* Botões ocultos conforme solicitação */}
      </div>
      <p className="text-xs text-slate-300 bg-slate-900/50 p-2 rounded-md font-mono break-words">
        {prompt}
      </p>
    </div>
  );
};

export default PromptDisplay;