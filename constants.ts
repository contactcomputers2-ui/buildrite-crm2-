import type { Region, Store, Contact, CampaignTemplate, User, Campaign, ContactGroup, CompanyProfile } from './types';

const CONTACTS_SF: Contact[] = [
  { id: 'c1', name: 'Alice Johnson', phone: '+14155550101', storeId: 's1' },
  { id: 'c2', name: 'Bob Williams', phone: '+14155550102', storeId: 's1' },
  { id: 'c3', name: 'Charlie Brown', phone: '+14155550103', storeId: 's1' },
];

const CONTACTS_LA: Contact[] = [
  { id: 'c4', name: 'Diana Miller', phone: '+12135550104', storeId: 's2' },
  { id: 'c5', name: 'Evan Davis', phone: '+12135550105', storeId: 's2' },
];

const CONTACTS_NY: Contact[] = [
  { id: 'c6', name: 'Fiona Garcia', phone: '+12125550106', storeId: 's3' },
  { id: 'c7', name: 'George Rodriguez', phone: '+12125550107', storeId: 's3' },
  { id: 'c8', name: 'Hannah Martinez', phone: '+12125550108', storeId: 's3' },
  { id: 'c9', name: 'Ian Hernandez', phone: '+12125550109', storeId: 's3' },
];

const STORES_WEST: Store[] = [
  { id: 's1', name: 'San Francisco Central', regionId: 'r1', contacts: CONTACTS_SF },
  { id: 's2', name: 'Los Angeles Downtown', regionId: 'r1', contacts: CONTACTS_LA },
];

const STORES_EAST: Store[] = [
  { id: 's3', name: 'Manhattan Flagship', regionId: 'r2', contacts: CONTACTS_NY },
];

export const INITIAL_REGIONS: Region[] = [
  { id: 'r1', name: 'West Coast', stores: STORES_WEST },
  { id: 'r2', name: 'East Coast', stores: STORES_EAST },
];

export const INITIAL_CAMPAIGN_TEMPLATES: CampaignTemplate[] = [
  { id: 't1', name: 'Welcome Message', message: 'Hi {{name}}! Welcome to our store. We are excited to have you.' },
  { id: 't2', name: 'Summer Sale', message: 'Hello {{name}}! Our Summer Sale is on! Get up to 50% off on selected items. Visit us today!' },
];

export const INITIAL_CONTACT_GROUPS: ContactGroup[] = [
  { id: 'g1', name: 'VIP West Coast', contactIds: ['c1', 'c2', 'c4'], createdAt: new Date('2023-05-01T09:00:00Z') },
  { id: 'g2', name: 'Manhattan Leads', contactIds: ['c6', 'c8'], createdAt: new Date('2023-05-15T11:00:00Z') },
];

export const INITIAL_CAMPAIGNS: Campaign[] = [
    {
        id: 'camp1',
        name: 'Q2 Welcome Campaign',
        status: 'Sent',
        target: { regionIds: ['r1'], storeIds: [], groupIds: [], contactIds: [] },
        templateId: 't1',
        marketingAssetId: null,
        createdAt: new Date('2023-04-01T10:00:00Z'),
        sentAt: new Date('2023-04-05T14:30:00Z'),
        scheduledAt: null,
        recipientCount: 5,
        masterContactListIds: ['c1', 'c2', 'c3', 'c4', 'c5'],
        sentContactIds: ['c1', 'c2', 'c3', 'c4', 'c5'],
        batchConfig: { enabled: false, size: 100, delay: 1 },
        sendingMethod: 'mudslide',
        sendingAccountIds: [],
    },
    {
        id: 'camp2',
        name: 'Manhattan Summer Promo',
        status: 'Draft',
        target: { regionIds: [], storeIds: ['s3'], groupIds: [], contactIds: [] },
        templateId: 't2',
        marketingAssetId: null,
        createdAt: new Date('2023-05-20T11:00:00Z'),
        sentAt: null,
        scheduledAt: null,
        recipientCount: 0,
        masterContactListIds: [],
        sentContactIds: [],
        batchConfig: { enabled: false, size: 100, delay: 1 },
        sendingMethod: 'mudslide',
        sendingAccountIds: [],
    }
];

export const INITIAL_USERS: User[] = [
    { id: 'u1', userCode: 'ADM001', name: 'Admin User', password: 'adminpass', department: 'Administration', role: 'Admin' },
    { id: 'u2', userCode: 'MAN001', name: 'John Manager', password: 'password123', department: 'Sales', role: 'Manager' },
    { id: 'u3', userCode: 'MKT001', name: 'Sarah Marketing', password: 'password123', department: 'Marketing', role: 'Marketing' },
];

export const INITIAL_COMPANY_PROFILE: CompanyProfile = {
    name: 'BUILDRITE Corp.',
    description: 'Your trusted partner in construction and building materials. We provide high-quality products and services to help you build your dreams. Our commitment to excellence and customer satisfaction is our foundation.',
    address: '123 Buildrite Ave, Construction City, CA 90210',
    phone: '+1 (555) 123-4567',
    email: 'contact@buildrite.com',
    website: 'https://www.buildrite.com',
    logoUrl: '', // No logo by default
    socials: {
        twitter: 'https://twitter.com/buildrite',
        linkedin: 'https://linkedin.com/company/buildrite',
        facebook: 'https://facebook.com/buildrite'
    }
};