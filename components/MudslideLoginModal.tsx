import React, { useState, useEffect } from 'react';

interface MudslideLoginModalProps {
    state: 'idle' | 'command' | 'qr' | 'success';
    onClose: () => void;
}

const QR_CODE_SVG = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTAgMjUwIj48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMCAwaDc1djc1SDB6bTE3NSAwaDc1djc1aC03NXpNMCAxNzVoNzV2NzVIMHptMTIuNSAxMi41aDUwdjUwaC01MHptMTc1IDBoNTB2NTBoLTUwem0tMTc1IDEwMGg1MHY1MGgtNTB6bS0xMi41LTIwMGg1MHY1MGgtNTB6bS0xMi41LTI1SDI1djI1SDB6bTE3NSAwaDI1djI1aC0yNXpNMCAxNzVoMjV2MjVIMHptNTAgMzcuNWg1MHYxMi41aC01MHptNjIuNSAwSDEyNXYxMi41aC0xMi41em0yNS0xMi41aDEyLjV2MjVoLTEyLjV6bTEyLjUgMTIuNWgxMi41djEyLjVoLTEyLjV6bS0zNy41LTEyLjVoMTIuNXYzNy41aC0xMi41em0tMTIuNS0yNWgtMTIuNXYxMi41aDEyLjV6bTEyLjUgMHYxMi41aDEyLjVWMTAwem0zNy41LTI1aDEyLjV2MTIuNWgtMTIuNXptMjUgMHYxMi41aDEyLjV2LTEyLjV6bTEyLjUgMTIuNWgtMTIuNXYxMi41aDEyLjV6bS01MCAxMi41aDEyLjV2MTIuNWgtMTIuNXptLTM3LjUtMjVoMTIuNXYyNWgtMTIuNXptLTEyLjUgMHYxMi41aDEyLjV2LTEyLjV6bTI1IDM3LjVoMTIuNXYxMi41aC0xMi41em0xMi41LTI1aDI1djEyLjVoLTI1em0tMTIuNS0xMi41aDEyLjV2MTIuNWgtMTIuNXoiLz48L3N2Zz4=";

const MudslideLoginModal: React.FC<MudslideLoginModalProps> = ({ state, onClose }) => {
    const [scanProgress, setScanProgress] = useState(0);

    useEffect(() => {
        if (state === 'qr') {
            setScanProgress(0);
            const totalDuration = 8000; // 8 seconds, matching the store logic
            const intervalDuration = 80;
            const increments = totalDuration / intervalDuration;
            const step = 100 / increments;

            const intervalId = setInterval(() => {
                setScanProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(intervalId);
                        return 100;
                    }
                    return prev + step;
                });
            }, intervalDuration);

            return () => clearInterval(intervalId);
        }

        if (state === 'success') {
            const timer = setTimeout(() => {
                onClose();
            }, 3000); // Auto-close after 3 seconds
            return () => clearTimeout(timer);
        }
    }, [state, onClose]);
    
    if (state === 'idle') return null;

    const isComplete = state === 'success';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100]">
            <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl m-4 border border-slate-600 flex flex-col" style={{height: '500px'}}>
                <div className="flex justify-between items-center p-4 border-b border-slate-600">
                    <h3 className="text-xl font-bold text-white">
                        Mudslide Login
                    </h3>
                </div>
                
                {state === 'command' && (
                    <div className="p-4 flex-grow font-mono text-sm text-white">
                        <span className="text-cyan-400">&gt; npx mudslide login</span>
                        <div className="mt-4 flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-300 mr-2"></div>
                            <span className="text-slate-300">Initializing...</span>
                        </div>
                    </div>
                )}
                
                {state === 'qr' && (
                    <div className="p-6 flex-grow flex items-center justify-center gap-8">
                        <img src={QR_CODE_SVG} alt="QR Code" className="w-52 h-52 bg-white p-2 rounded-md" />
                        <div className="text-white w-64">
                            <h4 className="text-xl font-bold mb-2">Scan to Link Device</h4>
                            <ol className="list-decimal list-inside space-y-2 text-slate-300">
                                <li>Open WhatsApp on your phone</li>
                                <li>Go to <strong>Settings</strong> &gt; <strong>Linked Devices</strong></li>
                                <li>Tap on <strong>Link a Device</strong></li>
                                <li>Scan this QR code</li>
                            </ol>
                            <div className="mt-6">
                                <span className="text-slate-300">Scanning...</span>
                                <div className="w-full bg-slate-600 rounded-full h-2.5 mt-2">
                                    <div 
                                        className="bg-green-500 h-2.5 rounded-full" 
                                        style={{ width: `${scanProgress}%`, transition: 'width 0.1s linear' }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {state === 'success' && (
                    <div className="p-4 flex-grow font-mono text-sm text-white flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-5xl mb-4">🎉</div>
                            <div className="text-green-400 text-2xl font-bold">✔ Device Linked Successfully!</div>
                            <p className="text-slate-300 mt-2">This window will close automatically.</p>
                        </div>
                    </div>
                )}


                <div className="p-4 border-t border-slate-600">
                    <div className="flex justify-end items-center mt-4">
                        <button 
                            onClick={onClose} 
                            className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700"
                        >
                            {isComplete ? 'Close Now' : 'Cancel'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MudslideLoginModal;