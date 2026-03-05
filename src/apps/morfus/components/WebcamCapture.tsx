import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, X, RotateCcw, Check, AlertCircle } from 'lucide-react';

interface WebcamCaptureProps {
    onCapture: (imageData: { src: string; mime: string; name: string }) => void;
    onClose: () => void;
    photoType: 'face' | 'front' | 'side' | 'back';
}

const SILHOUETTE_GUIDES = {
    face: {
        label: 'ROSTO',
        tip: 'Olhe diretamente para a câmera, expressão neutra e relaxada',
        color: 'amber',
        isCloseup: true
    },
    front: {
        label: 'FRENTE',
        tip: 'Fique de frente para a câmera, braços relaxados ao lado do corpo',
        color: 'emerald',
        isCloseup: false
    },
    side: {
        label: 'PERFIL',
        tip: 'Posicione-se de lado, olhe para frente',
        color: 'cyan',
        isCloseup: false
    },
    back: {
        label: 'COSTAS',
        tip: 'Fique de costas para a câmera, braços relaxados',
        color: 'purple',
        isCloseup: false
    }
};

const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onClose, photoType }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

    const guide = SILHOUETTE_GUIDES[photoType];

    // Start camera
    const startCamera = useCallback(async () => {
        try {
            setError(null);

            // Stop previous stream if exists
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }

            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });

            setStream(mediaStream);

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error('Camera error:', err);
            setError('Não foi possível acessar a câmera. Verifique as permissões do navegador.');
        }
    }, [facingMode, stream]);

    useEffect(() => {
        startCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Toggle camera (front/back for mobile)
    const toggleCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
        startCamera();
    };

    // Capture with countdown
    const startCountdown = () => {
        setCountdown(3);

        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev === null || prev <= 1) {
                    clearInterval(timer);
                    capturePhoto();
                    return null;
                }
                return prev - 1;
            });
        }, 1000);
    };

    // Capture photo
    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // If front camera, flip horizontally
        if (facingMode === 'user') {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }

        ctx.drawImage(video, 0, 0);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedImage(dataUrl);
    };

    // Confirm and send
    const confirmCapture = () => {
        if (!capturedImage) return;

        const matches = capturedImage.match(/^data:(.+);base64,(.+)$/);
        if (matches) {
            onCapture({
                src: capturedImage,
                mime: matches[1],
                name: `webcam_${photoType}_${Date.now()}.jpg`
            });
        }
        onClose();
    };

    // Retake
    const retake = () => {
        setCapturedImage(null);
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
            <div className="relative w-full max-w-3xl bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700">

                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-950">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-${guide.color}-500/20`}>
                            <Camera className={`w-5 h-5 text-${guide.color}-400`} />
                        </div>
                        <div>
                            <h3 className="text-white font-bold">Capturar Foto - {guide.label}</h3>
                            <p className="text-xs text-slate-400">{guide.tip}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                {/* Camera View */}
                <div className="relative aspect-video bg-black">
                    {error ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                            <AlertCircle className="w-16 h-16 text-rose-500 mb-4" />
                            <p className="text-rose-400 font-medium mb-2">Erro de Câmera</p>
                            <p className="text-slate-400 text-sm">{error}</p>
                            <button
                                onClick={startCamera}
                                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
                            >
                                Tentar Novamente
                            </button>
                        </div>
                    ) : capturedImage ? (
                        <img
                            src={capturedImage}
                            alt="Captured"
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                            />

                            {/* Silhouette Guide Overlay */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                {guide.isCloseup ? (
                                    /* Guia para ROSTO - close-up oval */
                                    <div className={`
                                        w-[50%] aspect-[3/4] 
                                        border-2 border-dashed rounded-[50%]
                                        border-amber-500/50
                                        flex items-center justify-center
                                    `}>
                                        {/* Linhas guia para olhos e boca */}
                                        <div className="absolute w-[80%] h-[1px] bg-amber-500/30 top-[35%]" />
                                        <div className="absolute w-[60%] h-[1px] bg-amber-500/30 top-[65%]" />
                                        <span className="text-amber-400/50 text-xs font-medium">Centralize o rosto</span>
                                    </div>
                                ) : (
                                    /* Guia para corpo inteiro */
                                    <div className={`
                                        w-[40%] h-[85%] 
                                        border-2 border-dashed rounded-2xl
                                        ${photoType === 'front' ? 'border-emerald-500/40' : ''}
                                        ${photoType === 'side' ? 'border-cyan-500/40' : ''}
                                        ${photoType === 'back' ? 'border-teal-500/40' : ''}
                                    `}>
                                        {/* Head indicator */}
                                        <div className={`
                                            absolute top-2 left-1/2 -translate-x-1/2 
                                            w-12 h-12 rounded-full border-2 border-dashed
                                            ${photoType === 'front' ? 'border-emerald-500/40' : ''}
                                            ${photoType === 'side' ? 'border-cyan-500/40' : ''}
                                            ${photoType === 'back' ? 'border-teal-500/40' : ''}
                                        `} />
                                    </div>
                                )}
                            </div>

                            {/* Countdown Overlay */}
                            {countdown !== null && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                    <div className="w-32 h-32 rounded-full bg-blue-600 flex items-center justify-center animate-pulse">
                                        <span className="text-6xl font-black text-white">{countdown}</span>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <canvas ref={canvasRef} className="hidden" />
                </div>

                {/* Controls */}
                <div className="p-6 bg-slate-950 border-t border-slate-800">
                    {capturedImage ? (
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={retake}
                                className="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold transition-all"
                            >
                                <RotateCcw className="w-5 h-5" />
                                Tirar Outra
                            </button>
                            <button
                                onClick={confirmCapture}
                                className="flex items-center gap-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all hover:scale-105 shadow-lg shadow-emerald-900/30"
                            >
                                <Check className="w-5 h-5" />
                                Usar Esta Foto
                            </button>
                        </div>
                    ) : (
                        <div className="flex justify-center items-center gap-6">
                            {/* Toggle Camera Button (mobile) */}
                            <button
                                onClick={toggleCamera}
                                className="p-3 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors"
                                title="Alternar câmera"
                            >
                                <RotateCcw className="w-5 h-5 text-slate-400" />
                            </button>

                            {/* Capture Button */}
                            <button
                                onClick={startCountdown}
                                disabled={countdown !== null || !!error}
                                className="relative group disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <div className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-all group-hover:scale-105 group-hover:border-blue-400 group-hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                                    <div className="w-16 h-16 rounded-full bg-white group-hover:bg-blue-500 transition-colors" />
                                </div>
                            </button>

                            {/* Placeholder for symmetry */}
                            <div className="w-11" />
                        </div>
                    )}

                    <p className="text-center text-xs text-slate-500 mt-4">
                        {capturedImage
                            ? 'Verifique se a foto está nítida e centralizada'
                            : 'Clique no botão para iniciar contagem regressiva de 3 segundos'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default WebcamCapture;
