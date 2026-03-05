import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface DebugError {
    id: string;
    message: string;
    source: string;
    stack?: string;
    timestamp: Date;
    severity: 'error' | 'warning';
    resolved: boolean;
}

interface DebugContextType {
    errors: DebugError[];
    addError: (error: Omit<DebugError, 'id' | 'timestamp' | 'resolved'>) => void;
    clearErrors: () => void;
    resolveError: (id: string) => void;
}

const DebugContext = createContext<DebugContextType | undefined>(undefined);

export const DebugProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [errors, setErrors] = useState<DebugError[]>([]);

    const addError = useCallback((error: Omit<DebugError, 'id' | 'timestamp' | 'resolved'>) => {
        const newError: DebugError = {
            ...error,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date(),
            resolved: false,
        };
        setErrors((prev) => [newError, ...prev].slice(0, 50)); // Keep last 50
    }, []);

    const clearErrors = () => setErrors([]);

    const resolveError = (id: string) => {
        setErrors((prev) => prev.map(err => err.id === id ? { ...err, resolved: true } : err));
    };

    useEffect(() => {
        // Intercept uncaught errors
        const handleError = (event: ErrorEvent) => {
            addError({
                message: event.message,
                source: 'Runtime Error',
                stack: event.error?.stack,
                severity: 'error',
            });
        };

        // Intercept unhandled promise rejections (API calls, etc)
        const handleRejection = (event: PromiseRejectionEvent) => {
            addError({
                message: event.reason?.message || 'Unhandled Promise Rejection',
                source: 'Async/Network',
                stack: event.reason?.stack,
                severity: 'error',
            });
        };

        // Intercept console.error
        const originalConsoleError = console.error;
        console.error = (...args: any[]) => {
            const message = args.map(arg => typeof arg === 'object' ? String(arg) : String(arg)).join(' ');

            // Proteção contra recursão infinita e erros de hooks
            if (message.includes('useState') || message.includes('hooks') || message.includes('Dispatcher')) {
                originalConsoleError.apply(console, args);
                return;
            }

            addError({
                message: message.substring(0, 1000), // Limitar tamanho
                source: 'Console Error',
                severity: 'error',
            });
            originalConsoleError.apply(console, args);
        };

        window.addEventListener('error', handleError);
        window.addEventListener('unhandledrejection', handleRejection);

        return () => {
            console.error = originalConsoleError;
            window.removeEventListener('error', handleError);
            window.removeEventListener('unhandledrejection', handleRejection);
        };
    }, [addError]);

    return (
        <DebugContext.Provider value={{ errors, addError, clearErrors, resolveError }}>
            {children}
        </DebugContext.Provider>
    );
};

export const useDebugAgent = () => {
    const context = useContext(DebugContext);
    if (!context) {
        throw new Error('useDebugAgent must be used within a DebugProvider');
    }
    return context;
};
