export interface Contact {
  id: string;
  name: string;
  phone: string;
  storeId: string;
}

export interface Store {
  id:string;
  name: string;
  regionId: string;
  contacts: Contact[];
}

export interface Region {
  id: string;
  name: string;
  stores: Store[];
}

export interface CampaignTemplate {
  id: string;
  name: string;
  message: string;
}

export interface ContactGroup {
  id: string;
  name: string;
  contactIds: string[];
  createdAt: Date;
}

export interface Campaign {
  id:string;
  name: string;
  status: 'Draft' | 'Sent' | 'Scheduled' | 'In Progress';
  target: {
    regionIds: string[];
    storeIds: string[];
    groupIds: string[];
    contactIds: string[];
  };
  templateId: string | null;
  marketingAssetId?: string | null;
  createdAt: Date;
  sentAt: Date | null;
  scheduledAt: Date | null;
  recipientCount: number; // Represents the number of contacts the campaign has been sent to
  masterContactListIds: string[]; // All unique contact IDs targeted by the campaign
  sentContactIds: string[]; // Contact IDs that have received the campaign
  batchConfig?: {
    enabled: boolean;
    size: number;
    delay: number; // in minutes
  };
  sendingMethod?: 'mudslide' | 'local_runner' | 'mudslide_direct';
  sendingAccountIds?: string[];
}

export interface User {
  id: string;
  userCode: string;
  name: string;
  password?: string; // For creation, not for display
  department: string;
  role: 'Admin' | 'Manager' | 'Marketing';
}


export interface MarketingAsset {
  id: string;
  name: string;
  type: string;
  size: number;
  storeId: string;
  uploadedAt: Date;
}

export interface CompanyProfile {
  name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  logoUrl: string; // For simplicity, just a URL
  socials: {
    twitter: string;
    linkedin: string;
    facebook: string;
  };
}

export type View = 'dashboard' | 'stores' | 'contacts' | 'campaigns' | 'groups' | 'whatsapp' | 'marketing' | 'reports' | 'users' | 'bot' | 'companyProfile';

// FIX: Add missing CampaignSendingStatus type
// Add 'waiting' for batch sending delay
export type CampaignSendingStatus = 'idle' | 'sending' | 'paused' | 'cancelled' | 'finished' | 'waiting';

export type LocalRunStatus = 'idle' | 'running' | 'finished';