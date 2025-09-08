import React, { useState, useMemo, useRef } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import type { Store, ContactGroup, Contact } from '../types';

const Modal: React.FC<{ title: string, onClose: () => void, children: React.ReactNode, size?: 'md' | 'lg'}> = ({ title, onClose, children, size = 'md' }) => (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
        <div className={`bg-white rounded-lg shadow-xl w-full ${size === 'lg' ? 'max-w-lg' : 'max-w-md'} m-4 border border-gray-200 flex flex-col`}>
            <div className="flex-shrink-0 flex justify-between items-center p-4 border-b">
                <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            <div className="p-4 flex-grow min-h-0">{children}</div>
        </div>
    </div>
);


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

const UploadAllContactsModal: React.FC<{ 
    allStores: Store[]; 
    uploadContacts: CrmStore['uploadContacts']; 
    onClose: () => void; 
}> = ({ allStores, uploadContacts, onClose }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState('');
    const [selectedStoreId, setSelectedStoreId] = useState<string>(allStores[0]?.id || '');

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!selectedStoreId) {
            setError("Please select a store first.");
            return;
        }

        setError('');
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            try {
                const lines = text.split('\n').filter(line => line.trim() !== '');
                if (lines.length <= 1) throw new Error("CSV file is empty or contains only a header.");
                
                const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
                const nameIndex = headers.indexOf('name');
                const phoneIndex = headers.indexOf('phone');

                if (nameIndex === -1 || phoneIndex === -1) {
                    throw new Error("CSV must contain 'name' and 'phone' columns.");
                }

                const newContacts = lines.slice(1).map(line => {
                    const data = line.split(',');
                    return { name: data[nameIndex]?.trim() || '', phone: data[phoneIndex]?.trim() || '' };
                }).filter(c => c.name && c.phone);

                if (newContacts.length === 0) throw new Error("No valid contacts found in the file.");

                uploadContacts(selectedStoreId, newContacts);
                onClose();
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to parse CSV file.');
            }
        };
        reader.readAsText(file);
    };

    return <Modal title="Upload Contacts via CSV" onClose={onClose}>
        <div className="space-y-4">
            <div>
                <label htmlFor="store-select" className="block text-sm font-medium text-gray-700">Assign to Store</label>
                <select 
                    id="store-select" 
                    value={selectedStoreId} 
                    onChange={e => setSelectedStoreId(e.target.value)} 
                    required 
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm"
                >
                    <option value="" disabled>-- Select a store --</option>
                    {allStores.map(store => (
                        <option key={store.id} value={store.id}>{store.name}</option>
                    ))}
                </select>
            </div>
            <div>
                <p className="text-sm text-gray-500 mb-2">Select a CSV file with 'name' and 'phone' columns. The first row must be the header.</p>
                <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-orange/20 file:text-brand-orange hover:file:bg-brand-orange/30"/>
            </div>
            {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Close</button>
            </div>
        </div>
    </Modal>;
};

