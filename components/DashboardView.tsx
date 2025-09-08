import React, { useMemo } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import MapIcon from '../src/components/icons/MapIcon';
import StoreIcon from '../src/components/icons/StoreIcon';
import UsersIcon from '../src/components/icons/UsersIcon';
import CampaignIcon from '../src/components/icons/CampaignIcon';
import TemplateIcon from '../src/components/icons/TemplateIcon';
import GroupIcon from '../src/components/icons/GroupIcon';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <div className="bg-white p-5 rounded-lg shadow-md flex items-center space-x-4 border border-gray-200 hover:shadow-lg hover:border-brand-orange transition-all duration-300">
        <div className="bg-orange-50 p-3 rounded-lg">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

interface DashboardViewProps extends CrmStore {}


const DashboardView: React.FC<DashboardViewProps> = ({ 
    currentUser,
    allStores, 
    totalContacts, 
    campaigns,
    regions, 
    templates, 
    contactGroups 
}) => {
    const chartData = allStores.map(store => ({
        name: store.name,
        contacts: store.contacts.length,
    }));

    const recentCampaigns = useMemo(() => {
        return [...campaigns]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);
      }, [campaigns]);

    const totalTemplates = templates.length;
    const totalGroups = contactGroups.length;
    const totalCampaignsSent = campaigns.filter(c => c.status === 'Sent').length;
    const iconClasses = "h-6 w-6 text-brand-orange";

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Welcome back, {currentUser.name}!</h1>
                <p className="text-gray-500 mt-1">Here's your business snapshot for today.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Regions" value={regions.length} icon={<MapIcon className={iconClasses} />} />
                <StatCard title="Total Stores" value={allStores.length} icon={<StoreIcon className={iconClasses} />} />
                <StatCard title="Total Contacts" value={totalContacts} icon={<UsersIcon className={iconClasses} />} />
                <StatCard title="Campaigns Sent" value={totalCampaignsSent} icon={<CampaignIcon className={iconClasses} />} />
                <StatCard title="Templates" value={totalTemplates} icon={<TemplateIcon className={iconClasses} />} />
                <StatCard title="Contact Groups" value={totalGroups} icon={<GroupIcon className={iconClasses} />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Contacts per Store</h3>
                    <div style={{ width: '100%', height: 400 }}>
                        <ResponsiveContainer>
                            <BarChart
                                data={chartData}
                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 12 }} />
                                <YAxis stroke="#6b7280" />
                                <Tooltip
                                  wrapperClassName="!bg-white !border-gray-200 rounded-md shadow-lg" 
                                  labelClassName="!text-gray-800 !font-bold"
                                  contentStyle={{backgroundColor: 'transparent', border: 'none'}}
                                  itemStyle={{color: '#EA580C', fontWeight: 'bold'}}
                                />
                                <Legend wrapperStyle={{color: '#4b5563'}} />
                                <Bar dataKey="contacts" name="Contacts" fill="#EA580C" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Recent Activity</h3>
                    <ul className="space-y-4">
                        {recentCampaigns.map(campaign => (
                        <li key={campaign.id} className="flex items-center justify-between border-b pb-2 last:border-b-0">
                            <div>
                                <p className="font-semibold text-gray-800 text-sm">{campaign.name}</p>
                                <p className="text-xs text-gray-500">
                                    Created: {new Date(campaign.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                campaign.status === 'Sent' ? 'bg-green-100 text-green-800' :
                                campaign.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
                                campaign.status === 'In Progress' ? 'bg-purple-100 text-purple-800' :
                                'bg-yellow-100 text-yellow-800'
                            }`}>
                                {campaign.status}
                            </span>
                        </li>
                        ))}
                        {recentCampaigns.length === 0 && <p className="text-sm text-gray-500 text-center py-8">No recent campaigns to show.</p>}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default DashboardView;