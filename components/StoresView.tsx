import React, { useState, useRef, useEffect, useMemo } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import type { Store, Contact, Region } from '../types';

const PaginationControls: React.FC<{
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    return (
        <div className="flex justify-end items-center gap-2 mt-4 text-sm">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Previous
            </button>
            <span className="text-gray-700">
                Page {currentPage} of {totalPages}
            </span>
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Next
            </button>
        </div>
    );
};

const StoresView: React.FC<CrmStore> = ({ 
    regions, 
    addStore, 
    addContact, 
    uploadContacts,
    addRegion,
    editRegion,
    deleteRegion,
    editStore,
    deleteStore
}) => {
    const [selectedStore, setSelectedStore] = useState<Store | null>(null);
    const [isAddContactModalOpen, setAddContactModalOpen] = useState(false);
    const [isUploadModalOpen, setUploadModalOpen] = useState(false);
    const [isAddStoreModalOpen, setAddStoreModalOpen] = useState(false);
    const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
    const [contactListPage, setContactListPage] = useState(1);

    // New state for editing/deleting
    const [isAddRegionModalOpen, setAddRegionModalOpen] = useState(false);
    const [editingRegion, setEditingRegion] = useState<Region | null>(null);
    const [editingStore, setEditingStore] = useState<Store | null>(null);
    const [deletingItem, setDeletingItem] = useState<{ type: 'region' | 'store'; data: Region | Store } | null>(null);

    const handleSelectStore = (store: Store) => {
        setSelectedStore(store);
        setContactListPage(1);
    };

    const handleOpenAddStore = (regionId: string) => {
        setSelectedRegionId(regionId);
        setAddStoreModalOpen(true);
    };

    useEffect(() => {
        // If the selected store is deleted, deselect it
        if (selectedStore) {
            const storeExists = regions.flatMap(r => r.stores).some(s => s.id === selectedStore.id);
            if (!storeExists) {
                setSelectedStore(null);
            }
        }
    }, [regions, selectedStore]);


    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow-md overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Regions & Stores</h2>
                    <button onClick={() => setAddRegionModalOpen(true)} className="text-brand-orange hover:text-orange-700 p-1 rounded-full transition-colors" title="Add Region">
                        <PlusIcon />
                    </button>
                </div>
                {regions.map(region => (
                    <div key={region.id} className="mb-4 group">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-lg font-semibold text-brand-orange">{region.name}</h3>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleOpenAddStore(region.id)} className="text-gray-500 hover:text-brand-orange p-1" title="Add Store to Region">
                                    <PlusIcon />
                                </button>
                                <button onClick={() => setEditingRegion(region)} className="text-gray-500 hover:text-blue-600 p-1" title="Edit Region">
                                    <PencilIcon />
                                </button>
                                <button onClick={() => setDeletingItem({ type: 'region', data: region })} className="text-gray-500 hover:text-red-600 p-1" title="Delete Region">
                                    <TrashIcon />
                                </button>
                            </div>
                        </div>
                        <ul>
                             {region.stores.map(store => (
                                <li key={store.id} className={`group/item flex items-center justify-between p-0 rounded-md transition-all mb-1 ${selectedStore?.id === store.id ? 'bg-brand-orange/20' : 'hover:bg-gray-100'}`}>
                                    <div onClick={() => handleSelectStore(store)} className={`p-3 cursor-pointer flex-grow rounded-l-md ${selectedStore?.id === store.id ? 'text-brand-orange font-semibold' : ''}`}>
                                        {store.name} ({store.contacts.length} contacts)
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity pr-2">
                                        <button onClick={() => setEditingStore(store)} className="text-gray-500 hover:text-blue-600 p-1" title="Edit Store">
                                            <PencilIcon />
                                        </button>
                                        <button onClick={() => setDeletingItem({ type: 'store', data: store })} className="text-gray-500 hover:text-red-600 p-1" title="Delete Store">
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md overflow-y-auto">
                {selectedStore ? (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{selectedStore.name}</h2>
                                <p className="text-gray-500">
                                    {selectedStore.contacts.length} contacts
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setAddContactModalOpen(true)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center gap-2">
                                    <PlusIcon /> Add Contact
                                </button>
                                <button onClick={() => setUploadModalOpen(true)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center gap-2">
                                    <UploadIcon /> Upload
                                </button>
                            </div>
                        </div>
                        <ContactList contacts={selectedStore.contacts} currentPage={contactListPage} onPageChange={setContactListPage} />
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center text-gray-400">
                            <StoreIconLarge />
                            <p className="mt-2 text-lg">Select a store to view details.</p>
                        </div>
                    </div>
                )}
            </div>
            
            {isAddContactModalOpen && selectedStore && <AddContactModal storeId={selectedStore.id} addContact={addContact} onClose={() => setAddContactModalOpen(false)} />}
            {isUploadModalOpen && selectedStore && <UploadContactsModal storeId={selectedStore.id} uploadContacts={uploadContacts} onClose={() => setUploadModalOpen(false)} />}
            {isAddStoreModalOpen && selectedRegionId && <AddStoreModal regionId={selectedRegionId} addStore={addStore} onClose={() => setAddStoreModalOpen(false)} />}
            
            {isAddRegionModalOpen && <AddRegionModal addRegion={addRegion} onClose={() => setAddRegionModalOpen(false)} />}
            {editingRegion && <EditRegionModal region={editingRegion} editRegion={editRegion} onClose={() => setEditingRegion(null)} />}
            {editingStore && <EditStoreModal store={editingStore} editStore={editStore} onClose={() => setEditingStore(null)} />}
            {deletingItem && <ConfirmDeleteModal item={deletingItem} deleteRegion={deleteRegion} deleteStore={deleteStore} onClose={() => setDeletingItem(null)} />}
        </div>
    );
};

const ContactList: React.FC<{ contacts: Contact[]; currentPage: number; onPageChange: (page: number) => void; }> = ({ contacts, currentPage, onPageChange }) => {
    const PAGE_SIZE = 100;
    const totalPages = Math.ceil(contacts.length / PAGE_SIZE);
    const paginatedContacts = useMemo(() => {
        return contacts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    }, [contacts, currentPage]);

    if(contacts.length === 0) {
        return <p className="text-gray-500 mt-4 text-center">No contacts found for this store.</p>
    }
    return (
        <>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone Number</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {paginatedContacts.map(contact => (
                            <tr key={contact.id}>
                                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{contact.name}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">{contact.phone}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
        </>
    );
}

const AddContactModal: React.FC<{ storeId: string; addContact: CrmStore['addContact']; onClose: () => void; }> = ({ storeId, addContact, onClose }) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name && phone) {
            addContact(storeId, name, phone);
            onClose();
        }
    };
    
    return <Modal title="Add New Contact" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
                <input type="tel" id="phone" value={phone} onChange={e => setPhone(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Add Contact</button>
            </div>
        </form>
    </Modal>;
};

const UploadContactsModal: React.FC<{ storeId: string; uploadContacts: CrmStore['uploadContacts']; onClose: () => void; }> = ({ storeId, uploadContacts, onClose }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState('');
    const [parsedData, setParsedData] = useState<{ validContacts: { name: string; phone: string }[]; skippedRowCount: number; fileName: string } | null>(null);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError('');
        setParsedData(null);
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            try {
                const lines = text.split('\n').filter(line => line.trim() !== '');
                if (lines.length < 2) {
                     throw new Error("CSV file is empty or contains only a header.");
                }
                const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
                const nameIndex = headers.indexOf('name');
                const phoneIndex = headers.indexOf('phone');

                if (nameIndex === -1 || phoneIndex === -1) {
                    throw new Error("CSV must contain 'name' and 'phone' columns.");
                }

                const validContacts: { name: string; phone: string }[] = [];
                let skippedRowCount = 0;

                lines.slice(1).forEach(line => {
                    const data = line.split(',');
                    const name = data[nameIndex]?.trim() ?? '';
                    const phone = data[phoneIndex]?.trim() ?? '';
                    if (name && phone) {
                        validContacts.push({ name, phone });
                    } else {
                        skippedRowCount++;
                    }
                });
                
                if (validContacts.length === 0) {
                     throw new Error("No valid contacts found in the file. Ensure each row has both a name and a phone number.");
                }

                setParsedData({ validContacts, skippedRowCount, fileName: file.name });

            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to parse CSV file.');
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        };
        reader.readAsText(file);
    };

    const handleConfirmUpload = () => {
        if (parsedData) {
            uploadContacts(storeId, parsedData.validContacts);
            onClose();
        }
    };
    
    const handleCancelConfirmation = () => {
        setParsedData(null);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }
    
    const WarningIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;
    const InfoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>;

    return <Modal title="Upload Contacts via CSV" onClose={onClose}>
        {!parsedData ? (
             <div>
                <p className="text-sm text-gray-500 mb-4">Upload a CSV file with 'name' and 'phone' columns. The first row should be the header.</p>
                <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-orange/20 file:text-brand-orange hover:file:bg-brand-orange/30"/>
                {error && <p className="text-red-500 mt-2">{error}</p>}
                <div className="flex justify-end gap-2 pt-6">
                    <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Close</button>
                </div>
            </div>
        ) : (
            <div className="space-y-4">
                <h4 className="font-semibold text-lg text-gray-800">Confirm Upload</h4>
                <p className="text-sm text-gray-600">
                    Found <strong>{parsedData.validContacts.length} valid contacts</strong> to upload from "{parsedData.fileName}".
                </p>
                
                {parsedData.skippedRowCount > 0 && (
                    <div className="bg-orange-50 border border-orange-200 text-orange-800 text-sm rounded-lg p-3 flex items-start">
                        <InfoIcon />
                        <div><strong>{parsedData.skippedRowCount} rows were skipped</strong> due to missing name or phone number data.</div>
                    </div>
                )}

                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm rounded-lg p-3 flex items-start">
                    <WarningIcon />
                    <div>This action cannot be undone. Please ensure the contact data is correct before proceeding. Only valid contacts will be uploaded.</div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                    <button type="button" onClick={handleCancelConfirmation} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Back</button>
                    <button type="button" onClick={handleConfirmUpload} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Confirm & Upload</button>
                </div>
            </div>
        )}
    </Modal>;
};

const AddStoreModal: React.FC<{ regionId: string; addStore: CrmStore['addStore']; onClose: () => void; }> = ({ regionId, addStore, onClose }) => {
    const [name, setName] = useState('');
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(name) {
            addStore(regionId, name);
            onClose();
        }
    }
    return <Modal title="Add New Store" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="store-name" className="block text-sm font-medium text-gray-700">Store Name</label>
                <input type="text" id="store-name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Add Store</button>
            </div>
        </form>
    </Modal>
};

const Modal: React.FC<{ title: string, onClose: () => void, children: React.ReactNode}> = ({ title, onClose, children }) => (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4 border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            {children}
        </div>
    </div>
);

const AddRegionModal: React.FC<{ addRegion: CrmStore['addRegion']; onClose: () => void; }> = ({ addRegion, onClose }) => {
    const [name, setName] = useState('');
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(name) {
            addRegion(name);
            onClose();
        }
    }
    return <Modal title="Add New Region" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="region-name" className="block text-sm font-medium text-gray-700">Region Name</label>
                <input type="text" id="region-name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" autoFocus />
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Add Region</button>
            </div>
        </form>
    </Modal>
};

const EditRegionModal: React.FC<{ region: Region; editRegion: CrmStore['editRegion']; onClose: () => void; }> = ({ region, editRegion, onClose }) => {
    const [name, setName] = useState(region.name);
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(name) {
            editRegion(region.id, name);
            onClose();
        }
    }
    return <Modal title="Edit Region" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="region-name-edit" className="block text-sm font-medium text-gray-700">Region Name</label>
                <input type="text" id="region-name-edit" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" autoFocus />
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Save Changes</button>
            </div>
        </form>
    </Modal>
};

const EditStoreModal: React.FC<{ store: Store; editStore: CrmStore['editStore']; onClose: () => void; }> = ({ store, editStore, onClose }) => {
    const [name, setName] = useState(store.name);
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(name) {
            editStore(store.id, name);
            onClose();
        }
    }
    return <Modal title="Edit Store" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="store-name-edit" className="block text-sm font-medium text-gray-700">Store Name</label>
                <input type="text" id="store-name-edit" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" autoFocus />
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Save Changes</button>
            </div>
        </form>
    </Modal>
};

const ConfirmDeleteModal: React.FC<{ 
    item: { type: 'region' | 'store'; data: Region | Store }; 
    deleteRegion: CrmStore['deleteRegion']; 
    deleteStore: CrmStore['deleteStore']; 
    onClose: () => void; 
}> = ({ item, deleteRegion, deleteStore, onClose }) => {
    
    const handleDelete = () => {
        if (item.type === 'region') {
            deleteRegion(item.data.id);
        } else {
            deleteStore(item.data.id);
        }
        onClose();
    };

    const isRegion = item.type === 'region';
    const message = isRegion 
        ? `This will permanently delete the "${item.data.name}" region and all of its stores and contacts.`
        : `This will permanently delete the "${item.data.name}" store and all of its contacts.`;

    return <Modal title={`Delete ${item.type}`} onClose={onClose}>
        <div className="space-y-4">
            <p className="text-sm text-gray-600">Are you sure you want to proceed? {message} This action cannot be undone.</p>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleDelete} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Delete</button>
            </div>
        </div>
    </Modal>
};

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const StoreIconLarge = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;

export default StoresView;