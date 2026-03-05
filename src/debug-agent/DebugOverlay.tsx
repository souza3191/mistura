import React, { useState } from 'react';
import { useDebugAgent } from './DebugContext';
import { Bug, X, ChevronRight, AlertCircle, Trash2, CheckCircle, Lightbulb } from 'lucide-react';
import { getResolution } from './ErrorResolver';

export const DebugOverlay: React.FC = () => {
    const { errors, clearErrors, resolveError } = useDebugAgent();
    const [isOpen, setIsOpen] = useState(false);
    const [minimized, setMinimized] = useState(false);

    const errorCount = errors.filter(e => !e.resolved).length;

    if (errorCount === 0 && !isOpen) return null;

    return (
        <div
            className="debug-agent-container"
            style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                zIndex: 9999,
                fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
        >
            {/* Floating Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '28px',
                        background: errorCount > 0 ? 'linear-gradient(135deg, #FF4B2B, #FF416C)' : '#2563eb',
                        border: 'none',
                        color: 'white',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.2s',
                        position: 'relative'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                >
                    <Bug size={24} />
                    {errorCount > 0 && (
                        <span style={{
                            position: 'absolute',
                            top: '-5px',
                            right: '-5px',
                            background: '#fff',
                            color: '#FF4B2B',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            width: '20px',
                            height: '20px',
                            borderRadius: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                        }}>
                            {errorCount}
                        </span>
                    )}
                </button>
            )}

            {/* Glassmorphic Panel */}
            {isOpen && (
                <div style={{
                    width: '400px',
                    maxHeight: '600px',
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(16px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                    border: '1px solid rgba(209, 213, 219, 0.3)',
                    borderRadius: '20px',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    {/* Header */}
                    <div style={{
                        padding: '16px',
                        background: 'rgba(255,255,255,0.4)',
                        borderBottom: '1px solid rgba(0,0,0,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                                background: '#2563eb',
                                color: '#fff',
                                padding: '6px',
                                borderRadius: '8px',
                                display: 'flex'
                            }}>
                                <Bug size={18} />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#1f2937' }}>Agente Codex Debug</h3>
                                <span style={{ fontSize: '11px', color: '#6b7280' }}>Monitorando erros em tempo real</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={clearErrors} title="Limpar tudo" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: '4px' }}>
                                <Trash2 size={16} />
                            </button>
                            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: '4px' }}>
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    {/* List */}
                    <div style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                    }}>
                        {errors.length === 0 ? (
                            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9ca3af' }}>
                                <CheckCircle size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
                                <p style={{ margin: 0, fontSize: '14px' }}>Nenhum erro detectado. Tudo limpo!</p>
                            </div>
                        ) : (
                            errors.map((error) => (
                                <div
                                    key={error.id}
                                    style={{
                                        background: error.resolved ? 'rgba(243, 244, 246, 0.5)' : '#fff',
                                        padding: '12px',
                                        borderRadius: '12px',
                                        borderLeft: `4px solid ${error.resolved ? '#9ca3af' : (error.severity === 'error' ? '#ef4444' : '#f59e0b')}`,
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                                        opacity: error.resolved ? 0.7 : 1,
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: error.resolved ? '#9ca3af' : '#ef4444' }}>
                                            {error.source}
                                        </span>
                                        <span style={{ fontSize: '10px', color: '#9ca3af' }}>
                                            {new Date(error.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <p style={{ margin: '4px 0', fontSize: '13px', color: '#374151', fontWeight: 500 }}>
                                        {error.message}
                                    </p>

                                    {!error.resolved && (
                                        <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                                            <button
                                                onClick={() => resolveError(error.id)}
                                                style={{
                                                    fontSize: '11px',
                                                    padding: '4px 10px',
                                                    borderRadius: '6px',
                                                    border: 'none',
                                                    background: '#ecfdf5',
                                                    color: '#059669',
                                                    cursor: 'pointer',
                                                    fontWeight: 600
                                                }}
                                            >
                                                Marcar como resolvido
                                            </button>
                                        </div>
                                    )}

                                    {error.stack && !error.resolved && (
                                        <details style={{ marginTop: '8px' }}>
                                            <summary style={{ fontSize: '11px', cursor: 'pointer', color: '#2563eb', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <AlertCircle size={12} /> Ver Detalhes
                                            </summary>
                                            <pre style={{
                                                marginTop: '8px',
                                                padding: '8px',
                                                background: '#f8fafc',
                                                borderRadius: '6px',
                                                fontSize: '10px',
                                                whiteSpace: 'pre-wrap',
                                                color: '#64748b',
                                                maxHeight: '150px',
                                                overflow: 'auto',
                                                border: '1px solid #e2e8f0'
                                            }}>
                                                {error.stack}
                                            </pre>
                                        </details>
                                    )}

                                    {!error.resolved && getResolution(error.message) && (
                                        <div style={{
                                            marginTop: '10px',
                                            padding: '8px',
                                            background: '#fff7ed',
                                            borderRadius: '8px',
                                            border: '1px solid #fdba74',
                                            display: 'flex',
                                            gap: '8px'
                                        }}>
                                            <Lightbulb size={16} color="#f59e0b" style={{ flexShrink: 0 }} />
                                            <div>
                                                <p style={{ margin: 0, fontSize: '11px', fontWeight: 700, color: '#9a3412' }}>
                                                    Sugestão do Codex:
                                                </p>
                                                <p style={{ margin: 0, fontSize: '11px', color: '#c2410c' }}>
                                                    {getResolution(error.message)?.action}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer / Suggestion */}
                    <div style={{
                        padding: '12px 16px',
                        background: 'rgba(37, 99, 235, 0.05)',
                        borderTop: '1px solid rgba(0,0,0,0.05)',
                        fontSize: '12px',
                        color: '#1e40af'
                    }}>
                        <strong>💡 Dica do Agent:</strong> {errors.length > 0 && !errors[0].resolved
                            ? "Verifique se há variáveis nulas ou erros de rede no seu código."
                            : "Seu código parece estar em conformidade com as melhores práticas."}
                    </div>
                </div>
            )}
        </div>
    );
};
