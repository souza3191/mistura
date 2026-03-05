import React from 'react';
import { IconSparkles } from './Icon';

interface LoadingSpinnerProps {
    message: string;
    progress: number;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message, progress }) => {
  return (
    <div className="text-center p-8 flex flex-col items-center justify-center gap-4 text-slate-300">
        <IconSparkles className="w-12 h-12 text-teal-400 animate-pulse" />
        <p className="text-lg font-semibold">{message}</p>
        <div className="w-full bg-slate-700 rounded-full h-2.5 mt-2 overflow-hidden">
            <div 
                className="bg-gradient-to-r from-teal-500 to-cyan-500 h-2.5 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
            ></div>
        </div>
    </div>
  );
};

export default LoadingSpinner;