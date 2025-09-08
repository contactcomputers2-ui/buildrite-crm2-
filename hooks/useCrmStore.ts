import { useState, useRef, useEffect } from 'react';
import type { Region, Store, Contact, CampaignTemplate, User, MarketingAsset, Campaign, ContactGroup, CompanyProfile, CampaignSendingStatus, LocalRunStatus } from '../types';
import { INITIAL_REGIONS, INITIAL_CAMPAIGN_TEMPLATES, INITIAL_USERS, INITIAL_CAMPAIGNS, INITIAL_CONTACT_GROUPS, INITIAL_COMPANY_PROFILE } from '../constants';
import { sendWhatsAppMessage } from '../services/whatsappService';

export const useCrmStore = () => {
  const [regions, setRegions] = useState<Region[]>(INITIAL_REGIONS);
  const [templates, setTemplates] = useState<CampaignTemplate[]>(INITIAL_CAMPAIGN_TEMPLATES);
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [marketingAssets, setMarketingAssets] = useState<MarketingAsset[]>([]);
  const [contactGroups, setContactGroups] = useState<ContactGroup[]>(INITIAL_CONTACT_GROUPS);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(INITIAL_COMPANY_PROFILE);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for mudslide login simulation
  const [mudslideLoginState, setMudslideLoginState] = useState<'idle' | 'command' | 'qr' | 'success'>('idle');

  // State for local runner simulation
  const [localRunStatus, setLocalRunStatus] = useState<LocalRunStatus>('idle');
  const [localRunLogs, setLocalRunLogs] = useState<string[]>([]);
  const [localRunProgress, setLocalRunProgress] = useState(0);
  
  // WhatsApp Settings
  const [whatsAppApiKey, setWhatsAppApiKey] = useState<string>('YOUR_API_KEY_HERE');
  const [whatsAppApiUrl, setWhatsAppApiUrl] = useState<string>('https://api.whatsapp.com/v1/');
  const [registeredPhoneNumbers, setRegisteredPhoneNumbers] = useState<string[]>(['+15551234567', '+15557654321', '+15559998888']);
  
  const login = (userCode: string, password?: string): boolean => {
    const user = users.find(u => u.userCode === userCode && u.password === password);
    if (user) {
        setCurrentUser(user);
        return true;
    }
    return false;
  };

  const logout = () => {
      setCurrentUser(null);
  };

  const addRegion = (name: string) => {
    const newRegion: Region = {
      id: `r${Date.now()}`,
      name,
      stores: [],
    };
    setRegions(prevRegions => [...prevRegions, newRegion]);
  };

  const editRegion = (regionId: string, newName: string) => {
    setRegions(prevRegions => 
      prevRegions.map(region => 
        region.id === regionId ? { ...region, name: newName } : region
      )
    );
  };

  const deleteRegion = (regionId: string) => {
    setRegions(prevRegions => prevRegions.filter(region => region.id !== regionId));
  };
  
  const addStore = (regionId: string, storeName: string) => {
    const newStore: Store = {
      id: `s${Date.now()}`,
      name: storeName,
      regionId,
      contacts: [],
    };

    setRegions(prevRegions =>
      prevRegions.map(region =>
        region.id === regionId
          // FIX: Spread region.stores, not the region object itself.
          ? { ...region, stores: [...region.stores, newStore] }
          : region
      )
    );
  };

  const editStore = (storeId: string, newName: string) => {
    setRegions(prevRegions => 
      prevRegions.map(region => ({
        ...region,
        stores: region.stores.map(store => 
          store.id === storeId ? { ...store, name: newName } : store
        )
      }))
    );
  };

  const deleteStore = (storeId: string) => {
    setRegions(prevRegions => 
      prevRegions.map(region => ({
        ...region,
        stores: region.stores.filter(store => store.id !== storeId)
      }))
    );
  };

  const deleteContacts = (contactIdsToDelete: string[]) => {
    const idsToDelete = new Set(contactIdsToDelete);
    setRegions(prevRegions =>
      prevRegions.map(region => ({
        ...region,
        stores: region.stores.map(store => ({
          ...store,
          contacts: store.contacts.filter(contact => !idsToDelete.has(contact.id))
        }))
      }))
    );
  };

  const addContact = (storeId: string, name: string, phone: string) => {
    const newContact: Contact = {
      id: `c${Date.now()}`,
      name,
      phone,
      storeId,
    };

    setRegions(prevRegions =>
      prevRegions.map(region => ({
        ...region,
        stores: region.stores.map(store =>
          store.id === storeId
            ? { ...store, contacts: [...store.contacts, newContact] }
            : store
        ),
      }))
    );
  };

  const uploadContacts = (storeId: string, newContacts: { name: string; phone: string }[]) => {
    const contactsToAdd: Contact[] = newContacts.map(c => ({
      ...c,
      id: `c${Date.now()}${Math.random()}`,
      storeId,
    }));

    setRegions(prevRegions =>
      prevRegions.map(region => ({
        ...region,
        stores: region.stores.map(store =>
          store.id === storeId
            ? { ...store, contacts: [...store.contacts, ...contactsToAdd] }
            : store
        ),
      }))
    );
  };

  const addCampaignTemplate = (name: string, message: string) => {
    const newTemplate: CampaignTemplate = {
      id: `t${Date.now()}`,
      name,
      message,
    };
    setTemplates(prev => [...prev, newTemplate]);
  };
  
  const editCampaignTemplate = (templateId: string, name: string, message: string) => {
    setTemplates(prevTemplates =>
      prevTemplates.map(template =>
        template.id === templateId ? { ...template, name, message } : template
      )
    );
  };

  const deleteCampaignTemplate = (templateId: string) => {
    setTemplates(prevTemplates => prevTemplates.filter(template => template.id !== templateId));
  };

  const addCampaign = (campaign: Omit<Campaign, 'id' | 'createdAt' | 'sentAt' | 'recipientCount' | 'status' | 'scheduledAt' | 'sentContactIds'>) => {
    const newCampaign: Campaign = {
        ...campaign,
        id: `camp${Date.now()}`,
        status: 'Draft',
        createdAt: new Date(),
        sentAt: null,
        scheduledAt: null,
        recipientCount: 0,
        sentContactIds: [],
        target: {
            regionIds: campaign.target.regionIds || [],
            storeIds: campaign.target.storeIds || [],
            groupIds: campaign.target.groupIds || [],
            contactIds: campaign.target.contactIds || [],
        },
        batchConfig: campaign.batchConfig ?? { enabled: false, size: 100, delay: 1 },
        sendingMethod: campaign.sendingMethod ?? 'mudslide',
        sendingAccountIds: campaign.sendingAccountIds ?? [],
    };
    setCampaigns(prev => [...prev, newCampaign]);
    return newCampaign;
  };
  
  const allStores = regions.flatMap(r => r.stores);
  const allContacts = allStores.flatMap(s => s.contacts);

  const getRecipientContacts = (campaign: Campaign | Partial<Campaign>) => {
    const contactMap = new Map<string, Contact>();

    // From regions
    campaign.target?.regionIds?.forEach(regionId => {
        const region = regions.find(r => r.id === regionId);
        region?.stores.forEach(s => s.contacts.forEach(c => contactMap.set(c.id, c)));
    });
    
    // From stores
    campaign.target?.storeIds?.forEach(storeId => {
        const store = allStores.find(s => s.id === storeId);
        store?.contacts.forEach(c => contactMap.set(c.id, c));
    });

    // From groups
    campaign.target?.groupIds?.forEach(groupId => {
        const group = contactGroups.find(g => g.id === groupId);
        group?.contactIds.forEach(contactId => {
            const contact = allContacts.find(c => c.id === contactId);
            if (contact) contactMap.set(contact.id, contact);
        });
    });

    // From individual contacts
    campaign.target?.contactIds?.forEach(contactId => {
        const contact = allContacts.find(c => c.id === contactId);
        if (contact) contactMap.set(contact.id, contact);
    });
    
    return Array.from(contactMap.values());
  };

  const updateCampaign = (campaignId: string, updates: Partial<Campaign>) => {
    setCampaigns(prev => prev.map(c => {
        if (c.id === campaignId) {
            const updatedCampaign = {...c, ...updates};
            // If target is updated, regenerate master contact list and reset progress
            if (updates.target) {
                const newMasterList = getRecipientContacts(updatedCampaign).map(contact => contact.id);
                updatedCampaign.masterContactListIds = newMasterList;
                updatedCampaign.sentContactIds = [];
                updatedCampaign.recipientCount = 0;
                updatedCampaign.status = 'Draft';
            }
            return updatedCampaign;
        }
        return c;
    }));
  };
  
  const deleteCampaign = (campaignId: string) => {
      setCampaigns(prev => prev.filter(c => c.id !== campaignId));
  };

  const unscheduleCampaign = (campaignId: string) => {
    updateCampaign(campaignId, {
        status: 'Draft',
        scheduledAt: null,
    });
  };

  const getUnsentContacts = (campaign: Campaign): Contact[] => {
    const sentIds = new Set(campaign.sentContactIds);
    const allTargetContacts = getRecipientContacts(campaign);
    return allTargetContacts.filter(contact => !sentIds.has(contact.id));
  };

  // --- Mudslide Integration ---

  const startMudslideLogin = () => {
    setMudslideLoginState('command');
    // Simulate command running, then show QR
    setTimeout(() => setMudslideLoginState('qr'), 1500);
    // Simulate successful scan after some time
    setTimeout(() => setMudslideLoginState('success'), 9500); // 1.5s + 8s
  };

  const resetMudslideLogin = () => {
      setMudslideLoginState('idle');
  };
  
  const addUser = (userCode: string, name: string, password: string, department: string, role: User['role']) => {
    const newUser: User = {
      id: `u${Date.now()}`,
      userCode,
      name,
      password,
      department,
      role,
    };
    setUsers(prev => [...prev, newUser]);
  };

  const editUser = (userId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const newPassword = updates.password ? updates.password : u.password;
        return { ...u, ...updates, password: newPassword };
      }
      return u;
    }));

    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => ({...prev!, ...updates}));
    }
  };

  const deleteUser = (userId: string) => {
    if (currentUser?.id === userId) {
        setError("You cannot delete your own account.");
        return;
    }
    setUsers(prev => prev.filter(u => u.id !== userId));
  };


  const addMarketingAsset = (storeId: string, file: File) => {
    const newAsset: MarketingAsset = {
      id: `ma-${Date.now()}`,
      name: file.name,
      type: file.type,
      size: file.size,
      storeId,
      uploadedAt: new Date(),
    };
    setMarketingAssets(prev => [...prev, newAsset]);
  };
  
  const addPhoneNumber = (phone: string) => {
    if (phone && !registeredPhoneNumbers.includes(phone)) {
      setRegisteredPhoneNumbers(prev => [...prev, phone]);
    }
  };

  const deletePhoneNumber = (phoneToDelete: string) => {
    setRegisteredPhoneNumbers(prev => prev.filter(phone => phone !== phoneToDelete));
  };
  
  const addContactGroup = (name: string, contactIds: string[]) => {
    const newGroup: ContactGroup = {
        id: `g${Date.now()}`,
        name,
        contactIds,
        createdAt: new Date(),
    };
    setContactGroups(prev => [...prev, newGroup]);
  };

  const editContactGroup = (groupId: string, updates: Partial<Omit<ContactGroup, 'id'>>) => {
      setContactGroups(prev => prev.map(g => g.id === groupId ? { ...g, ...updates } : g));
  };

  const deleteContactGroup = (groupId: string) => {
      setContactGroups(prev => prev.filter(g => g.id !== groupId));
  };
  
  const updateCompanyProfile = (updates: Partial<CompanyProfile>) => {
    setCompanyProfile(prev => ({ ...prev, ...updates }));
  };

  const totalContacts = allContacts.length;
  const totalCampaignsSent = campaigns.filter(c => c.status === 'Sent').length;
  
  // --- Local Runner Simulation ---
  const startLocalCampaignSend = async (campaign: Campaign) => {
    setLocalRunStatus('running');
    setLocalRunLogs([]);
    setLocalRunProgress(0);

    const contactsToSend = getRecipientContacts(campaign);
    const template = templates.find(t => t.id === campaign.templateId);

    if (!template || contactsToSend.length === 0) {
        setLocalRunLogs(['ERROR: No contacts or template found. Aborting.']);
        setLocalRunStatus('finished');
        return;
    }

    // Use selected accounts, or fall back to the first registered number if none are selected
    const accounts = campaign.sendingAccountIds && campaign.sendingAccountIds.length > 0
        ? campaign.sendingAccountIds
        : [registeredPhoneNumbers[0] || 'unknown_account'];
        
    const newLogs: string[] = [`--- Starting local campaign "${campaign.name}" for ${contactsToSend.length} contacts using ${accounts.length} account(s) ---`];
    setLocalRunLogs(newLogs);
    
    // Divide contacts among the selected accounts
    const contactsPerAccount = Math.ceil(contactsToSend.length / accounts.length);
    let contactsProcessed = 0;

    for (let i = 0; i < accounts.length; i++) {
        const account = accounts[i];
        const startIndex = i * contactsPerAccount;
        const endIndex = startIndex + contactsPerAccount;
        const contactChunk = contactsToSend.slice(startIndex, endIndex);

        if (contactChunk.length > 0) {
            setLocalRunLogs(prev => [...prev, `\n--- Preparing to send from account ${account} (${contactChunk.length} contacts) ---`]);
            await new Promise(resolve => setTimeout(resolve, 200)); 

            for (const contact of contactChunk) {
                await new Promise(resolve => setTimeout(resolve, 50));
                
                const message = template.message.replace('{{name}}', contact.name);
                const escapedMessage = message.replace(/"/g, '""');
                
                const logEntry = `> Sending from ${account} to ${contact.name} (${contact.phone}): "${escapedMessage}"\n✔ Success!`;
                setLocalRunLogs(prev => [...prev, logEntry]);
                
                contactsProcessed++;
                setLocalRunProgress((contactsProcessed / contactsToSend.length) * 100);
            }
        }
    }
    
    setLocalRunLogs(prev => [...prev, `\n--- Campaign "${campaign.name}" finished ---`]);
    setLocalRunStatus('finished');
  };

  const startMudslideCampaignSend = async (campaign: Campaign) => {
    setLocalRunStatus('running');
    setLocalRunLogs([]);
    setLocalRunProgress(0);

    const contactsToSend = getRecipientContacts(campaign);
    const template = templates.find(t => t.id === campaign.templateId);

    if (!template || contactsToSend.length === 0) {
        setLocalRunLogs(['ERROR: No contacts or template found. Aborting.']);
        setLocalRunStatus('finished');
        return;
    }

    const accounts = campaign.sendingAccountIds && campaign.sendingAccountIds.length > 0
        ? campaign.sendingAccountIds
        : [registeredPhoneNumbers[0] || 'unknown_account'];
        
    const newLogs: string[] = [`--- Starting Mudslide Direct campaign "${campaign.name}" for ${contactsToSend.length} contacts using ${accounts.length} account(s) ---`];
    setLocalRunLogs(newLogs);
    
    const contactsPerAccount = Math.ceil(contactsToSend.length / accounts.length);
    let contactsProcessed = 0;

    for (let i = 0; i < accounts.length; i++) {
        const account = accounts[i];
        const startIndex = i * contactsPerAccount;
        const endIndex = startIndex + contactsPerAccount;
        const contactChunk = contactsToSend.slice(startIndex, endIndex);

        if (contactChunk.length > 0) {
            setLocalRunLogs(prev => [...prev, `\n--- Preparing to send from account ${account} (${contactChunk.length} contacts) ---`]);
            await new Promise(resolve => setTimeout(resolve, 200)); 

            for (const contact of contactChunk) {
                await new Promise(resolve => setTimeout(resolve, 50));
                
                const message = template.message.replace('{{name}}', contact.name);
                const escapedMessage = message.replace(/"/g, '""');
                
                const command = `npx mudslide send ${contact.phone} "${escapedMessage}"`;
                const logEntry = `> Executing: ${command}\n✔ Success!`;
                setLocalRunLogs(prev => [...prev, logEntry]);
                
                contactsProcessed++;
                setLocalRunProgress((contactsProcessed / contactsToSend.length) * 100);
            }
        }
    }
    
    setLocalRunLogs(prev => [...prev, `\n--- Campaign "${campaign.name}" finished ---`]);
    setLocalRunStatus('finished');
  };

  const resetLocalRun = () => {
    setLocalRunStatus('idle');
    setLocalRunLogs([]);
    setLocalRunProgress(0);
  };

  return {
    regions,
    templates,
    campaigns,
    users,
    currentUser,
    login,
    logout,
    marketingAssets,
    contactGroups,
    companyProfile,
    loading,
    error,
    addRegion,
    editRegion,
    deleteRegion,
    addStore,
    editStore,
    deleteStore,
    addContact,
    uploadContacts,
    deleteContacts,
    addCampaignTemplate,
    editCampaignTemplate,
    deleteCampaignTemplate,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    unscheduleCampaign,
    getRecipientContacts,
    addUser,
    editUser,
    deleteUser,
    addMarketingAsset,
    addContactGroup,
    editContactGroup,
    deleteContactGroup,
    updateCompanyProfile,
    allStores,
    allContacts,
    totalContacts,
    totalCampaignsSent,
    whatsAppApiKey,
    setWhatsAppApiKey,
    whatsAppApiUrl,
    setWhatsAppApiUrl,
    registeredPhoneNumbers,
    addPhoneNumber,
    deletePhoneNumber,
    // Mudslide Login
    mudslideLoginState,
    startMudslideLogin,
    resetMudslideLogin,
    // Local Runner
    localRunStatus,
    localRunLogs,
    localRunProgress,
    startLocalCampaignSend,
    startMudslideCampaignSend,
    resetLocalRun,
  };
};

export type CrmStore = ReturnType<typeof useCrmStore>;