
import React, { useMemo } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const ReportsView: React.FC<CrmStore> = ({ regions, campaigns, allStores, marketingAssets }) => {

    const contactsByRegion = useMemo(() => {
        return regions.map(region => ({
            name: region.name,
            value: region.stores.reduce((sum, store) => sum + store.contacts.length, 0)
        }));
    }, [regions]);

    const campaignsByMonth = useMemo(() => {
        const months: Record<string, number> = {};
        campaigns
            .filter(c => c.status === 'Sent' && c.sentAt)
            .forEach(campaign => {
                const month = campaign.sentAt!.toLocaleString('default', { month: 'short', year: '2-digit' });
                if (!months[month]) {
                    months[month] = 0;
                }
                months[month]++;
            });
        
        // Ensure data is sorted for chart
        const sortedData = Object.entries(months)
            .map(([name, value]) => ({ name, campaigns: value, date: new Date(name.split(' ').reverse().join(' '))}))
            .sort((a,b) => a.date.getTime() - b.date.getTime())
            .map(({name, campaigns}) => ({name, campaigns}));

        return sortedData;
    }, [campaigns]);

    const assetsByStore = useMemo(() => {
        if (!allStores || !marketingAssets) return [];
        return allStores.map(store => ({
            name: store.name,
            // FIX: Use a camelCase key for data and the `name` prop for the legend text.
            assetsUploaded: marketingAssets.filter(asset => asset.storeId === store.id).length
        }));
    }, [allStores, marketingAssets]);

    const COLORS = ['#EA580C', '#FB923C', '#FDBA74', '#FED7AA'];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Contacts by Region</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={contactsByRegion}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={110}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {contactsByRegion.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Campaigns Sent per Month</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                         <BarChart data={campaignsByMonth}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Legend />
                            {/* FIX: Added a name prop for a more descriptive legend, which may resolve an underlying type issue. */}
                            <Bar dataKey="campaigns" name="Campaigns Sent" fill="#EA580C" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Marketing Assets per Store</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                         <BarChart data={assetsByStore}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="assetsUploaded" name="Assets Uploaded" fill="#374151" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default ReportsView;