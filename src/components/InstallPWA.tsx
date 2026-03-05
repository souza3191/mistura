import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

export const InstallPWA: React.FC = () => {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [showInstallPrompt, setShowInstallPrompt] = useState(false);

    useEffect(() => {
        const handleBeforeInstallPrompt = (e: any) => {
            // Prevent the mini-infobar from appearing on mobile
            e.preventDefault();
            // Stash the event so it can be triggered later.
            setDeferredPrompt(e);
            // Update UI notify the user they can install the PWA

            // Check if user has dismissed it recently (e.g., in the last 24h)
            const lastDismissed = localStorage.getItem('pwa_install_dismissed');
            if (lastDismissed) {
                const lastDismissedTime = parseInt(lastDismissed, 10);
                const now = Date.now();
                // If dismissed less than 24h ago, don't show
                if (now - lastDismissedTime < 24 * 60 * 60 * 1000) {
                    return;
                }
            }

            setShowInstallPrompt(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        // Check if app is already installed
        // @ts-ignore
        if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
            setShowInstallPrompt(false);
        }

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        // Show the install prompt
        deferredPrompt.prompt();

        // Wait for the user to respond to the prompt
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
            setDeferredPrompt(null);
            setShowInstallPrompt(false);
        } else {
            console.log('User dismissed the install prompt');
        }
    };

    const handleDismiss = () => {
        setShowInstallPrompt(false);
        // Remember dismissal for 24h
        localStorage.setItem('pwa_install_dismissed', Date.now().toString());
    };

    if (!showInstallPrompt) return null;

    return (
        <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-96 animate-fade-in-up">
            <div className="bg-gradient-to-r from-nexus-teal to-nexus-teal-dark rounded-xl shadow-2xl p-4 border border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2.5 rounded-lg backdrop-blur-sm">
                        <Download className="text-white w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">Instalar PRISMA AI</h3>
                        <p className="text-nexus-teal-light text-xs mt-0.5 font-medium">Instale para melhor experiência</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleDismiss}
                        className="p-3 text-white/60 hover:text-white transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                        title="Ignorar por hoje"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <button
                        onClick={handleInstallClick}
                        className="bg-white text-nexus-teal-dark px-4 py-2 rounded-lg text-sm font-bold shadow-lg hover:shadow-xl active:scale-95 transition-all hover:bg-slate-50"
                    >
                        Instalar
                    </button>
                </div>
            </div>
        </div>
    );
};
