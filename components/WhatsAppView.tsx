import React, { useState, useMemo } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import type { Campaign } from '../types';

type WhatsAppTab = 'history' | 'settings' | 'login' | 'about';

const WhatsAppView: React.FC<CrmStore> = (props) => {
    const [activeTab, setActiveTab] = useState<WhatsAppTab>('history');

    return (
        <div>
            <div className="flex space-x-1 border-b border-gray-200">
                <TabButton
                    label="History"
                    isActive={activeTab === 'history'}
                    onClick={() => setActiveTab('history')}
                />
                <TabButton
                    label="Settings"
                    isActive={activeTab === 'settings'}
                    onClick={() => setActiveTab('settings')}
                />
                <TabButton
                    label="Login"
                    isActive={activeTab === 'login'}
                    onClick={() => setActiveTab('login')}
                />
                <TabButton
                    label="About Mudslide"
                    isActive={activeTab === 'about'}
                    onClick={() => setActiveTab('about')}
                />
            </div>
            <div className="bg-white p-6 rounded-b-lg shadow-md min-h-full">
                {activeTab === 'history' && <HistoryTab {...props} />}
                {activeTab === 'settings' && <SettingsTab {...props} />}
                {activeTab === 'login' && <LoginTab {...props} />}
                {activeTab === 'about' && <AboutTab />}
            </div>
        </div>
    );
};

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-6 py-3 font-semibold text-lg rounded-t-lg transition-colors focus:outline-none ${isActive 
            ? 'bg-white text-brand-orange border-t border-l border-r border-gray-200 -mb-px' 
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
    >
        {label}
    </button>
);


const HistoryTab: React.FC<CrmStore> = ({ campaigns, regions }) => {
    const sentCampaigns = useMemo(() => {
        return campaigns
            .filter(c => c.status === 'Sent')
            .sort((a, b) => (b.sentAt?.getTime() ?? 0) - (a.sentAt?.getTime() ?? 0));
    }, [campaigns]);

    const getTargetDescription = (campaign: Campaign) => {
        if (campaign.target.regionIds.length > 0) {
            return campaign.target.regionIds.map(id => regions.find(r => r.id)?.name).filter(Boolean).join(', ');
        }
        if (campaign.target.storeIds.length > 0) {
            const allStores = regions.flatMap(r => r.stores);
            return allStores.filter(s => campaign.target.storeIds.includes(s.id)).map(s => s.name).join(', ');
        }
        return 'N/A';
    };

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Campaign Sending History</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="py-3 px-4 text-left text-base font-semibold text-gray-600 uppercase tracking-wider">Campaign Name</th>
                            <th className="py-3 px-4 text-left text-base font-semibold text-gray-600 uppercase tracking-wider">Target</th>
                            <th className="py-3 px-4 text-left text-base font-semibold text-gray-600 uppercase tracking-wider">Recipients</th>
                            <th className="py-3 px-4 text-left text-base font-semibold text-gray-600 uppercase tracking-wider">Date Sent</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {sentCampaigns.map(campaign => (
                            <tr key={campaign.id}>
                                <td className="py-4 px-4 whitespace-nowrap text-lg text-gray-900 font-medium">{campaign.name}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-lg text-gray-600">{getTargetDescription(campaign)}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-lg text-gray-600">{campaign.recipientCount}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-lg text-gray-600">{campaign.sentAt?.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {sentCampaigns.length === 0 && (
                    <p className="text-center py-12 text-lg text-gray-500">No campaigns have been sent yet.</p>
                )}
            </div>
        </div>
    );
};

