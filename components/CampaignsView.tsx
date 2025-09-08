import React, { useState, useMemo, useEffect } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import { generateCampaignText } from '../services/geminiService';
import type { CampaignTemplate, Campaign, Region, Store, MarketingAsset, Contact, ContactGroup } from '../types';

type CampaignTab = 'campaigns' | 'templates';

const CampaignsView: React.FC<CrmStore> = (props) => {
    const [activeTab, setActiveTab] = useState<CampaignTab>('campaigns');
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-md min-h-full">
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('campaigns')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'campaigns' ? 'border-brand-orange text-brand-orange' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        Campaigns
                    </button>
                    <button
                        onClick={() => setActiveTab('templates')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'templates' ? 'border-brand-orange text-brand-orange' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        Templates
                    </button>
                </nav>
            </div>
            <div className="py-6">
                {activeTab === 'campaigns' ? <CampaignsList {...props} /> : <TemplatesList {...props} />}
            </div>
        </div>
    );
};

const CampaignsList: React.FC<CrmStore> = (props) => {
    const { campaigns, regions, templates, allStores, marketingAssets, getRecipientContacts, addCampaign, updateCampaign, deleteCampaign, unscheduleCampaign, loading, allContacts, contactGroups } = props;
    const [isWizardOpen, setWizardOpen] = useState(false);
    const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
    const [deletingCampaign, setDeletingCampaign] = useState<Campaign | null>(null);

    const handleCreate = () => {
        const newCampaign: Campaign = {
            id: `draft-${Date.now()}`,
            name: '',
            status: 'Draft',
            target: { regionIds: [], storeIds: [], groupIds: [], contactIds: [] },
            templateId: null,
            marketingAssetId: null,
            createdAt: new Date(),
            sentAt: null,
            scheduledAt: null,
            recipientCount: 0,
            masterContactListIds: [],
            sentContactIds: [],
            batchConfig: { enabled: false, size: 100, delay: 1 },
            sendingMethod: 'mudslide',
            sendingAccountIds: [],
        };
        setEditingCampaign(newCampaign);
        setWizardOpen(true);
    };

    const handleEdit = (campaign: Campaign) => {
        setEditingCampaign({
            ...campaign,
            batchConfig: campaign.batchConfig ?? { enabled: false, size: 100, delay: 1 },
        });
        setWizardOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <button
                    onClick={handleCreate}
                    className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center gap-2"
                >
                    <PlusIcon /> New Campaign
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign Name</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipients</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent/Scheduled At</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {campaigns.map(campaign => (
                             <tr key={campaign.id}>
                                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{campaign.name}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">
                                     <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                         campaign.status === 'Sent' ? 'bg-green-100 text-green-800' :
                                         campaign.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
                                         campaign.status === 'In Progress' ? 'bg-purple-100 text-purple-800' :
                                         'bg-yellow-100 text-yellow-800'
                                     }`}>
                                        {campaign.status}
                                    </span>
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">
                                    {campaign.recipientCount > 0 ? campaign.recipientCount : 'N/A'}
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">
                                    {campaign.status === 'Sent' && campaign.sentAt ? campaign.sentAt.toLocaleString() :
                                    campaign.status === 'Scheduled' && campaign.scheduledAt ? `Scheduled: ${new Date(campaign.scheduledAt).toLocaleString()}` : 'N/A'}
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        {(campaign.status === 'Draft' || campaign.status === 'Scheduled') && (
                                             <button onClick={() => handleEdit(campaign)} className="p-1.5 text-gray-500 hover:text-blue-600 bg-gray-100 hover:bg-blue-100 rounded-full transition-colors" title="Edit Campaign Settings">
                                                <PencilIcon />
                                            </button>
                                        )}
                                        {campaign.status === 'Scheduled' && (
                                            <button onClick={() => unscheduleCampaign(campaign.id)} className="px-3 py-1 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">Unschedule</button>
                                        )}
                                        <button onClick={() => setDeletingCampaign(campaign)} className="p-1.5 text-gray-500 hover:text-red-600 bg-gray-100 hover:bg-red-100 rounded-full transition-colors" title="Delete Campaign">
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {campaigns.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No campaigns found. Create your first campaign to get started.</p>
                )}
            </div>
            {isWizardOpen && editingCampaign && <CampaignWizard 
                campaign={editingCampaign}
                onClose={() => setWizardOpen(false)}
                {...props}
            />}
            {deletingCampaign && <ConfirmDeleteCampaignModal campaign={deletingCampaign} deleteCampaign={deleteCampaign} onClose={() => setDeletingCampaign(null)} />}
        </div>
    );
}

const TemplatesList: React.FC<CrmStore> = ({ templates, addCampaignTemplate, editCampaignTemplate, deleteCampaignTemplate }) => {
    const [isAddTemplateModalOpen, setAddTemplateModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<CampaignTemplate | null>(null);
    const [deletingTemplate, setDeletingTemplate] = useState<CampaignTemplate | null>(null);


    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <button
                    onClick={() => setAddTemplateModalOpen(true)}
                    className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center gap-2"
                >
                    <PlusIcon /> New Template
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map(template => (
                    <div key={template.id} className="bg-white p-6 rounded-lg shadow-md flex flex-col group relative border">
                         <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => setEditingTemplate(template)} className="p-1.5 text-gray-500 hover:text-blue-600 bg-gray-100 hover:bg-gray-200 rounded-full" title="Edit Template">
                                <PencilIcon />
                            </button>
                            <button onClick={() => setDeletingTemplate(template)} className="p-1.5 text-gray-500 hover:text-red-600 bg-gray-100 hover:bg-gray-200 rounded-full" title="Delete Template">
                                <TrashIcon />
                            </button>
                        </div>
                        <h3 className="text-lg font-bold text-brand-orange mb-2 pr-16">{template.name}</h3>
                        <p className="text-gray-700 text-sm flex-grow whitespace-pre-wrap">{template.message}</p>
                    </div>
                ))}
            </div>
            {isAddTemplateModalOpen && <AddTemplateModal addCampaignTemplate={addCampaignTemplate} onClose={() => setAddTemplateModalOpen(false)} />}
            {editingTemplate && <EditTemplateModal template={editingTemplate} editCampaignTemplate={editCampaignTemplate} onClose={() => setEditingTemplate(null)} />}
            {deletingTemplate && <ConfirmDeleteTemplateModal template={deletingTemplate} deleteCampaignTemplate={deleteCampaignTemplate} onClose={() => setDeletingTemplate(null)} />}
        </div>
    );
};

// --- WIZARD COMPONENTS --- //

const RunCommandsModal: React.FC<{
    commands: string;
    onClose: () => void;
}> = ({ commands, onClose }) => {
    const [copyButtonText, setCopyButtonText] = useState('Copy All Commands');

    const handleCopy = () => {
        navigator.clipboard.writeText(commands).then(() => {
            setCopyButtonText('Copied!');
            setTimeout(() => setCopyButtonText('Copy All Commands'), 2000);
        }).catch(err => {
            console.error('Failed to copy commands: ', err);
            setCopyButtonText('Failed to copy');
        });
    };

    return (
        <Modal title="Run Campaign Commands" onClose={onClose} size="2xl">
            <div className="space-y-4">
                <p className="text-sm text-gray-600">Your campaign has been marked as 'Sent'. To execute it, copy the commands below and paste them into your local command prompt or terminal.</p>
                <textarea
                    readOnly
                    value={commands}
                    rows={10}
                    className="w-full p-2 font-mono text-xs bg-gray-100 border border-gray-300 rounded-md"
                />
                <div className="flex justify-between items-center pt-4">
                    <button
                        type="button"
                        onClick={handleCopy}
                        className="bg-slate-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-slate-600"
                    >
                        {copyButtonText}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="bg-brand-orange text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700"
                    >
                        Done
                    </button>
                </div>
            </div>
        </Modal>
    );
};

const CampaignWizard: React.FC<CrmStore & { campaign: Campaign; onClose: () => void; }> = (props) => {
    const { campaign, onClose, templates, regions, allStores, marketingAssets, getRecipientContacts, addCampaign, updateCampaign, allContacts, contactGroups, registeredPhoneNumbers, startLocalCampaignSend, startMudslideCampaignSend } = props;
    const [step, setStep] = useState(1);
    const [localCampaign, setLocalCampaign] = useState<Campaign>(campaign);
    const [error, setError] = useState('');
    const [isRunCommandsModalOpen, setRunCommandsModalOpen] = useState(false);
    const [commandsToRun, setCommandsToRun] = useState('');

    // State for scheduling
    const [schedulingEnabled, setSchedulingEnabled] = useState(false);
    const [scheduleDate, setScheduleDate] = useState('');
    const [scheduleTime, setScheduleTime] = useState('');

    useEffect(() => {
        if (campaign.status === 'Scheduled' && campaign.scheduledAt) {
            setSchedulingEnabled(true);
            const d = new Date(campaign.scheduledAt);
            setScheduleDate(d.toISOString().split('T')[0]); // YYYY-MM-DD
            setScheduleTime(d.toTimeString().slice(0, 5)); // HH:MM
        }
    }, [campaign]);

    const isNewDraft = campaign.id.startsWith('draft-');
    
    const recipientCount = useMemo(() => getRecipientContacts(localCampaign).length, [localCampaign, getRecipientContacts]);

    const handleSaveDraft = () => {
        if (isNewDraft) {
            const { id, createdAt, sentAt, recipientCount, status, scheduledAt, sentContactIds, ...campaignData } = localCampaign;
            addCampaign(campaignData);
        } else {
            updateCampaign(localCampaign.id, localCampaign);
        }
        onClose();
    };

    const finalizeCampaign = (): Campaign | null => {
        setError('');
        const masterContactListIds = getRecipientContacts(localCampaign).map(c => c.id);
        if (masterContactListIds.length === 0) {
            setError('This campaign has no recipients. Please go back and select an audience.');
            return null;
        }

        if ((localCampaign.sendingMethod === 'mudslide' || localCampaign.sendingMethod === 'local_runner' || localCampaign.sendingMethod === 'mudslide_direct') && (!localCampaign.sendingAccountIds || localCampaign.sendingAccountIds.length === 0)) {
            setError('Please select at least one sending account to send from.');
            return null;
        }


        const campaignWithRecipients = {
            ...localCampaign,
            masterContactListIds,
            recipientCount: masterContactListIds.length,
        };

        if (isNewDraft) {
            const { id, createdAt, sentAt, recipientCount, status, scheduledAt, sentContactIds, ...campaignData } = campaignWithRecipients;
            return addCampaign(campaignData);
        } else {
            updateCampaign(campaignWithRecipients.id, campaignWithRecipients);
            return campaignWithRecipients;
        }
    };

    const generateCommandsForCampaign = (campaignToGenerate: Campaign): string => {
        const contactsToProcess = getRecipientContacts(campaignToGenerate);
        const selectedTemplate = templates.find(t => t.id === campaignToGenerate.templateId);
        if (!selectedTemplate) return 'Error: Could not find the selected template.';

        const accounts = campaignToGenerate.sendingAccountIds && campaignToGenerate.sendingAccountIds.length > 0
            ? campaignToGenerate.sendingAccountIds
            : [registeredPhoneNumbers[0] || 'default_account'];
        
        const contactsPerAccount = Math.ceil(contactsToProcess.length / accounts.length);
        let commandScript = '';
        
        for (let i = 0; i < accounts.length; i++) {
            const account = accounts[i];
            const startIndex = i * contactsPerAccount;
            const endIndex = startIndex + contactsPerAccount;
            const contactChunk = contactsToProcess.slice(startIndex, endIndex);
            
            if(contactChunk.length > 0) {
                commandScript += `# --- Sending from ${account} (${contactChunk.length} contacts) ---\n`;
                const commands = contactChunk.map(contact => {
                    const message = selectedTemplate.message.replace(/{{name}}/g, contact.name);
                    const escapedMessage = message.replace(/"/g, '""'); 
                    return `npx mudslide send ${contact.phone} "${escapedMessage}"`;
                }).join('\n');
                commandScript += commands + '\n\n';
            }
        }
        return commandScript.trim();
    };
    
    const handleGenerateCommands = () => {
        const savedCampaign = finalizeCampaign();
        if (savedCampaign) {
            const finalCampaignState: Campaign = {
                ...savedCampaign,
                status: 'Sent',
                sentAt: new Date(),
                recipientCount: savedCampaign.masterContactListIds.length,
                sentContactIds: savedCampaign.masterContactListIds,
            };

            updateCampaign(savedCampaign.id, {
                status: 'Sent',
                sentAt: finalCampaignState.sentAt,
                recipientCount: finalCampaignState.recipientCount,
                sentContactIds: finalCampaignState.sentContactIds,
            });
            
            const generatedCommands = generateCommandsForCampaign(finalCampaignState);
            setCommandsToRun(generatedCommands);
            setRunCommandsModalOpen(true);
        }
    };

    const handleStartLocalSend = () => {
        const savedCampaign = finalizeCampaign();
        if(savedCampaign) {
            startLocalCampaignSend(savedCampaign);
            onClose();
        }
    };

    const handleStartMudslideSend = () => {
        const savedCampaign = finalizeCampaign();
        if(savedCampaign) {
            startMudslideCampaignSend(savedCampaign);
            onClose();
        }
    };

    const handleScheduleCampaign = () => {
        if (!scheduleDate || !scheduleTime) {
            setError('Please select both a date and time to schedule the campaign.');
            return;
        }
        const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
        if (scheduledDateTime <= new Date()) {
            setError('The scheduled time must be in the future.');
            return;
        }

        const savedCampaign = finalizeCampaign();
        if (savedCampaign) {
            updateCampaign(savedCampaign.id, {
                status: 'Scheduled',
                scheduledAt: scheduledDateTime,
            });
            onClose();
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1: return <WizardStep1 campaign={localCampaign} setCampaign={setLocalCampaign} setStep={setStep} />;
            case 2: return <WizardStep2 campaign={localCampaign} setCampaign={setLocalCampaign} setStep={setStep} regions={regions} allContacts={allContacts} contactGroups={contactGroups} recipientCount={recipientCount} />;
            case 3: return <WizardStep3 campaign={localCampaign} setCampaign={setLocalCampaign} setStep={setStep} templates={templates} marketingAssets={marketingAssets} allStores={allStores} />;
            case 4: return <WizardStep4 
                            campaign={localCampaign} 
                            setCampaign={setLocalCampaign} 
                            setStep={setStep} 
                            templates={templates} 
                            regions={regions} 
                            allStores={allStores} 
                            contactGroups={contactGroups} 
                            recipientCount={recipientCount} 
                            error={error} 
                            marketingAssets={marketingAssets} 
                            onGenerateCommands={handleGenerateCommands} 
                            onStartLocalSend={handleStartLocalSend}
                            onStartMudslideSend={handleStartMudslideSend}
                            registeredPhoneNumbers={registeredPhoneNumbers}
                            schedulingEnabled={schedulingEnabled}
                            setSchedulingEnabled={setSchedulingEnabled}
                            scheduleDate={scheduleDate}
                            setScheduleDate={setScheduleDate}
                            scheduleTime={scheduleTime}
                            setScheduleTime={setScheduleTime}
                            onScheduleCampaign={handleScheduleCampaign}
                           />;
            default: return null;
        }
    };
    
    return (
       <>
            <Modal title="Campaign Setup" onClose={onClose} size="3xl">
                <div className="p-4">
                    <div className="mb-8">
                        <ol className="flex items-center w-full">
                            <li className={`flex w-full items-center ${step >= 2 ? 'text-brand-orange' : 'text-gray-500'} after:content-[''] after:w-full after:h-1 after:border-b ${step >= 2 ? 'after:border-brand-orange' : 'after:border-gray-200'} after:border-4 after:inline-block`}>
                                <span className={`flex items-center justify-center w-10 h-10 ${step >= 1 ? 'bg-brand-orange' : 'bg-gray-200'} rounded-full lg:h-12 lg:w-12 shrink-0`}><span className={step >= 1 ? 'text-white' : ''}>1</span></span>
                            </li>
                            <li className={`flex w-full items-center ${step >= 3 ? 'text-brand-orange' : 'text-gray-500'} after:content-[''] after:w-full after:h-1 after:border-b ${step >= 3 ? 'after:border-brand-orange' : 'after:border-gray-200'} after:border-4 after:inline-block`}>
                                <span className={`flex items-center justify-center w-10 h-10 ${step >= 2 ? 'bg-brand-orange' : 'bg-gray-200'} rounded-full lg:h-12 lg:w-12 shrink-0`}><span className={step >= 2 ? 'text-white' : ''}>2</span></span>
                            </li>
                            <li className={`flex w-full items-center ${step >= 4 ? 'text-brand-orange' : 'text-gray-500'} after:content-[''] after:w-full after:h-1 after:border-b ${step >= 4 ? 'after:border-brand-orange' : 'after:border-gray-200'} after:border-4 after:inline-block`}>
                                <span className={`flex items-center justify-center w-10 h-10 ${step >= 3 ? 'bg-brand-orange' : 'bg-gray-200'} rounded-full lg:h-12 lg:w-12 shrink-0`}><span className={step >= 3 ? 'text-white' : ''}>3</span></span>
                            </li>
                            <li className="flex items-center">
                                <span className={`flex items-center justify-center w-10 h-10 ${step >= 4 ? 'bg-brand-orange' : 'bg-gray-200'} rounded-full lg:h-12 lg:w-12 shrink-0`}><span className={step >= 4 ? 'text-white' : ''}>4</span></span>
                            </li>
                        </ol>
                    </div>
                    {renderStep()}
                    <div className="flex justify-start items-center pt-8 border-t mt-8">
                        <button type="button" onClick={handleSaveDraft} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">
                            Save as Draft & Close
                        </button>
                    </div>
                </div>
            </Modal>
            {isRunCommandsModalOpen && (
                <RunCommandsModal
                    commands={commandsToRun}
                    onClose={() => {
                        setRunCommandsModalOpen(false);
                        onClose(); // Close the wizard as well
                    }}
                />
            )}
        </>
    );
};

const WizardStep1 = ({ campaign, setCampaign, setStep }: { campaign: Campaign, setCampaign: (c: Campaign) => void, setStep: (n: number) => void}) => {
    const canProceed = campaign.name.trim().length > 0;
    return (
        <div>
            <h3 className="text-xl font-bold mb-4">Campaign Details</h3>
            <label htmlFor="campaign-name" className="block text-sm font-medium text-gray-700">Campaign Name</label>
            <input type="text" id="campaign-name" value={campaign.name} onChange={e => setCampaign({...campaign, name: e.target.value})} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md" autoFocus />
            <div className="flex justify-end mt-6">
                <button onClick={() => setStep(2)} disabled={!canProceed} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 disabled:bg-orange-300">Next</button>
            </div>
        </div>
    );
};

const WizardStep2 = ({ campaign, setCampaign, setStep, regions, allContacts, contactGroups, recipientCount }: { campaign: Campaign, setCampaign: (c: Campaign) => void, setStep: (n: number) => void, regions: Region[], allContacts: Contact[], contactGroups: ContactGroup[], recipientCount: number }) => {
    const [openSections, setOpenSections] = useState<Set<string>>(() => {
        const { target } = campaign;
        const sections = new Set<string>();
        if (target.regionIds.length > 0 || target.storeIds.length > 0) sections.add('location');
        if (target.groupIds.length > 0) sections.add('group');
        if (target.contactIds.length > 0) sections.add('individual');
        // If no target is set, default to opening location
        if (sections.size === 0) sections.add('location');
        return sections;
    });

    const toggleSection = (section: string) => {
        setOpenSections(prev => {
            const newSet = new Set(prev);
            if (newSet.has(section)) {
                newSet.delete(section);
            } else {
                newSet.add(section);
            }
            return newSet;
        });
    };

    const { target } = campaign;

    const locationSummary = useMemo(() => {
        const regionCount = target.regionIds.length;
        const storeCount = target.storeIds.length;
        const parts: string[] = [];
        if (regionCount > 0) parts.push(`${regionCount} Region${regionCount > 1 ? 's' : ''}`);
        if (storeCount > 0) parts.push(`${storeCount} Store${storeCount > 1 ? 's' : ''}`);
        return parts.join(', ');
    }, [target.regionIds, target.storeIds]);

    const groupSummary = useMemo(() => {
        const groupCount = target.groupIds.length;
        if (groupCount === 0) return '';
        return `${groupCount} Group${groupCount > 1 ? 's' : ''}`;
    }, [target.groupIds]);

    const individualSummary = useMemo(() => {
        const contactCount = target.contactIds.length;
        if (contactCount === 0) return '';
        return `${contactCount} Contact${contactCount > 1 ? 's' : ''}`;
    }, [target.contactIds]);

    const handleRegionChange = (regionId: string, checked: boolean) => {
        const newRegionIds = checked ? [...campaign.target.regionIds, regionId] : campaign.target.regionIds.filter(id => id !== regionId);
        setCampaign({ ...campaign, target: { ...campaign.target, regionIds: newRegionIds }});
    };
    const handleStoreChange = (storeId: string, checked: boolean) => {
        const newStoreIds = checked ? [...campaign.target.storeIds, storeId] : campaign.target.storeIds.filter(id => id !== storeId);
        setCampaign({ ...campaign, target: { ...campaign.target, storeIds: newStoreIds }});
    };
    const handleGroupChange = (groupId: string, checked: boolean) => {
        const newGroupIds = checked ? [...campaign.target.groupIds, groupId] : campaign.target.groupIds.filter(id => id !== groupId);
        setCampaign({ ...campaign, target: { ...campaign.target, groupIds: newGroupIds } });
    };
    const handleContactChange = (contactId: string, checked: boolean) => {
        const newContactIds = checked ? [...campaign.target.contactIds, contactId] : campaign.target.contactIds.filter(id => id !== contactId);
        setCampaign({ ...campaign, target: { ...campaign.target, contactIds: newContactIds } });
    };

    const [searchTerm, setSearchTerm] = useState('');
    const filteredContacts = useMemo(() => {
        if (!searchTerm) return allContacts;
        return allContacts.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [searchTerm, allContacts]);


    const canProceed = recipientCount > 0;
    const batchConfig = campaign.batchConfig ?? { enabled: false, size: 10, delay: 1 };

    const handleBatchConfigChange = (key: 'size' | 'delay', value: string) => {
        const numValue = parseInt(value, 10);
        const currentConfig = campaign.batchConfig ?? { enabled: false, size: 10, delay: 1 };
        setCampaign({ ...campaign, batchConfig: { ...currentConfig, [key]: numValue > 0 ? numValue : 1 } });
    };
    
    const renderLocationSelector = () => (
        <div className="space-y-4 pr-2">
            {regions.map(region => (
                <div key={region.id} className="p-3 border rounded-md">
                    <label className="flex items-center font-semibold"><input type="checkbox" checked={campaign.target.regionIds.includes(region.id)} onChange={(e) => handleRegionChange(region.id, e.target.checked)} className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange" /><span className="ml-2">{region.name} ({region.stores.reduce((sum, s) => sum + s.contacts.length, 0)} contacts)</span></label>
                    <div className="pl-6 mt-2 space-y-1">{region.stores.map(store => (<label key={store.id} className="flex items-center text-sm"><input type="checkbox" checked={campaign.target.storeIds.includes(store.id) || campaign.target.regionIds.includes(region.id)} disabled={campaign.target.regionIds.includes(region.id)} onChange={(e) => handleStoreChange(store.id, e.target.checked)} className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange"/><span className="ml-2">{store.name} ({store.contacts.length} contacts)</span></label>))}</div>
                </div>
            ))}
        </div>
    );
    
    const renderGroupSelector = () => {
        const [groupSearchTerm, setGroupSearchTerm] = useState('');
        const filteredGroups = useMemo(() => {
            if (!groupSearchTerm) return contactGroups;
            return contactGroups.filter(g => g.name.toLowerCase().includes(groupSearchTerm.toLowerCase()));
        }, [groupSearchTerm, contactGroups]);

        return (
            <div className="flex flex-col">
                <input type="text" placeholder="Search groups..." value={groupSearchTerm} onChange={e => setGroupSearchTerm(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md mb-2" />
                <div className="overflow-y-auto max-h-60 pr-2">
                    {filteredGroups.map(group => (
                        <label key={group.id} className="flex items-center p-3 border-b last:border-b-0 rounded-md cursor-pointer hover:bg-gray-50"><input type="checkbox" checked={campaign.target.groupIds.includes(group.id)} onChange={(e) => handleGroupChange(group.id, e.target.checked)} className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange" /><span className="ml-3 font-medium">{group.name}</span><span className="ml-auto text-sm text-gray-500">{group.contactIds.length} contacts</span></label>
                    ))}
                    {contactGroups.length === 0 && <p className="text-center text-gray-500 py-4">No contact groups found. Create one in the Contact Groups view.</p>}
                </div>
            </div>
        );
    };

    const renderIndividualSelector = () => (
        <div className="flex flex-col pr-2">
            <input type="text" placeholder="Search contacts..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md mb-2" />
            <div className="overflow-y-auto max-h-60">
                {filteredContacts.map(contact => (
                    <label key={contact.id} className="flex items-center p-2 rounded-md hover:bg-gray-50"><input type="checkbox" checked={campaign.target.contactIds.includes(contact.id)} onChange={(e) => handleContactChange(contact.id, e.target.checked)} className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange" /><span className="ml-3 text-sm font-medium">{contact.name}</span></label>
                ))}
            </div>
        </div>
    );
    
    const AccordionSection: React.FC<{title: string; sectionId: string; summary?: string; children: React.ReactNode}> = ({ title, sectionId, summary, children }) => (
        <div className="border rounded-md bg-white shadow-sm">
            <button type="button" onClick={() => toggleSection(sectionId)} className="w-full flex justify-between items-center p-3 font-semibold text-gray-700 hover:bg-gray-50 rounded-md">
                <div className="flex items-center gap-2">
                    <span className="text-gray-800">{title}</span>
                    {summary && !openSections.has(sectionId) && (
                        <span className="text-sm font-medium text-brand-orange bg-orange-100 px-2.5 py-0.5 rounded-full">
                            {summary}
                        </span>
                    )}
                </div>
                <ChevronDownIcon className={openSections.has(sectionId) ? 'rotate-180' : ''} />
            </button>
            {openSections.has(sectionId) && (
                <div className="p-3 border-t max-h-72 overflow-y-auto">
                    {children}
                </div>
            )}
        </div>
    );


    return (
        <div>
             <h3 className="text-xl font-bold mb-4">Select Audience ({recipientCount} contacts)</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <AccordionSection title="By Location" sectionId="location" summary={locationSummary}>{renderLocationSelector()}</AccordionSection>
                   <AccordionSection title="By Contact Group" sectionId="group" summary={groupSummary}>{renderGroupSelector()}</AccordionSection>
                   <AccordionSection title="By Individual Contact" sectionId="individual" summary={individualSummary}>{renderIndividualSelector()}</AccordionSection>
                </div>
                <div className="p-4 border rounded-md bg-gray-50">
                    <h4 className="font-semibold text-gray-800 mb-3">Sending Options</h4>
                    <div className="space-y-4">
                        <label className="flex items-center cursor-pointer"><input type="checkbox" checked={batchConfig.enabled} onChange={e => setCampaign({...campaign, batchConfig: {...batchConfig, enabled: e.target.checked}})} className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange" /><span className="ml-2 text-sm font-medium text-gray-700">Send in batches</span></label>
                        <div className={`pl-6 space-y-4 transition-opacity duration-300 ${batchConfig.enabled ? 'opacity-100' : 'opacity-50'}`}>
                            <p className="text-xs text-gray-500 -mt-2">Split the campaign into smaller batches to control the sending rate.</p>
                            <div><label htmlFor="batch-size" className="block text-sm font-medium text-gray-700">Messages per batch</label><input type="number" id="batch-size" value={batchConfig.size} onChange={e => handleBatchConfigChange('size', e.target.value)} disabled={!batchConfig.enabled} min="1" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed" /></div>
                            <div><label htmlFor="batch-delay" className="block text-sm font-medium text-gray-700">Wait time between batches</label><div className="mt-1 flex items-center"><input type="number" id="batch-delay" value={batchConfig.delay} onChange={e => handleBatchConfigChange('delay', e.target.value)} disabled={!batchConfig.enabled} min="1" className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed" /><span className={`ml-2 text-sm font-medium ${batchConfig.enabled ? 'text-gray-700' : 'text-gray-400'}`}>minutes</span></div></div>
                        </div>
                    </div>
                </div>
             </div>
             <div className="flex justify-between mt-6">
                <button onClick={() => setStep(1)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300">Previous</button>
                <button onClick={() => setStep(3)} disabled={!canProceed} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 disabled:bg-orange-300">Next</button>
            </div>
        </div>
    )
};

const WizardStep3 = ({ campaign, setCampaign, setStep, templates, allStores, marketingAssets }: { campaign: Campaign, setCampaign: (c: Campaign) => void, setStep: (n: number) => void, templates: CampaignTemplate[], allStores: Store[], marketingAssets: MarketingAsset[] }) => {
    const [isMediaModalOpen, setMediaModalOpen] = useState(false);
    
    const selectedAsset = marketingAssets.find(a => a.id === campaign.marketingAssetId);
    const canProceed = !!campaign.templateId;

    const handleSelectMedia = (assetId: string) => setCampaign({ ...campaign, marketingAssetId: assetId });
    const handleRemoveMedia = () => setCampaign({ ...campaign, marketingAssetId: null });

    return (
        <div>
            {isMediaModalOpen && <SelectMediaModal allStores={allStores} marketingAssets={marketingAssets} onSelect={handleSelectMedia} onClose={() => setMediaModalOpen(false)} />}
            <h3 className="text-xl font-bold mb-4">Compose Message</h3>
            <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                    <h4 className="font-semibold text-gray-800">1. Choose a Message Template</h4>
                    <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-2 border rounded-md p-2">
                        {templates.map(t => (
                            <div key={t.id} onClick={() => setCampaign({...campaign, templateId: t.id})} className={`p-3 border-2 rounded-md cursor-pointer ${campaign.templateId === t.id ? 'border-brand-orange bg-orange-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                                <p className="font-semibold">{t.name}</p>
                                <p className="text-xs text-gray-600 mt-1 truncate">{t.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="space-y-3">
                    <h4 className="font-semibold text-gray-800">2. Add Media (Optional)</h4>
                    {selectedAsset ? (
                         <div className="p-3 border-2 border-brand-orange bg-orange-50 rounded-md flex items-center justify-between">
                            <div className="flex items-center gap-3"><div className="w-8 h-8 flex-shrink-0"><FileIcon type={selectedAsset.type} /></div><p className="text-sm font-semibold">{selectedAsset.name}</p></div>
                            <button onClick={handleRemoveMedia} className="p-1 text-gray-500 hover:text-red-600 rounded-full" title="Remove media"><TrashIcon /></button>
                         </div>
                    ) : (
                        <button onClick={() => setMediaModalOpen(true)} className="w-full h-full p-6 border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center text-gray-500 hover:border-brand-orange hover:text-brand-orange transition-colors">
                            <MediaIcon /><span className="mt-1 text-sm font-semibold">Add Media</span>
                        </button>
                    )}
                </div>
            </div>
            <div className="flex justify-between mt-6">
                <button onClick={() => setStep(2)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300">Previous</button>
                <button onClick={() => setStep(4)} disabled={!canProceed} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 disabled:bg-orange-300">Next</button>
            </div>
        </div>
    );
};

const WizardStep4 = ({ campaign, setCampaign, setStep, templates, regions, allStores, contactGroups, recipientCount, error, marketingAssets, onGenerateCommands, onStartLocalSend, onStartMudslideSend, registeredPhoneNumbers, schedulingEnabled, setSchedulingEnabled, scheduleDate, setScheduleDate, scheduleTime, setScheduleTime, onScheduleCampaign }: { 
    campaign: Campaign, setCampaign: (c: Campaign) => void, setStep: (n: number) => void, templates: CampaignTemplate[], regions: Region[], allStores: Store[], contactGroups: ContactGroup[], recipientCount: number, error: string, marketingAssets: MarketingAsset[], onGenerateCommands: () => void, onStartLocalSend: () => void, onStartMudslideSend: () => void, registeredPhoneNumbers: string[], schedulingEnabled: boolean, setSchedulingEnabled: (b: boolean) => void, scheduleDate: string, setScheduleDate: (d: string) => void, scheduleTime: string, setScheduleTime: (t: string) => void, onScheduleCampaign: () => void
}) => {
    const selectedTemplate = templates.find(t => t.id === campaign.templateId);
    const selectedAsset = marketingAssets.find(a => a.id === campaign.marketingAssetId);
    
    const getTargetAudienceDescription = () => {
        const { target } = campaign;
        const descriptions: string[] = [];
        
        const targetRegions = regions.filter(r => target.regionIds.includes(r.id)).map(r => r.name);
        const targetStores = allStores.filter(s => target.storeIds.includes(s.id) && !target.regionIds.includes(s.regionId)).map(s => s.name);
        
        if (targetRegions.length > 0) descriptions.push(`Regions: ${targetRegions.join(', ')}`);
        if (targetStores.length > 0) descriptions.push(`Stores: ${targetStores.join(', ')}`);
        if (target.groupIds.length > 0) {
            const groupNames = target.groupIds.map(id => contactGroups.find(g => g.id === id)?.name).filter(Boolean).join(', ');
            if(groupNames) descriptions.push(`Groups: ${groupNames}`);
        }
        if (target.contactIds.length > 0) descriptions.push(`${target.contactIds.length} individuals`);
    
        if (descriptions.length === 0) return "No audience selected";
        return descriptions.join('; ');
    };

    const handleAccountSelection = (phone: string, checked: boolean) => {
        const currentIds = campaign.sendingAccountIds || [];
        const newIds = checked ? [...currentIds, phone] : currentIds.filter(id => id !== phone);
        setCampaign({ ...campaign, sendingAccountIds: newIds });
    };

    const batchConfig = campaign.batchConfig ?? { enabled: false, size: 10, delay: 1 };
    
    return (
        <div>
            <h3 className="text-xl font-bold mb-4">Review & Send</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4 text-sm text-gray-700 bg-gray-50 p-4 rounded-md border">
                    <h4 className="text-md font-bold text-gray-800 border-b pb-2 mb-2">Campaign Summary</h4>
                    <div className="flex justify-between"><span className="font-semibold text-gray-500">Campaign Name:</span><span className="font-bold text-gray-900">{campaign.name}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-gray-500">Target Audience:</span><span className="text-right">{getTargetAudienceDescription()}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-gray-500">Total Recipients:</span><span className="font-bold text-gray-900">{recipientCount}</span></div>
                    {batchConfig.enabled && (<div className="flex justify-between"><span className="font-semibold text-gray-500">Batch Sending:</span><span className="text-right">Enabled ({batchConfig.size} per batch, {batchConfig.delay} minute(s) delay)</span></div>)}
                    <div className="flex justify-between"><span className="font-semibold text-gray-500">Message Template:</span><span className="text-right">{selectedTemplate?.name}</span></div>
                    {selectedAsset && (<div className="flex justify-between"><span className="font-semibold text-gray-500">Attachment:</span><span className="text-right">{selectedAsset.name}</span></div>)}
                    {schedulingEnabled && scheduleDate && scheduleTime && (
                        <div className="flex justify-between items-center text-blue-700 bg-blue-50 p-2 rounded-md">
                            <span className="font-semibold">Scheduled For:</span>
                            <span className="font-bold">{new Date(`${scheduleDate}T${scheduleTime}`).toLocaleString()}</span>
                        </div>
                    )}
                </div>

                <div className="space-y-4 bg-gray-50 p-4 rounded-md border">
                    <h4 className="text-md font-bold text-gray-800 border-b pb-2 mb-2">Sending Configuration</h4>
                     {/* Scheduling Options */}
                    <div>
                        <label className="text-sm font-medium text-gray-700">Timing</label>
                        <div className="mt-2 flex rounded-md shadow-sm">
                           <button type="button" onClick={() => setSchedulingEnabled(false)} className={`px-4 py-2 block w-full text-sm font-medium rounded-l-md ${!schedulingEnabled ? 'bg-brand-orange text-white' : 'bg-white text-gray-700 hover:bg-gray-50'} border border-gray-300`}>Send Now</button>
                           <button type="button" onClick={() => setSchedulingEnabled(true)} className={`-ml-px px-4 py-2 block w-full text-sm font-medium rounded-r-md ${schedulingEnabled ? 'bg-brand-orange text-white' : 'bg-white text-gray-700 hover:bg-gray-50'} border border-gray-300`}>Schedule for Later</button>
                        </div>
                         {schedulingEnabled && (
                            <div className="mt-4 grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="schedule-date" className="block text-sm font-medium text-gray-700">Date</label>
                                    <input type="date" id="schedule-date" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm" min={new Date().toISOString().split("T")[0]} />
                                </div>
                                <div>
                                    <label htmlFor="schedule-time" className="block text-sm font-medium text-gray-700">Time</label>
                                    <input type="time" id="schedule-time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm" />
                                </div>
                            </div>
                        )}
                    </div>
                    
                    {!schedulingEnabled && (
                        <div>
                            <label className="text-sm font-medium text-gray-700">Sending Method</label>
                            <div className="mt-2 space-y-2">
                                <label className="flex items-center p-3 border rounded-lg cursor-pointer has-[:checked]:bg-orange-50 has-[:checked]:border-brand-orange"><input type="radio" name="sendingMethod" value="mudslide" checked={campaign.sendingMethod === 'mudslide'} onChange={() => setCampaign({...campaign, sendingMethod: 'mudslide'})} className="h-4 w-4 text-brand-orange border-gray-300 focus:ring-brand-orange"/><span className="ml-3 text-sm font-medium">Mudslide CLI</span></label>
                                <label className="flex items-center p-3 border rounded-lg cursor-pointer has-[:checked]:bg-orange-50 has-[:checked]:border-brand-orange"><input type="radio" name="sendingMethod" value="mudslide_direct" checked={campaign.sendingMethod === 'mudslide_direct'} onChange={() => setCampaign({...campaign, sendingMethod: 'mudslide_direct'})} className="h-4 w-4 text-brand-orange border-gray-300 focus:ring-brand-orange"/><span className="ml-3 text-sm font-medium">Mudslide (Direct)</span></label>
                                <label className="flex items-center p-3 border rounded-lg cursor-pointer has-[:checked]:bg-orange-50 has-[:checked]:border-brand-orange"><input type="radio" name="sendingMethod" value="local_runner" checked={campaign.sendingMethod === 'local_runner'} onChange={() => setCampaign({...campaign, sendingMethod: 'local_runner'})} className="h-4 w-4 text-brand-orange border-gray-300 focus:ring-brand-orange"/><span className="ml-3 text-sm font-medium">Local Runner (Simulation)</span></label>
                            </div>
                        </div>
                    )}

                     {(!schedulingEnabled && (campaign.sendingMethod === 'mudslide' || campaign.sendingMethod === 'local_runner' || campaign.sendingMethod === 'mudslide_direct')) && (
                        <div>
                            <label className="text-sm font-medium text-gray-700">Sending Accounts</label>
                            <p className="text-xs text-gray-500 mb-2">Contacts will be divided evenly among selected accounts.</p>
                            <div className="border rounded-md max-h-32 overflow-y-auto">
                                {registeredPhoneNumbers.map(phone => (
                                     <label key={phone} className="flex items-center p-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0">
                                        <input type="checkbox" checked={campaign.sendingAccountIds?.includes(phone)} onChange={(e) => handleAccountSelection(phone, e.target.checked)} className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange"/>
                                        <span className="ml-3 text-sm">{phone}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {error && <p className="text-red-500 mt-4 font-semibold">{error}</p>}
            <div className="flex justify-between mt-6">
                <button onClick={() => setStep(3)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300">Previous</button>
                
                {schedulingEnabled ? (
                    <button type="button" onClick={onScheduleCampaign} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 flex items-center gap-2">
                        <ClockIcon /> Schedule Campaign
                    </button>
                ) : campaign.sendingMethod === 'mudslide' ? (
                     <button type="button" onClick={onGenerateCommands} className="bg-brand-orange text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700 flex items-center gap-2">
                        <PaperAirplaneIcon /> Generate Commands
                    </button>
                ) : campaign.sendingMethod === 'mudslide_direct' ? (
                    <button type="button" onClick={onStartMudslideSend} className="bg-brand-orange text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700 flex items-center gap-2">
                        <PlayIcon /> Start Mudslide Send
                    </button>
                ) : (
                    <button type="button" onClick={onStartLocalSend} className="bg-brand-orange text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700 flex items-center gap-2">
                        <PlayIcon /> Start Local Send
                    </button>
                )}
            </div>
        </div>
    );
};

const Modal: React.FC<{ title: string, onClose: () => void, children: React.ReactNode, size?: 'md' | 'lg' | 'xl' | '2xl' | '3xl'}> = ({ title, onClose, children, size = 'md' }) => {
    const sizeClasses = { md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl', '2xl': 'max-w-2xl', '3xl': 'max-w-3xl' };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className={`bg-white rounded-lg shadow-xl p-6 w-full ${sizeClasses[size]} m-4 border border-gray-200`}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div>{children}</div>
            </div>
        </div>
    );
};

const AddTemplateModal: React.FC<{ addCampaignTemplate: CrmStore['addCampaignTemplate']; onClose: () => void; }> = ({ addCampaignTemplate, onClose }) => {
    const handleSave = (name: string, message: string) => {
        addCampaignTemplate(name, message);
        onClose();
    }
    return <TemplateModalForm title="Add New Template" onSave={handleSave} onClose={onClose} />;
};
const EditTemplateModal: React.FC<{ template: CampaignTemplate; editCampaignTemplate: CrmStore['editCampaignTemplate']; onClose: () => void; }> = ({ template, editCampaignTemplate, onClose }) => {
    const handleSave = (name: string, message: string) => {
        editCampaignTemplate(template.id, name, message);
        onClose();
    }
    return <TemplateModalForm title="Edit Template" onSave={handleSave} onClose={onClose} template={template} />;
};

const TemplateModalForm: React.FC<{ title: string; onSave: (name: string, message: string) => void; onClose: () => void; template?: CampaignTemplate; }> = ({ title, onSave, onClose, template }) => {
    const [name, setName] = useState(template?.name || '');
    const [message, setMessage] = useState(template?.message || '');
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name && message) onSave(name, message);
    };

    const handleGenerateText = async () => {
        if (!aiPrompt) return;
        setIsGenerating(true);
        try {
            const generatedText = await generateCampaignText(aiPrompt);
            setMessage(generatedText);
        } catch (error) {
            console.error(error);
            // You might want to show an error to the user here
        } finally {
            setIsGenerating(false);
        }
    };
    
    return <Modal title={title} onClose={onClose} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Template Name</label>
                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
            <div className="p-3 bg-gray-50 border rounded-md">
                 <label htmlFor="ai-prompt" className="block text-sm font-medium text-gray-700">Generate with AI</label>
                 <p className="text-xs text-gray-500 mb-2">Describe your campaign (e.g., "a 20% off weekend sale for new customers") and let Gemini write the message for you.</p>
                 <div className="flex gap-2">
                    <input type="text" id="ai-prompt" value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Enter a prompt..." className="flex-grow block w-full px-3 py-2 border border-gray-300 rounded-md" />
                    <button type="button" onClick={handleGenerateText} disabled={isGenerating || !aiPrompt} className="bg-slate-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-slate-600 disabled:bg-slate-400">
                        {isGenerating ? 'Generating...' : 'Generate'}
                    </button>
                 </div>
            </div>
            <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} required rows={6} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm"></textarea>
                <p className="text-xs text-gray-500 mt-1">Use <code className="bg-gray-200 p-0.5 rounded text-xs">{'{{name}}'}</code> to personalize the message with the contact's name.</p>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Save Template</button>
            </div>
        </form>
    </Modal>;
};

const ConfirmDeleteTemplateModal: React.FC<{ template: CampaignTemplate; deleteCampaignTemplate: CrmStore['deleteCampaignTemplate']; onClose: () => void; }> = ({ template, deleteCampaignTemplate, onClose }) => (
    <Modal title="Delete Template" onClose={onClose}>
        {/* FIX: Simplified JSX structure to resolve a subtle type error. */}
        <p className="text-sm text-gray-600">
            Are you sure you want to delete the template "<strong>{template.name}</strong>"? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-4 mt-4">
            <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
            <button type="button" onClick={() => { deleteCampaignTemplate(template.id); onClose(); }} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Delete</button>
        </div>
    </Modal>
);

const ConfirmDeleteCampaignModal: React.FC<{ campaign: Campaign; deleteCampaign: CrmStore['deleteCampaign']; onClose: () => void; }> = ({ campaign, deleteCampaign, onClose }) => (
    <Modal title="Delete Campaign" onClose={onClose}>
        <p className="text-sm text-gray-600">
            Are you sure you want to delete the campaign "<strong>{campaign.name}</strong>"? This will permanently remove it. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-4 mt-4">
            <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
            <button type="button" onClick={() => { deleteCampaign(campaign.id); onClose(); }} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Delete</button>
        </div>
    </Modal>
);

const SelectMediaModal: React.FC<{ allStores: Store[], marketingAssets: MarketingAsset[], onSelect: (assetId: string) => void, onClose: () => void }> = ({ allStores, marketingAssets, onSelect, onClose }) => {
    const [selectedStoreId, setSelectedStoreId] = useState<string | null>(allStores[0]?.id || null);
    
    const assetsInStore = marketingAssets.filter(a => a.storeId === selectedStoreId);

    return (
        <Modal title="Select Media" onClose={onClose} size="2xl">
            <div className="flex gap-4" style={{height: '60vh'}}>
                <div className="w-1/3 border-r pr-4 overflow-y-auto">
                    <h4 className="font-semibold mb-2">Stores</h4>
                    <ul>
                        {allStores.map(store => (
                            <li key={store.id} onClick={() => setSelectedStoreId(store.id)} className={`p-2 rounded-md cursor-pointer ${selectedStoreId === store.id ? 'bg-orange-100 text-brand-orange' : 'hover:bg-gray-100'}`}>{store.name}</li>
                        ))}
                    </ul>
                </div>
                <div className="w-2/3 overflow-y-auto">
                    <h4 className="font-semibold mb-2">Assets in {allStores.find(s => s.id === selectedStoreId)?.name}</h4>
                    {assetsInStore.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {assetsInStore.map(asset => (
                                <div key={asset.id} onClick={() => { onSelect(asset.id); onClose(); }} className="border rounded-lg p-2 text-center cursor-pointer hover:border-brand-orange hover:shadow-md">
                                    <FileIcon type={asset.type} />
                                    <p className="text-xs font-medium text-gray-700 mt-1 break-words w-full">{asset.name}</p>
                                </div>
                            ))}
                        </div>
                    ) : <p className="text-sm text-gray-500 text-center pt-10">No assets in this store.</p>}
                </div>
            </div>
        </Modal>
    )
}

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;
const ChevronDownIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-gray-500 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>;
const MediaIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);
const FileIcon: React.FC<{ type: string }> = ({ type }) => {
    const commonClasses = "h-12 w-12 text-gray-500";
    if (type.startsWith('image/')) {
        return <svg xmlns="http://www.w3.org/2000/svg" className={commonClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
    }
    if (type === 'application/pdf') {
        return <svg xmlns="http://www.w3.org/2000/svg" className={commonClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
    }
    return <svg xmlns="http://www.w3.org/2000/svg" className={commonClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
};
const PaperAirplaneIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
    </svg>
);
const PlayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
    </svg>
);
const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.415L11 9.586V6z" clipRule="evenodd" />
    </svg>
);

export default CampaignsView;