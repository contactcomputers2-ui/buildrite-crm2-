import React, { useEffect, useRef, useMemo } from 'react';
import type { CampaignSendingStatus } from '../types';

interface SendCommandOutputModalProps {
    status: CampaignSendingStatus;
    logs: string[];
    progress: number;
    onClose: () => void;
    onPause: () => void;
    onResume: () => void;
    onCancel: () => void;
}

const SendCommandOutputModal: React.FC<SendCommandOutputModalProps> = ({ status, logs, progress, onPause, onResume, onCancel, onClose }) => {
    const logsEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const { title, isClosable, statusText } = useMemo(() => {
        switch (status) {
            case 'sending':
                return { title: 'Sending Campaign via Mudslide...', isClosable: false, statusText: 'Sending in progress, please wait...' };
            case 'paused':
                return { title: 'Campaign Paused', isClosable: false, statusText: 'Campaign is paused. You can resume or cancel.' };
            case 'waiting':
                return { title: 'Sending Campaign...', isClosable: false, statusText: 'Waiting for next batch...' };
            case 'cancelled':
                return { title: 'Campaign Cancelled', isClosable: true, statusText: '' };
            case 'finished':
                return { title: 'Campaign Sent', isClosable: true, statusText: '' };
            default:
                return { title: '', isClosable: true, statusText: '' };
        }
    }, [status]);

    if (status === 'idle') return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100]">
            <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-3xl m-4 border border-slate-600 flex flex-col" style={{height: '600px'}}>
                <div className="flex justify-between items-center p-4 border-b border-slate-600">
                    <h3 className="text-xl font-bold text-white">{title}</h3>
                </div>
                <div className="p-4 bg-black flex-grow overflow-y-auto font-mono text-sm text-white">
                    {logs.map((log, index) => (
                        <div key={index} className="whitespace-pre-wrap leading-relaxed">
                           {log.startsWith('>') && <span className="text-cyan-400">{log}</span>}
                           {log.startsWith('✔') && <span className="text-green-400">{log}</span>}
                           {log.includes('---') && <span className="text-yellow-400">{log}</span>}
                           {log.startsWith('ERROR:') && <span className="text-red-400">{log}</span>}
                           {(!log.startsWith('>') && !log.startsWith('✔') && !log.startsWith('ERROR:') && !log.includes('---')) && <span className="text-slate-300">{log}</span>}
                        </div>
                    ))}
                    <div ref={logsEndRef} />
                </div>
                <div className="p-4 border-t border-slate-600">
                    <div className="w-full bg-slate-600 rounded-full h-2.5">
                        <div 
                            className={`h-2.5 rounded-full ${status === 'paused' ? 'bg-yellow-500' : 'bg-green-500'}`} 
                            style={{ width: `${progress}%`, transition: 'width 0.2s ease-in-out, background-color 0.3s' }}
                        ></div>
                    </div>
                    <div className="flex justify-end items-center mt-4">
                        {statusText && <p className="text-slate-400 text-sm mr-auto">{statusText}</p>}
                        
                        {status === 'sending' && (
                            <div className="flex gap-2">
                                <button onClick={onPause} className="bg-yellow-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-yellow-700">Pause</button>
                                <button onClick={onCancel} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Cancel</button>
                            </div>
                        )}

                        {status === 'paused' && (
                            <div className="flex gap-2">
                                <button onClick={onResume} className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700">Resume</button>
                                <button onClick={onCancel} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Cancel</button>
                            </div>
                        )}

                        {status === 'waiting' && (
                             <div className="flex gap-2">
                                <button onClick={onCancel} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Cancel</button>
                            </div>
                        )}

                        {isClosable && (
                            <button onClick={onClose} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">
                                Close
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SendCommandOutputModal;