const SettingsTab: React.FC<CrmStore> = ({ 
    whatsAppApiKey, 
    setWhatsAppApiKey, 
    whatsAppApiUrl, 
    setWhatsAppApiUrl, 
    registeredPhoneNumbers,
    addPhoneNumber,
    deletePhoneNumber 
}) => {
    const [apiKey, setApiKey] = useState(whatsAppApiKey);
    const [apiUrl, setApiUrl] = useState(whatsAppApiUrl);
    const [newPhone, setNewPhone] = useState('');
    const [feedback, setFeedback] = useState('');

    const handleSaveApi = () => {
        setWhatsAppApiKey(apiKey);
        setWhatsAppApiUrl(apiUrl);
        setFeedback('API credentials saved successfully!');
        setTimeout(() => setFeedback(''), 3000);
    };

    const handleAddPhone = (e: React.FormEvent) => {
        e.preventDefault();
        if(newPhone.trim()) {
            addPhoneNumber(newPhone.trim());
            setNewPhone('');
        }
    };

    return (
        <div className="space-y-10 max-w-3xl mx-auto">
            <div className="p-6 border rounded-lg shadow-sm bg-gray-50">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">API Configuration</h3>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="api-key" className="block text-base font-medium text-gray-700">WhatsApp API Key</label>
                        <input type="password" id="api-key" value={apiKey} onChange={e => setApiKey(e.target.value)} className="mt-1 block w-full px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-lg" />
                    </div>
                     <div>
                        <label htmlFor="api-url" className="block text-base font-medium text-gray-700">WhatsApp API URL</label>
                        <input type="text" id="api-url" value={apiUrl} onChange={e => setApiUrl(e.target.value)} className="mt-1 block w-full px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-lg" />
                    </div>
                </div>
                <div className="flex justify-end items-center mt-6">
                    {feedback && <p className="text-green-600 mr-4">{feedback}</p>}
                    <button onClick={handleSaveApi} className="bg-brand-orange text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700 text-lg">
                        Save Credentials
                    </button>
                </div>
            </div>
            
            <div className="p-6 border rounded-lg shadow-sm bg-gray-50">
                 <h3 className="text-2xl font-bold text-gray-800 mb-4">Registered Phone Numbers</h3>
                 <form onSubmit={handleAddPhone} className="flex gap-2 mb-4">
                    <input type="tel" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="e.g., +15559876543" className="flex-grow block w-full px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-lg"/>
                    <button type="submit" className="bg-slate-700 text-white px-6 py-2 rounded-lg font-semibold hover:bg-slate-600 text-lg whitespace-nowrap">Add Number</button>
                 </form>
                 <div className="space-y-2">
                     {registeredPhoneNumbers.map(phone => (
                        <div key={phone} className="flex justify-between items-center bg-white p-3 rounded-md border">
                           <p className="text-lg text-gray-800">{phone}</p>
                           <button onClick={() => deletePhoneNumber(phone)} className="text-red-500 hover:text-red-700" title="Delete Number">
                                <TrashIcon />
                           </button>
                        </div>
                     ))}
                     {registeredPhoneNumbers.length === 0 && <p className="text-center py-4 text-gray-500 text-lg">No numbers registered.</p>}
                 </div>
            </div>
        </div>
    );
};

const LoginTab: React.FC<CrmStore> = ({ startMudslideLogin }) => {
    return (
        <div className="space-y-10 max-w-3xl mx-auto">
            <div className="p-6 border rounded-lg shadow-sm bg-gray-50">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Link New Device</h3>
                <p className="text-gray-600 mb-4 text-lg">
                    Use Mudslide to link a new device to your WhatsApp account. This will start the linking process.
                </p>
                <button
                    onClick={startMudslideLogin}
                    className="bg-brand-orange text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700 text-lg flex items-center gap-2 transition-colors"
                >
                    <LinkIcon />
                    Link New Device via Mudslide
                </button>
            </div>

            <div className="p-6 border rounded-lg shadow-sm bg-gray-50">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Linked Devices</h3>
                <div className="space-y-2">
                     <p className="text-center py-4 text-gray-500 text-lg">
                        Device linking is managed via the Mudslide tool. This CRM does not track linked devices.
                    </p>
                </div>
            </div>
        </div>
    );
};


const AboutTab: React.FC = () => {
    return (
        <div className="max-w-4xl mx-auto space-y-6 text-lg text-gray-700">
            <h2 className="text-3xl font-bold text-gray-800 border-b pb-2">About Mudslide</h2>
            <p className="text-xl">
                This CRM utilizes <strong>Mudslide</strong>, a powerful command-line tool, to send WhatsApp messages directly from the terminal. This integration allows for robust, scriptable campaign execution.
            </p>
            <p>
                Mudslide is built on top of the popular <a href="https://github.com/WhiskeySockets/Baileys" target="_blank" rel="noopener noreferrer" className="text-brand-orange font-semibold hover:underline">Baileys WhatsApp API library</a> and requires Node.js to be installed on the machine running the sending script.
            </p>
            <div className="p-6 bg-gray-50 rounded-lg border">
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Key Features</h3>
                <ul className="list-disc list-inside space-y-2">
                    <li>Send single or bulk WhatsApp messages efficiently.</li>
                    <li>Reliable and fast delivery through the Baileys API.</li>
                    <li>Integrates seamlessly into scripts for automated workflows.</li>
                </ul>
            </div>
            <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Example Usage</h3>
                <p>
                    When you click "Send Campaign", the system generates and executes a command similar to the one below for each contact:
                </p>
                <pre className="bg-slate-800 text-white p-4 rounded-lg mt-4 text-base overflow-x-auto">
                    <code>
                        npx mudslide send 12135550104 "Hello Diana Miller! Our Summer Sale is on!"
                    </code>
                </pre>
                <p className="mt-4">
                    The command output modal that appears during sending is a simulation of this process executing on a server.
                </p>
            </div>
        </div>
    );
};

const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;
const LinkIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>;


export default WhatsAppView;