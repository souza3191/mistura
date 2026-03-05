
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { IconXMark, IconArrowPath, IconSparkles, IconTrash, IconType, IconLanguage } from './Icon';
import { editImageWithMask, generateTextLayout } from '../services/apiService';

interface ImageEditorProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newImageUrl: string) => void;
}

type Tool = 'remove' | 'fill' | 'text' | 'ai_text';

interface TextElement {
    id: string;
    text: string;
    x: number;
    y: number;
    font: string;
    size: number;
    color: string;
    align: 'left' | 'center' | 'right';
    weight: 'normal' | 'bold';
    isEditing: boolean;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ imageUrl, isOpen, onClose, onSave }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [activeTool, setActiveTool] = useState<Tool>('remove');
  const [brushSize, setBrushSize] = useState(40);
  const [fillPrompt, setFillPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);

  // Text tool state
  const [textElements, setTextElements] = useState<TextElement[]>([]);
  const [activeTextId, setActiveTextId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<{ id: string, offsetX: number, offsetY: number } | null>(null);
  
  // AI Text tool state
  const [aiText, setAiText] = useState('');
  const [aiTextStyle, setAiTextStyle] = useState('');

  const activeText = textElements.find(t => t.id === activeTextId);

  const drawImage = useCallback((url: string) => {
    const canvas = canvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!canvas || !maskCanvas) return;

    const ctx = canvas.getContext('2d');
    const maskCtx = maskCanvas.getContext('2d');
    if (!ctx || !maskCtx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      maskCanvas.width = img.width;
      maskCanvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
        setHistory([imageUrl]);
        setCurrentImageUrl(imageUrl);
        setTextElements([]);
        drawImage(imageUrl);
    }
  }, [isOpen, imageUrl, drawImage]);
  
  useEffect(() => {
      drawImage(currentImageUrl);
  }, [currentImageUrl, drawImage])

  const getCanvasPosition = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = imageContainerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return { x:0, y:0 };
    const rect = container.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if(activeTool === 'text' || activeTool === 'ai_text') return;
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = maskCanvasRef.current?.getContext('2d');
    if(ctx) {
        ctx.beginPath();
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activeTool === 'text' || activeTool === 'ai_text') return;
    const canvas = maskCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const pos = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };

    const ctx = maskCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 0, 255, 1)';
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };
  
  const clearMask = () => {
      const canvas = maskCanvasRef.current;
      if(canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
  }
  
  const updateHistory = (newUrl: string) => {
      setHistory(prev => [...prev, newUrl]);
      setCurrentImageUrl(newUrl);
  }

  const undoLastEdit = () => {
      if(history.length <= 1) return;
      setHistory(prev => {
          const newHistory = prev.slice(0, -1);
          setCurrentImageUrl(newHistory[newHistory.length - 1]);
          return newHistory;
      });
  }

  const handleApplyAiEdit = async () => {
    const canvas = canvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!canvas || !maskCanvas) return;
    
    const maskCtx = maskCanvas.getContext('2d');
    const maskData = maskCtx?.getImageData(0,0,maskCanvas.width, maskCanvas.height).data;
    let isMaskEmpty = true;
    if(maskData) {
        for (let i = 3; i < maskData.length; i += 4) {
            if (maskData[i] > 0) {
                isMaskEmpty = false;
                break;
            }
        }
    }

    if (isMaskEmpty) {
        alert("Por favor, selecione uma área na imagem com o pincel antes de aplicar.");
        return;
    }
    
    if (activeTool === 'fill' && !fillPrompt.trim()) {
        alert("Por favor, digite o que você quer gerar na área selecionada.");
        return;
    }

    setIsLoading(true);

    try {
        const baseImage = { data: currentImageUrl.split(',')[1], mimeType: currentImageUrl.split(';')[0].split(':')[1] };
        const maskImage = { data: maskCanvas.toDataURL('image/png').split(',')[1], mimeType: 'image/png' };
        
        let prompt = '';
        if (activeTool === 'remove') {
            prompt = 'Remova a área selecionada e preencha-a de forma plausível, mantendo o estilo original da imagem.';
        } else { // fill
            prompt = `Na área selecionada, adicione de forma realista: ${fillPrompt}`;
        }

        const newImageUrl = await editImageWithMask(baseImage, maskImage, prompt);
        updateHistory(newImageUrl);
        clearMask();

    } catch (e) {
        console.error("Failed to apply AI edit:", e);
        alert(`Erro ao editar imagem: ${(e as Error).message}`);
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleApplyAiText = async () => {
    if (!aiText.trim()) {
      alert("Por favor, insira o texto que deseja adicionar.");
      return;
    }
    if (!aiTextStyle.trim()) {
      alert("Por favor, descreva o estilo do texto.");
      return;
    }
    
    setIsLoading(true);
    try {
      const baseImage = { data: currentImageUrl.split(',')[1], mimeType: currentImageUrl.split(';')[0].split(':')[1] };
      
      // Chamada para a nova função que retorna layout em vez de imagem queimada
      const layout = await generateTextLayout(baseImage, { text: aiText, stylePrompt: aiTextStyle });

      const canvas = canvasRef.current;
      if (!canvas) return;

      const newTextElement: TextElement = {
        id: `ai-text-${Date.now()}`,
        text: aiText,
        x: (layout.x_percent / 100) * canvas.width,
        y: (layout.y_percent / 100) * canvas.height,
        color: layout.color_hex,
        font: layout.font_family,
        // Escala básica de tamanho (ajustável pelo usuário depois)
        size: Math.max(20, (canvas.width * 0.05)), 
        align: layout.alignment,
        weight: layout.font_weight,
        isEditing: false
      };

      setTextElements(prev => [...prev, newTextElement]);
      setActiveTextId(newTextElement.id);
      
      setAiText('');
      setAiTextStyle('');
      
      // Alterna automaticamente para a ferramenta de texto para permitir edição imediata
      setActiveTool('text');

    } catch (e) {
      console.error("Failed to apply AI text:", e);
      alert(`Erro ao adicionar texto com IA: ${(e as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };


  // --- Text Tool Functions ---
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (activeTool !== 'text' || isDragging) return;
      const { x, y } = getCanvasPosition(e);
      const newText: TextElement = {
          id: `text-${Date.now()}`,
          text: 'Edite este texto',
          x, y,
          font: 'Sora',
          size: 50,
          color: '#FFFFFF',
          align: 'center',
          weight: 'normal',
          isEditing: true
      };
      setTextElements(prev => [...prev.map(t => ({...t, isEditing: false})), newText]);
      setActiveTextId(newText.id);
  }

  const handleTextChange = (id: string, newText: string) => {
      setTextElements(prev => prev.map(t => t.id === id ? {...t, text: newText} : t));
  }

  const handleTextStyleChange = <K extends keyof TextElement>(prop: K, value: TextElement[K]) => {
      if (!activeTextId) return;
      setTextElements(prev => prev.map(t => t.id === activeTextId ? {...t, [prop]: value} : t));
  }

  const applyTextsToCanvas = () => {
    if (textElements.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    textElements.forEach(t => {
      ctx.font = `${t.weight} ${t.size}px ${t.font}`;
      ctx.fillStyle = t.color;
      ctx.textAlign = t.align;
      ctx.fillText(t.text, t.x, t.y);
    });

    const newImageUrl = canvas.toDataURL('image/png');
    updateHistory(newImageUrl);
    setTextElements([]);
    setActiveTextId(null);
  }
  
  const handleTextMouseDown = (e: React.MouseEvent<HTMLDivElement>, id: string) => {
      // Allow dragging regardless of tool if text exists, but prioritize text tool interaction
      if (activeTool !== 'text' && activeTool !== 'ai_text') return;
      
      e.stopPropagation();
      const {x, y} = getCanvasPosition({ clientX: e.clientX, clientY: e.clientY } as React.MouseEvent<HTMLDivElement>);
      const currentText = textElements.find(t => t.id === id);
      if(currentText) {
          setIsDragging({ id, offsetX: x - currentText.x, offsetY: y - currentText.y });
          setActiveTextId(id);
      }
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      const { x, y } = getCanvasPosition(e);
      setTextElements(prev => prev.map(t => t.id === isDragging.id ? {...t, x: x - isDragging.offsetX, y: y - isDragging.offsetY } : t));
  };
  
  const handleMouseUp = () => setIsDragging(null);

  if (!isOpen) return null;

  const ToolButton = ({ tool, label, Icon }: { tool: Tool, label: string, Icon: React.FC<any> }) => (
    <button
        onClick={() => setActiveTool(tool)}
        title={label}
        className={`w-full flex flex-col items-center justify-center p-2 rounded-lg aspect-square transition-colors ${activeTool === tool ? 'bg-teal-500/30 text-teal-300' : 'hover:bg-white/10'}`}
    >
        <Icon className="w-6 h-6 mb-1" />
        <span className="text-xs font-medium">{label}</span>
    </button>
  );

  const renderOptionsPanel = () => {
    switch (activeTool) {
        case 'remove':
        case 'fill':
            return (
                <div className="space-y-4 animate-fade-in">
                    <h3 className="text-lg font-bold text-slate-200">{activeTool === 'remove' ? 'Remover Objeto' : 'Preenchimento Generativo'}</h3>
                    <p className="text-xs text-slate-400">Pinte sobre a área que deseja modificar. A IA irá preencher o espaço de forma inteligente.</p>
                    <div>
                        <label className="text-sm font-semibold text-slate-400">Tamanho do Pincel: {brushSize}</label>
                        <input type="range" min="10" max="100" value={brushSize} onChange={(e) => setBrushSize(parseInt(e.target.value, 10))} className="w-full" />
                    </div>
                    {activeTool === 'fill' && (
                         <div className="space-y-2">
                            <label htmlFor="fill-prompt" className="text-sm font-semibold text-slate-400">O que gerar na área pintada?</label>
                            <textarea id="fill-prompt" value={fillPrompt} onChange={(e) => setFillPrompt(e.target.value)} rows={3} placeholder="Ex: um gato usando óculos de sol" className="w-full bg-black/20 p-2 rounded-md text-sm border border-white/10" />
                        </div>
                    )}
                     <div className="space-y-2">
                        <button onClick={clearMask} className="w-full flex items-center justify-center gap-2 text-sm bg-white/5 hover:bg-white/10 text-slate-300 font-semibold py-2 px-3 rounded-lg transition-colors">
                            <IconTrash className="w-4 h-4" /> Limpar Máscara
                        </button>
                        <button onClick={handleApplyAiEdit} disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50">
                            {isLoading ? <IconArrowPath className="w-5 h-5 animate-spin" /> : <IconSparkles className="w-5 h-5" />}
                            {isLoading ? 'Aplicando...' : 'Aplicar Edição IA'}
                        </button>
                    </div>
                </div>
            );
        case 'text':
             return (
                 <div className="space-y-4 animate-fade-in">
                    <h3 className="text-lg font-bold text-slate-200">Texto Manual</h3>
                    <p className="text-xs text-slate-400">Clique na imagem para adicionar um novo texto. Selecione um texto para editar suas propriedades aqui.</p>
                    {activeText ? (
                        <>
                            <div>
                                <label className="text-xs font-semibold text-slate-400">Fonte</label>
                                <select value={activeText.font} onChange={e => handleTextStyleChange('font', e.target.value)} className="w-full bg-black/20 p-2 mt-1 rounded-md text-sm border border-white/10">
                                    {['Sora', 'Montserrat', 'Oswald', 'Lobster', 'Bebas Neue', 'Roboto'].map(f => <option key={f} value={f}>{f}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-xs font-semibold text-slate-400">Tamanho</label>
                                    <input type="number" value={activeText.size} onChange={e => handleTextStyleChange('size', parseInt(e.target.value, 10))} className="w-full bg-black/20 p-2 mt-1 rounded-md text-sm border border-white/10" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-400">Cor</label>
                                    <input type="color" value={activeText.color} onChange={e => handleTextStyleChange('color', e.target.value)} className="w-full p-0 mt-1 h-9 rounded-md border-none" />
                                </div>
                            </div>
                             <div>
                                 <label className="text-xs font-semibold text-slate-400">Estilo</label>
                                  <div className="grid grid-cols-2 gap-2 mt-1">
                                     <button onClick={() => handleTextStyleChange('weight', activeText.weight === 'bold' ? 'normal' : 'bold')} className={`p-2 rounded-md text-sm font-medium ${activeText.weight === 'bold' ? 'bg-teal-500/30' : 'bg-black/20'}`}>Negrito</button>
                                     <select value={activeText.align} onChange={e => handleTextStyleChange('align', e.target.value as any)} className="w-full bg-black/20 p-2 rounded-md text-sm border border-white/10">
                                        <option value="left">Esquerda</option>
                                        <option value="center">Centro</option>
                                        <option value="right">Direita</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    ) : <p className="text-sm text-slate-500 text-center py-4">Nenhum texto selecionado.</p>}
                    <div>
                        <button onClick={applyTextsToCanvas} disabled={textElements.length === 0} className="w-full flex items-center justify-center gap-2 text-sm bg-white/5 hover:bg-white/10 text-slate-300 font-semibold py-2 px-3 rounded-lg transition-colors mt-4 disabled:opacity-50">
                            Unir Texto à Imagem
                        </button>
                    </div>
                </div>
            );
        case 'ai_text':
             return (
                <div className="space-y-4 animate-fade-in">
                    <h3 className="text-lg font-bold text-slate-200">Texto com IA</h3>
                    <p className="text-xs text-slate-400">A IA irá gerar uma camada de texto editável posicionada esteticamente na imagem.</p>
                    <div className="space-y-2">
                        <label htmlFor="ai-text" className="text-sm font-semibold text-slate-400">Texto a ser adicionado</label>
                        <input id="ai-text" value={aiText} onChange={e => setAiText(e.target.value)} placeholder="Ex: Promoção de Inverno" className="w-full bg-black/20 p-2 rounded-md text-sm border border-white/10"/>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="ai-text-style" className="text-sm font-semibold text-slate-400">Briefing de Estilo (Opcional)</label>
                        <textarea id="ai-text-style" value={aiTextStyle} onChange={e => setAiTextStyle(e.target.value)} rows={3} placeholder="Ex: fonte dourada, letras grandes, estilo minimalista..." className="w-full bg-black/20 p-2 rounded-md text-sm border border-white/10"/>
                    </div>
                    <button onClick={handleApplyAiText} disabled={isLoading || !aiText.trim()} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50">
                        {isLoading ? <IconArrowPath className="w-5 h-5 animate-spin" /> : <IconSparkles className="w-5 h-5" />}
                        {isLoading ? 'Calculando Layout...' : 'Gerar Texto Editável'}
                    </button>
                </div>
             );
        default:
            return null;
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-lg z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
            <h2 className="text-xl font-bold text-slate-100">Super Editor AI</h2>
            <div className="flex items-center gap-3">
                 <button onClick={() => onSave(currentImageUrl)} className="text-sm bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">Salvar e Fechar</button>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10"><IconXMark className="w-6 h-6 text-slate-400" /></button>
            </div>
        </header>

        <div className="flex-grow flex overflow-hidden">
            <aside className="w-24 bg-black/20 p-2 border-r border-white/10 flex flex-col items-center gap-2">
                <ToolButton tool="remove" label="Remover" Icon={IconTrash} />
                <ToolButton tool="fill" label="Preencher" Icon={IconSparkles} />
                <ToolButton tool="text" label="Texto" Icon={IconType} />
                <ToolButton tool="ai_text" label="IA Texto" Icon={IconLanguage} />
                <div className="mt-auto w-full">
                    <button onClick={undoLastEdit} disabled={history.length <= 1} title="Desfazer" className="w-full flex flex-col items-center justify-center p-2 rounded-lg aspect-square transition-colors hover:bg-white/10 disabled:opacity-50">
                        <IconArrowPath className="w-6 h-6 -scale-x-100" />
                        <span className="text-xs font-medium">Desfazer</span>
                    </button>
                </div>
            </aside>
            
            <section className="w-80 p-4 border-r border-white/10 overflow-y-auto bg-slate-900/50">
                {renderOptionsPanel()}
            </section>

            <main className="flex-1 bg-black/30 flex items-center justify-center p-4 overflow-auto">
                <div 
                    ref={imageContainerRef} 
                    className="relative"
                    onClick={handleCanvasClick}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    <canvas ref={canvasRef} className="rounded-md" style={{ maxWidth: '100%', maxHeight: 'calc(90vh - 120px)', objectFit: 'contain' }} />
                    <canvas
                        ref={maskCanvasRef}
                        className={`absolute top-0 left-0 opacity-50 ${activeTool === 'remove' || activeTool === 'fill' ? 'cursor-crosshair' : 'pointer-events-none'}`}
                        style={{ width: canvasRef.current?.clientWidth, height: canvasRef.current?.clientHeight }}
                        onMouseDown={startDrawing}
                        onMouseUp={stopDrawing}
                        onMouseOut={stopDrawing}
                        onMouseMove={draw}
                    />
                     <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                        {textElements.map(t => (
                            <div
                                key={t.id}
                                className="absolute pointer-events-auto"
                                style={{
                                    left: `${(t.x / (canvasRef.current?.width || 1)) * 100}%`,
                                    top: `${(t.y / (canvasRef.current?.height || 1)) * 100}%`,
                                    transform: `translateX(${t.align === 'center' ? '-50%' : t.align === 'right' ? '-100%' : '0'}) translateY(-50%)`,
                                    fontFamily: t.font,
                                    fontSize: `${t.size * ((canvasRef.current?.getBoundingClientRect().width || 1) / (canvasRef.current?.width || 1))}px`,
                                    color: t.color,
                                    fontWeight: t.weight,
                                    whiteSpace: 'nowrap',
                                    cursor: activeTool === 'text' || activeTool === 'ai_text' ? 'move' : 'default',
                                    border: t.id === activeTextId ? '2px dashed rgba(139, 92, 246, 0.7)' : 'none',
                                    padding: '2px',
                                }}
                                onMouseDown={e => handleTextMouseDown(e, t.id)}
                                onClick={e => e.stopPropagation()}
                            >
                                {t.isEditing ? (
                                    <input
                                        type="text"
                                        value={t.text}
                                        onChange={e => handleTextChange(t.id, e.target.value)}
                                        onBlur={() => setTextElements(p => p.map(txt => txt.id === t.id ? {...txt, isEditing: false} : txt))}
                                        autoFocus
                                        className="bg-transparent border-none outline-none p-0"
                                        style={{ color: t.color, fontFamily: t.font, fontSize: 'inherit', fontWeight: 'inherit', width: '100%', minWidth: '10ch' }}
                                    />
                                ) : (
                                    <span onDoubleClick={() => {
                                        setTextElements(p => p.map(txt => ({...txt, isEditing: txt.id === t.id })))
                                        setActiveTextId(t.id)
                                    }}>
                                        {t.text}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
