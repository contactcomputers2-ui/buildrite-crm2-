import React, { useMemo } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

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

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Welcome back, {currentUser.name}!</h1>
                <p className="text-gray-500 mt-1">Here's your business snapshot for today.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Regions" value={regions.length} icon={<MapIcon />} />
                <StatCard title="Total Stores" value={allStores.length} icon={<StoreIcon />} />
                <StatCard title="Total Contacts" value={totalContacts} icon={<UsersIcon />} />
                <StatCard title="Campaigns Sent" value={totalCampaignsSent} icon={<CampaignIcon />} />
                <StatCard title="Templates" value={totalTemplates} icon={<TemplateIcon />} />
                <StatCard title="Contact Groups" value={totalGroups} icon={<GroupIcon />} />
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

const iconClasses = "h-6 w-6 text-brand-orange";

const MapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13v-6m0 6l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m0 13v-6m0 6l-6-3" /></svg>;
const StoreIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-5.176-5.97M15 21h6v-1a6 6 0 00-9-5.197" /></svg>;
const CampaignIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.834 9.168-4.789M12 12h.01" /></svg>;
const TemplateIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const GroupIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.124-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.124-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;

export default DashboardView;