const AddToGroupModal: React.FC<{
    selectedCount: number;
    selectedContactIds: Set<string>;
    contactGroups: ContactGroup[];
    addContactGroup: CrmStore['addContactGroup'];
    editContactGroup: CrmStore['editContactGroup'];
    onClose: () => void;
}> = ({ selectedCount, selectedContactIds, contactGroups, addContactGroup, editContactGroup, onClose }) => {
    const [mode, setMode] = useState<'existing' | 'new'>(contactGroups.length > 0 ? 'existing' : 'new');
    const [selectedGroupId, setSelectedGroupId] = useState<string>(contactGroups[0]?.id || '');
    const [newGroupName, setNewGroupName] = useState('');

    const handleSave = () => {
        const idsToAdd = Array.from(selectedContactIds);
        if (mode === 'new') {
            if (newGroupName.trim()) {
                addContactGroup(newGroupName.trim(), idsToAdd);
                onClose();
            }
        } else {
            const groupToUpdate = contactGroups.find(g => g.id === selectedGroupId);
            if (groupToUpdate) {
                const newContactIds = Array.from(new Set([...groupToUpdate.contactIds, ...idsToAdd]));
                editContactGroup(selectedGroupId, { contactIds: newContactIds });
                onClose();
            }
        }
    };

    return (
        <Modal title={`Add ${selectedCount} Contacts to Group`} onClose={onClose}>
            <div className="space-y-4">
                <div className="flex rounded-md shadow-sm">
                    <button type="button" onClick={() => setMode('existing')} disabled={contactGroups.length === 0} className={`px-4 py-2 block w-full text-sm font-medium rounded-l-md ${mode === 'existing' ? 'bg-brand-orange text-white' : 'bg-white text-gray-700 hover:bg-gray-50'} border border-gray-300 disabled:bg-gray-100`}>
                        Existing Group
                    </button>
                    <button type="button" onClick={() => setMode('new')} className={`-ml-px px-4 py-2 block w-full text-sm font-medium rounded-r-md ${mode === 'new' ? 'bg-brand-orange text-white' : 'bg-white text-gray-700 hover:bg-gray-50'} border border-gray-300`}>
                        New Group
                    </button>
                </div>
                
                {mode === 'existing' && (
                    <div>
                        <label htmlFor="group-select" className="block text-sm font-medium text-gray-700">Select Group</label>
                        <select id="group-select" value={selectedGroupId} onChange={e => setSelectedGroupId(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm rounded-md">
                            {contactGroups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
                        </select>
                    </div>
                )}

                {mode === 'new' && (
                    <div>
                        <label htmlFor="new-group-name" className="block text-sm font-medium text-gray-700">New Group Name</label>
                        <input type="text" id="new-group-name" value={newGroupName} onChange={e => setNewGroupName(e.target.value)} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" autoFocus />
                    </div>
                )}
            </div>
            <div className="flex justify-end gap-2 pt-6">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleSave} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Add to Group</button>
            </div>
        </Modal>
    );
};

const ConfirmBulkDeleteModal: React.FC<{
    count: number;
    onConfirm: () => void;
    onClose: () => void;
}> = ({ count, onConfirm, onClose }) => (
    <Modal title="Delete Contacts" onClose={onClose}>
        <p className="text-sm text-gray-600">
            Are you sure you want to permanently delete <strong>{count} selected contacts</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-4 mt-4">
            <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
            <button type="button" onClick={onConfirm} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Delete</button>
        </div>
    </Modal>
);

const BulkActionsBar: React.FC<{
    count: number;
    onAddToGroup: () => void;
    onDelete: () => void;
    onClear: () => void;
}> = ({ count, onAddToGroup, onDelete, onClear }) => {
    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-auto bg-slate-800 text-white p-3 rounded-lg shadow-2xl flex items-center gap-6 z-50 animate-fade-in-up">
            <span className="font-bold text-lg">{count} selected</span>
            <div className="flex items-center gap-3">
                <button onClick={onAddToGroup} className="flex items-center gap-2 bg-slate-600 hover:bg-slate-500 px-4 py-2 rounded-md text-sm font-semibold">
                    <GroupAddIcon /> Add to Group
                </button>
                <button onClick={onDelete} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm font-semibold">
                    <TrashIcon /> Delete
                </button>
            </div>
            <button onClick={onClear} title="Clear selection" className="text-slate-400 hover:text-white">
                <CloseIcon />
            </button>
        </div>
    );
};


type ViewMode = 'list' | 'card';

const ContactsView: React.FC<CrmStore> = (props) => {
    const { 
        allContacts, 
        allStores, 
        uploadContacts, 
        deleteContacts, 
        contactGroups, 
        addContactGroup, 
        editContactGroup 
    } = props;
    const [searchTerm, setSearchTerm] = useState('');
    const [isUploadModalOpen, setUploadModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [expandedStoreId, setExpandedStoreId] = useState<string | null>(null);
    const [currentPageByStore, setCurrentPageByStore] = useState<Record<string, number>>({});
    const PAGE_SIZE = 100;

    // State for bulk actions
    const [selectedContactIds, setSelectedContactIds] = useState<Set<string>>(new Set());
    const [isAddToGroupModalOpen, setAddToGroupModalOpen] = useState(false);
    const [isBulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);

    // Handlers for bulk actions
    const handleSelectContact = (contactId: string) => {
        setSelectedContactIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(contactId)) {
                newSet.delete(contactId);
            } else {
                newSet.add(contactId);
            }
            return newSet;
        });
    };

    const handleSelectPage = (pageContactIds: string[], select: boolean) => {
        setSelectedContactIds(prev => {
            const newSet = new Set(prev);
            if (select) {
                pageContactIds.forEach(id => newSet.add(id));
            } else {
                pageContactIds.forEach(id => newSet.delete(id));
            }
            return newSet;
        });
    };

    const clearSelection = () => {
        setSelectedContactIds(new Set());
    };

    const handleDeleteSelected = () => {
        deleteContacts(Array.from(selectedContactIds));
        clearSelection();
        setBulkDeleteModalOpen(false);
    };


    const handlePageChange = (storeId: string, page: number) => {
        setCurrentPageByStore(prev => ({
            ...prev,
            [storeId]: page,
        }));
    };

    const filteredStores = useMemo(() => {
        const lowercasedFilter = searchTerm.toLowerCase();
        
        if (!lowercasedFilter) return allStores.filter(store => store.contacts.length > 0);

        return allStores
            .map(store => {
                const filteredContacts = store.contacts.filter(
                    contact =>
                        contact.name.toLowerCase().includes(lowercasedFilter) ||
                        contact.phone.toLowerCase().includes(lowercasedFilter)
                );
                return { ...store, contacts: filteredContacts };
            })
            .filter(store => store.contacts.length > 0);
    }, [allStores, searchTerm]);

    const totalFilteredContacts = useMemo(() => {
        return filteredStores.reduce((sum, store) => sum + store.contacts.length, 0);
    }, [filteredStores]);
    
    const handleToggleExpand = (storeId: string) => {
        setExpandedStoreId(prevId => prevId === storeId ? null : storeId);
    };

    const ViewToggle = () => (
        <div className="flex items-center p-1 bg-gray-200 rounded-lg">
            <button
                onClick={() => setViewMode('list')}
                title="List View"
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-brand-orange text-white' : 'text-gray-600 hover:bg-gray-300'}`}
            >
                <ListIcon />
            </button>
            <button
                onClick={() => setViewMode('card')}
                title="Card View"
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'card' ? 'bg-brand-orange text-white' : 'text-gray-600 hover:bg-gray-300'}`}
            >
                <CardIcon />
            </button>
        </div>
    );

    return (
        <>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                     <h2 className="text-xl font-bold text-gray-800">
                        {searchTerm 
                            ? `Found ${totalFilteredContacts} Contacts` 
                            : `All Contacts (${allContacts.length})`
                        }
                    </h2>
                    <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
                        <ViewToggle />
                        <input
                            type="text"
                            placeholder="Search by name or phone..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="block w-full md:w-48 px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm"
                        />
                        <button 
                            onClick={() => setUploadModalOpen(true)}
                            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center gap-2 whitespace-nowrap"
                        >
                            <UploadIcon /> Upload Contacts
                        </button>
                        <button 
                            disabled
                            title="Feature coming soon: Sync contacts from GENISIS"
                            className="bg-gray-200 text-gray-500 px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 cursor-not-allowed whitespace-nowrap"
                        >
                            <SyncIcon /> SYNC DEBTORS CONTACTS FROM GENISIS
                        </button>
                    </div>
                </div>

                {viewMode === 'list' && (
                    <div className="space-y-8">
                        {filteredStores.map(store => {
                            const currentPage = currentPageByStore[store.id] || 1;
                            const totalPages = Math.ceil(store.contacts.length / PAGE_SIZE);
                            const paginatedContacts = store.contacts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
                            const pageContactIds = paginatedContacts.map(c => c.id);
                            const areAllOnPageSelected = pageContactIds.length > 0 && pageContactIds.every(id => selectedContactIds.has(id));

                            return (
                                <div key={store.id}>
                                    <h3 className="text-lg font-semibold text-brand-orange mb-2">{store.name} <span className="text-gray-500 font-normal">({store.contacts.length} contacts)</span></h3>
                                    <div className="overflow-x-auto border rounded-lg">
                                        <table className="min-w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="py-3 px-4 w-12">
                                                        <input 
                                                            type="checkbox"
                                                            className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange"
                                                            checked={areAllOnPageSelected}
                                                            onChange={(e) => handleSelectPage(pageContactIds, e.target.checked)}
                                                            title="Select all on page"
                                                        />
                                                    </th>
                                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone Number</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {paginatedContacts.map(contact => (
                                                    <tr key={contact.id} className={`transition-colors ${selectedContactIds.has(contact.id) ? 'bg-orange-50' : ''}`}>
                                                        <td className="py-4 px-4">
                                                            <input 
                                                                type="checkbox"
                                                                className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange"
                                                                checked={selectedContactIds.has(contact.id)}
                                                                onChange={() => handleSelectContact(contact.id)}
                                                            />
                                                        </td>
                                                        <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{contact.name}</td>
                                                        <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">{contact.phone}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={(page) => handlePageChange(store.id, page)} />
                                </div>
                            );
                        })}
                    </div>
                )}

                {viewMode === 'card' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredStores.map(store => {
                            const isExpanded = expandedStoreId === store.id;
                            const currentPage = currentPageByStore[store.id] || 1;
                            const totalPages = Math.ceil(store.contacts.length / PAGE_SIZE);
                            const paginatedContacts = store.contacts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

                            return (
                                <div key={store.id} className="bg-gray-50 border border-gray-200 rounded-lg shadow-sm flex flex-col transition-all duration-300">
                                    <div 
                                        className="flex justify-between items-center p-4 cursor-pointer hover:bg-gray-100"
                                        onClick={() => handleToggleExpand(store.id)}
                                    >
                                        <h3 className="text-md font-semibold text-brand-orange pr-2">{store.name}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold bg-orange-100 text-brand-orange py-1 px-2.5 rounded-full whitespace-nowrap">{store.contacts.length}</span>
                                            <ChevronDownIcon className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                                        </div>
                                    </div>
                                    
                                    {isExpanded && (
                                        <div className="p-4 border-t border-gray-200">
                                            <div className="overflow-y-auto flex-grow pr-1" style={{maxHeight: '250px'}}>
                                                {store.contacts.length > 0 ? (
                                                    <ul className="space-y-3">
                                                        {paginatedContacts.map(contact => (
                                                            <li key={contact.id}>
                                                                <p className="text-sm font-medium text-gray-800 truncate">{contact.name}</p>
                                                                <p className="text-xs text-gray-500">{contact.phone}</p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <p className="text-xs text-gray-500 text-center">This store has no contacts matching the filter.</p> 
                                                )}
                                            </div>
                                            <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={(page) => handlePageChange(store.id, page)} />
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}


                {filteredStores.length === 0 && (
                    <p className="text-center py-16 text-gray-500">
                        {searchTerm 
                            ? 'No contacts found matching your search.' 
                            : 'There are no contacts to display. Start by adding a store and contacts.'
                        }
                    </p>
                )}
            </div>
            {isUploadModalOpen && (
                <UploadAllContactsModal 
                    allStores={allStores}
                    uploadContacts={uploadContacts}
                    onClose={() => setUploadModalOpen(false)}
                />
            )}
            {selectedContactIds.size > 0 && viewMode === 'list' && (
                <BulkActionsBar
                    count={selectedContactIds.size}
                    onAddToGroup={() => setAddToGroupModalOpen(true)}
                    onDelete={() => setBulkDeleteModalOpen(true)}
                    onClear={clearSelection}
                />
            )}
            {isAddToGroupModalOpen && (
                <AddToGroupModal
                    selectedCount={selectedContactIds.size}
                    selectedContactIds={selectedContactIds}
                    contactGroups={contactGroups}
                    addContactGroup={addContactGroup}
                    editContactGroup={editContactGroup}
                    onClose={() => { setAddToGroupModalOpen(false); clearSelection(); }}
                />
            )}
            {isBulkDeleteModalOpen && (
                <ConfirmBulkDeleteModal
                    count={selectedContactIds.size}
                    onConfirm={handleDeleteSelected}
                    onClose={() => setBulkDeleteModalOpen(false)}
                />
            )}
        </>
    );
};

const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const SyncIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 2v5h-5M3 12a9 9 0 0115.55-5.55L17 2M7 22v-5h5M21 12a9 9 0 01-15.55 5.55L7 22" /></svg>;
const ListIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>;
const CardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>;
const ChevronDownIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-gray-500 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>;
const GroupAddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M11 6a3 3 0 11-6 0 3 3 0 016 0zM14 17a6 6 0 00-12 0h12zM19 8a1 1 0 100-2h-1a1 1 0 100 2h1zM21 12a1 1 0 100-2h-1a1 1 0 100 2h1zM19 16a1 1 0 100-2h-1a1 1 0 100 2h1z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

export default ContactsView;