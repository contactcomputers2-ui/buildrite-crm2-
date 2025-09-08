
import React, { useState } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import type { User } from '../types';

const UserManagementView: React.FC<CrmStore> = ({ users, addUser, editUser, deleteUser, currentUser }) => {
    const [isAddUserModalOpen, setAddUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [deletingUser, setDeletingUser] = useState<User | null>(null);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Users ({users.length})</h2>
                {currentUser.role === 'Admin' && (
                    <button
                        onClick={() => setAddUserModalOpen(true)}
                        className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center gap-2"
                    >
                        <PlusIcon /> Add User
                    </button>
                )}
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Code</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {users.map(user => (
                            <tr key={user.id}>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500 font-mono">{user.userCode}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">{user.department}</td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-500">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        user.role === 'Admin' ? 'bg-red-100 text-red-800' :
                                        user.role === 'Manager' ? 'bg-blue-100 text-blue-800' :
                                        'bg-green-100 text-green-800'
                                    }`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => setEditingUser(user)} className="text-brand-orange hover:text-orange-700">Edit</button>
                                        <button 
                                            onClick={() => setDeletingUser(user)} 
                                            className="text-red-600 hover:text-red-800 disabled:text-gray-400 disabled:cursor-not-allowed"
                                            disabled={user.id === currentUser.id}
                                            title={user.id === currentUser.id ? "Cannot delete yourself" : ""}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isAddUserModalOpen && <AddUserModal addUser={addUser} onClose={() => setAddUserModalOpen(false)} />}
            {editingUser && <EditUserModal user={editingUser} editUser={editUser} onClose={() => setEditingUser(null)} />}
            {deletingUser && <ConfirmDeleteModal user={deletingUser} deleteUser={deleteUser} onClose={() => setDeletingUser(null)} />}
        </div>
    );
};

const AddUserModal: React.FC<{ addUser: (userCode: string, name: string, password: string, department: string, role: User['role']) => void; onClose: () => void; }> = ({ addUser, onClose }) => {
    const [userCode, setUserCode] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [department, setDepartment] = useState('');
    const [role, setRole] = useState<User['role']>('Manager');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (userCode && name && password && department && role) {
            addUser(userCode, name, password, department, role);
            onClose();
        }
    };
    
    return <Modal title="Add New User" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="userCode" className="block text-sm font-medium text-gray-700">User Code</label>
                <input type="text" id="userCode" value={userCode} onChange={e => setUserCode(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
            <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
             <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700">Department</label>
                <input type="text" id="department" value={department} onChange={e => setDepartment(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
            </div>
             <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                <select id="role" value={role} onChange={e => setRole(e.target.value as User['role'])} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm">
                    <option>Manager</option>
                    <option>Marketing</option>
                    <option>Admin</option>
                </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Add User</button>
            </div>
        </form>
    </Modal>;
};

const EditUserModal: React.FC<{ user: User; editUser: CrmStore['editUser']; onClose: () => void; }> = ({ user, editUser, onClose }) => {
    const [formState, setFormState] = useState({
        name: user.name,
        password: '', // Leave blank to not change
        department: user.department,
        role: user.role,
    });
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setFormState(prev => ({...prev, [id]: value}));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const updates: Partial<User> = { ...formState };
        if (!updates.password) {
            delete updates.password;
        }
        editUser(user.id, updates);
        onClose();
    };

    return (
      <Modal title="Edit User" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">User Code</label>
                <input type="text" value={user.userCode} readOnly disabled className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md" />
            </div>
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                <input type="text" id="name" value={formState.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">New Password</label>
                <input type="password" id="password" value={formState.password} onChange={handleChange} placeholder="Leave blank to keep current" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700">Department</label>
                <input type="text" id="department" value={formState.department} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                <select id="role" value={formState.role} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                    <option>Manager</option>
                    <option>Marketing</option>
                    <option>Admin</option>
                </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700">Save Changes</button>
            </div>
        </form>
    </Modal>
    );
};

const ConfirmDeleteModal: React.FC<{ user: User; deleteUser: CrmStore['deleteUser']; onClose: () => void; }> = ({ user, deleteUser, onClose }) => (
    <Modal title="Delete User" onClose={onClose}>
        <p>Are you sure you want to delete the user "<strong>{user.name}</strong>"? This action cannot be undone.</p>
        <div className="flex justify-end gap-2 pt-4 mt-4">
            <button type="button" onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
            <button type="button" onClick={() => { deleteUser(user.id); onClose(); }} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700">Delete</button>
        </div>
    </Modal>
);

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

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;

export default UserManagementView;