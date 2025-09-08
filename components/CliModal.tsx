

import React from 'react';

interface CliModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CliModal: React.FC<CliModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg m-4 border border-gray-200">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-xl font-bold text-gray-900">Mudslide CLI</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div className="bg-blue-50 border border-blue-200 text-blue-800 text-sm rounded-lg p-3 flex items-start">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <div>
                            <h4 className="font-bold">Security Information</h4>
                            <p>For your security, web applications cannot directly open programs like the Command Prompt on your computer. Please use your operating system's standard method to open a command line tool.</p>
                        </div>
                    </div>
                    
                    <div>
                        <h4 className="font-semibold text-gray-800 mb-2">Instructions:</h4>
                        <ol className="list-decimal list-inside space-y-2 text-gray-700">
                            <li>Open Command Prompt by searching for <code className="bg-gray-200 p-1 rounded font-mono">cmd.exe</code>.</li>
                            <li>To see all available commands, type the following and press <kbd className="px-2 py-1.5 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-lg">Enter</kbd>:</li>
                            <li><code className="bg-gray-200 p-1 rounded font-mono">npx mudslide --help</code></li>
                            <li>Below is an example of the prompt for sending a message:</li>
                        </ol>
                        <pre className="bg-slate-800 text-white p-3 rounded-lg text-sm overflow-x-auto font-mono mt-2">
                            <code>
                                C:\Users\User&gt; npx mudslide send +15551234567 "Hello!"
                            </code>
                        </pre>
                    </div>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-b-lg flex justify-end">
                    <button type="button" onClick={onClose} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">
                        Acknowledge
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CliModal;