import React, { useState, useMemo } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import type { Contact, ContactGroup } from '../types';

const GroupsView: React.FC<CrmStore> = ({ contactGroups, allContacts, addContactGroup, editContactGroup, deleteContactGroup }) => {
    const [isEditorOpen, setEditorOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState<ContactGroup | null>(null);
    const [deletingGroup, setDeletingGroup] = useState<ContactGroup | null>(null);

    const handleCreate = () => {
        setEditingGroup(null);
        setEditorOpen(true);
    };

    const handleEdit = (group: ContactGroup) => {
        setEditingGroup(group);
        setEditorOpen(true);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Contact Groups ({contactGroups.length})</h2>
                <button
                    onClick={handleCreate}
                    className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center gap-2"
                >
                    <PlusIcon /> Create Group
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Group Name</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contacts</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {contactGroups.map(group => (
                            <tr key={group.id}>
                                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{group.name}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">{group.contactIds.length}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">{new Date(group.createdAt).toLocaleDateString()}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => handleEdit(group)} className="text-brand-orange hover:text-orange-700">Edit</button>
                                    <button onClick={() => setDeletingGroup(group)} className="text-red-600 hover:text-red-800 ml-4">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {contactGroups.length === 0 && (
                    <p className="text-center py-8 text-gray-500">No contact groups found. Create one to get started.</p>
                )}
            </div>

            {isEditorOpen && (
                <GroupEditorModal
                    group={editingGroup}
                    allContacts={allContacts}
                    addContactGroup={addContactGroup}
                    editContactGroup={editContactGroup}
                    onClose={() => setEditorOpen(false)}
                />
            )}
            {deletingGroup && (
                <ConfirmDeleteModal
                    group={deletingGroup}
                    deleteContactGroup={deleteContactGroup}
                    onClose={() => setDeletingGroup(null)}
                />
            )}
        </div>
    );
};

const GroupEditorModal: React.FC<{
    group: ContactGroup | null;
    allContacts: Contact[];
    addContactGroup: CrmStore['addContactGroup'];
    editContactGroup: CrmStore['editContactGroup'];
    onClose: () => void;
}> = ({ group, allContacts, addContactGroup, editContactGroup, onClose }) => {
    const [name, setName] = useState(group?.name || '');
    const [selectedContactIds, setSelectedContactIds] = useState<Set<string>>(new Set(group?.contactIds || []));
    const [searchTerm, setSearchTerm] = useState('');
    
    const isEditing = group !== null;

    const filteredContacts = useMemo(() => {
        if (!searchTerm) return allContacts;
        return allContacts.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [searchTerm, allContacts]);

    const handleToggleContact = (contactId: string) => {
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return;
        const contactIds = Array.from(selectedContactIds);

        if (isEditing) {
            editContactGroup(group.id, { name, contactIds });
        } else {
            addContactGroup(name, contactIds);
        }
        onClose();
    };

    return (
        <Modal title={isEditing ? 'Edit Contact Group' : 'Create Contact Group'} onClose={onClose} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4 flex flex-col" style={{height: '60vh'}}>
                <div>
                    <label htmlFor="group-name" className="block text-sm font-medium text-gray-700">Group Name</label>
                    <input type="text" id="group-name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" autoFocus />
                </div>
                <div className="flex-grow flex flex-col min-h-0">
                    <label className="block text-sm font-medium text-gray-700">Contacts ({selectedContactIds.size} selected)</label>
                    <input type="text" placeholder="Search contacts..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                    <div className="mt-2 border rounded-md flex-grow overflow-y-auto">
                        {filteredContacts.map(contact => (
                            <label key={contact.id} className="flex items-center p-2 hover:bg-gray-50 cursor-pointer border-b last:border-b-0">
                                <input type="checkbox" checked={selectedContactIds.has(contact.id)} onChange={() => handleToggleContact(contact.id)} className="h-4 w-4 text-brand-orange border-gray-300 rounded focus:ring-brand-orange"/>
                                <span className="ml-3 text-sm">{contact.name}</span>
                            </label>
                        ))}
                    </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t">
                    <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                    <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">{isEditing ? 'Save Changes' : 'Create Group'}</button>
                </div>
            </form>
        </Modal>
    );
};

const ConfirmDeleteModal: React.FC<{ group: ContactGroup; deleteContactGroup: CrmStore['deleteContactGroup']; onClose: () => void; }> = ({ group, deleteContactGroup, onClose }) => (
    <Modal title="Delete Contact Group" onClose={onClose}>
        <p>Are you sure you want to delete the group "<strong>{group.name}</strong>"? This action cannot be undone.</p>
        <div className="flex justify-end gap-2 pt-4 mt-4">
            <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
            <button type="button" onClick={() => { deleteContactGroup(group.id); onClose(); }} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Delete</button>
        </div>
    </Modal>
);

const Modal: React.FC<{ title: string, onClose: () => void, children: React.ReactNode, size?: 'md' | 'lg' }> = ({ title, onClose, children, size = 'md' }) => (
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

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;

export default GroupsView;
