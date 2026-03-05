import React, { useState, useEffect } from 'react';
import { groqManager } from '../../services/GroqManager';
import { Key, Plus, Trash2, ShieldCheck, Activity, BrainCircuit } from 'lucide-react';

export const GroqSettings: React.FC = () => {
    const [keys, setKeys] = useState(groqManager.getKeys());
    const [newKey, setNewKey] = useState('');
    const [label, setLabel] = useState('');

    const handleUpdate = () => {
        setKeys([...groqManager.getKeys()]);
    };

    const handleAddKey = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newKey.trim()) return;

        groqManager.addKey(newKey.trim(), label || `Chave ${keys.length + 1}`);
        setNewKey('');
        setLabel('');
        handleUpdate();
    };

    const handleDelete = (id: string) => {
        groqManager.removeKey(id);
        handleUpdate();
    };

    return (
        <div className="groq-settings-container" style={{
            maxWidth: '800px',
            margin: '40px auto',
            padding: '30px',
            background: '#ffffff',
            borderRadius: '24px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
            fontFamily: 'Inter, system-ui, sans-serif'
        }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                <div style={{
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    padding: '12px',
                    borderRadius: '16px',
                    color: 'white',
                    display: 'flex'
                }}>
                    <BrainCircuit size={32} />
                </div>
                <div>
                    <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#111827' }}>Configuração Groq</h2>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>Gerencie o pool de chaves para rotação automática.</p>
                </div>
            </div>

            {/* Add Key Form */}
            <form onSubmit={handleAddKey} style={{
                background: '#f9fafb',
                padding: '20px',
                borderRadius: '16px',
                marginBottom: '30px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr auto',
                gap: '12px',
                alignItems: 'end',
                border: '1px solid #f3f4f6'
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>Apelido da Chave</label>
                    <input
                        type="text"
                        placeholder="Ex: Conta Principal"
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px' }}
                    />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>Groq API Key (gsk_...)</label>
                    <input
                        type="password"
                        placeholder="Cole sua chave aqui"
                        value={newKey}
                        onChange={(e) => setNewKey(e.target.value)}
                        style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px' }}
                    />
                </div>
                <button type="submit" style={{
                    background: '#111827',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    height: '42px'
                }}>
                    <Plus size={18} /> Adicionar
                </button>
            </form>

            {/* Keys List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
                    Chaves no Pool ({keys.length})
                </h3>

                {keys.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af', border: '2px dashed #e5e7eb', borderRadius: '16px' }}>
                        Nenhuma chave configurada. Adicione uma acima para começar.
                    </div>
                ) : (
                    keys.map((k) => (
                        <div key={k.id} style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '16px',
                            background: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '12px',
                            transition: 'all 0.2s'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    background: '#ecfdf5',
                                    color: '#059669',
                                    padding: '8px',
                                    borderRadius: '10px'
                                }}>
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '14px', color: '#111827' }}>{k.label}</div>
                                    <div style={{ fontSize: '12px', color: '#6b7280', fontFamily: 'monospace' }}>
                                        {k.key.substring(0, 8)}••••••••{k.key.substring(k.key.length - 4)}
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '10px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600 }}>Usos</div>
                                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#374151', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Activity size={14} /> {k.usageCount}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(k.id)}
                                    style={{
                                        background: '#fef2f2',
                                        color: '#ef4444',
                                        border: 'none',
                                        padding: '8px',
                                        borderRadius: '8px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Info Tip */}
            <div style={{
                marginTop: '30px',
                padding: '15px',
                background: '#eff6ff',
                borderRadius: '12px',
                fontSize: '13px',
                color: '#1e40af',
                display: 'flex',
                gap: '10px'
            }}>
                <Key size={18} style={{ flexShrink: 0 }} />
                <span>
                    <strong>Como funciona:</strong> O sistema usa uma técnica de "Round Robin". Se você tiver 3 chaves, a primeira chamada usará a Chave 1, a segunda a Chave 2, a terceira a Chave 3, e a quarta voltará para a Chave 1.
                </span>
            </div>
        </div>
    );
};
