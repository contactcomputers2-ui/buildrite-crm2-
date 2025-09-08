
import React, { useState, useRef } from 'react';
import type { Store, MarketingAsset } from '../types';

interface MarketingViewProps {
    allStores: Store[];
    marketingAssets: MarketingAsset[];
    addMarketingAsset: (storeId: string, file: File) => void;
}

const MarketingView: React.FC<MarketingViewProps> = ({ allStores, marketingAssets, addMarketingAsset }) => {
    const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const selectedStore = allStores.find(s => s.id === selectedStoreId);
    const currentAssets = marketingAssets.filter(a => a.storeId === selectedStoreId);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && selectedStoreId) {
            addMarketingAsset(selectedStoreId, file);
        }
        if (event.target) {
            event.target.value = '';
        }
    };

    const triggerFileUpload = () => {
        fileInputRef.current?.click();
    }
    
    const formatBytes = (bytes: number, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow-md overflow-y-auto">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <FolderIcon/>
                    <span className="ml-2">Store Folders</span>
                </h2>
                <ul>
                    {allStores.map(store => (
                        <li key={store.id} onClick={() => setSelectedStoreId(store.id)} className={`flex items-center p-3 rounded-md cursor-pointer mb-1 transition-all ${selectedStoreId === store.id ? 'bg-brand-orange/20 text-brand-orange font-semibold' : 'hover:bg-gray-100'}`}>
                           <FolderIconSmall colorClass={selectedStoreId === store.id ? 'text-brand-orange' : 'text-gray-500'} />
                            <span className="ml-2">{store.name}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md overflow-y-auto">
                {selectedStore ? (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">{selectedStore.name}</h2>
                             <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                            <button
                                onClick={triggerFileUpload}
                                className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center gap-2"
                            >
                                <UploadIcon /> Upload Content
                            </button>
                        </div>
                        
                        {currentAssets.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {currentAssets.map(asset => (
                                    <div key={asset.id} className="border border-gray-200 rounded-lg p-3 text-center flex flex-col items-center justify-center bg-gray-50 hover:shadow-md transition-shadow">
                                        <FileIcon type={asset.type} />
                                        <p className="text-sm font-medium text-gray-700 mt-2 break-words w-full">{asset.name}</p>
                                        <p className="text-xs text-gray-500">{formatBytes(asset.size)}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                             <div className="text-center py-16 text-gray-400">
                                <DocumentIconLarge />
                                <p className="mt-2 text-lg">This folder is empty.</p>
                                <p className="text-sm">Click "Upload Content" to add files.</p>
                            </div>
                        )}

                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center text-gray-400">
                           <FolderOpenIconLarge />
                            <p className="mt-2 text-lg">Select a store folder to view its content.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const FolderIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
const FolderIconSmall: React.FC<{colorClass: string}> = ({ colorClass }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const FolderOpenIconLarge = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>;
const DocumentIconLarge = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;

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

export default MarketingView;