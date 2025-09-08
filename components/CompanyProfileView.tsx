import React, { useState } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import type { CompanyProfile, User } from '../types';

// Helper component for displaying info fields
const InfoField: React.FC<{ label: string; value?: string; link?: string; icon: JSX.Element; }> = ({ label, value, link, icon }) => (
    <div className="flex items-start p-3">
        <div className="flex-shrink-0 text-gray-500">{icon}</div>
        <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">{label}</p>
            {link ? (
                <a href={link} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-orange hover:underline break-all">{value}</a>
            ) : (
                <p className="text-sm text-gray-900">{value || 'Not set'}</p>
            )}
        </div>
    </div>
);

// Helper component for form inputs
const InputField: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; }> = ({ label, name, value, onChange, type = 'text' }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
        <input type={type} id={name} name={name} value={value} onChange={onChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-orange focus:border-brand-orange sm:text-sm" />
    </div>
);

const CompanyProfileView: React.FC<CrmStore> = ({ companyProfile, updateCompanyProfile, currentUser }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formState, setFormState] = useState<CompanyProfile>(companyProfile);

    const canEdit = currentUser.role === 'Admin' || currentUser.role === 'Manager';

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSocialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({
            ...prev,
            socials: { ...prev.socials, [name]: value }
        }));
    };

    const handleSave = () => {
        updateCompanyProfile(formState);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormState(companyProfile);
        setIsEditing(false);
    };

    const currentData = isEditing ? formState : companyProfile;

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center">
                    <div className="flex items-center">
                        <div className="w-16 h-16 bg-brand-orange text-white flex items-center justify-center rounded-full text-3xl font-bold">
                            {currentData.name.charAt(0)}
                        </div>
                        <div className="ml-4">
                            <h2 className="text-3xl font-bold text-gray-800">{currentData.name}</h2>
                            <p className="text-gray-600">Company Profile Management</p>
                        </div>
                    </div>
                    {canEdit && !isEditing && (
                        <button onClick={() => setIsEditing(true)} className="bg-brand-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center gap-2">
                            <PencilIcon /> Edit Profile
                        </button>
                    )}
                </div>
            </div>

            {isEditing ? (
                // EDIT MODE
                <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Company Name</label>
                        <input type="text" id="name" name="name" value={formState.name} onChange={handleInputChange} className="mt-1 block w-full text-2xl font-bold p-2 border border-gray-300 rounded-md"/>
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Company Description</label>
                        <textarea id="description" name="description" value={formState.description} onChange={handleInputChange} rows={4} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"></textarea>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2">Contact Information</h3>
                            <InputField label="Address" name="address" value={formState.address} onChange={handleInputChange} />
                            <InputField label="Phone Number" name="phone" value={formState.phone} onChange={handleInputChange} type="tel" />
                            <InputField label="Email Address" name="email" value={formState.email} onChange={handleInputChange} type="email" />
                            <InputField label="Website" name="website" value={formState.website} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-4">
                             <h3 className="text-lg font-semibold border-b pb-2">Social Media Links</h3>
                             <InputField label="Twitter URL" name="twitter" value={formState.socials.twitter} onChange={handleSocialChange} />
                             <InputField label="LinkedIn URL" name="linkedin" value={formState.socials.linkedin} onChange={handleSocialChange} />
                             <InputField label="Facebook URL" name="facebook" value={formState.socials.facebook} onChange={handleSocialChange} />
                        </div>
                    </div>
                     <div className="flex justify-end gap-2 pt-4">
                        <button onClick={handleCancel} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                        <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700">Save Changes</button>
                    </div>
                </div>
            ) : (
                // VIEW MODE
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-bold text-gray-800 border-b pb-3 mb-4">About {companyProfile.name}</h3>
                        <p className="text-gray-700 whitespace-pre-wrap">{companyProfile.description}</p>
                    </div>
                    <div className="space-y-6">
                        <div className="bg-white p-4 rounded-lg shadow-md">
                            <h3 className="text-lg font-semibold text-gray-800 px-3 pb-2 mb-2 border-b">Contact Details</h3>
                            <InfoField label="Address" value={companyProfile.address} icon={<LocationMarkerIcon />} />
                            <InfoField label="Phone" value={companyProfile.phone} link={`tel:${companyProfile.phone}`} icon={<PhoneIcon />} />
                            <InfoField label="Email" value={companyProfile.email} link={`mailto:${companyProfile.email}`} icon={<MailIcon />} />
                            <InfoField label="Website" value={companyProfile.website} link={companyProfile.website} icon={<GlobeIcon />} />
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-md">
                            <h3 className="text-lg font-semibold text-gray-800 px-3 pb-2 mb-2 border-b">Social Media</h3>
                            <InfoField label="Twitter" value={companyProfile.socials.twitter} link={companyProfile.socials.twitter} icon={<SocialIcon type="twitter"/>} />
                            <InfoField label="LinkedIn" value={companyProfile.socials.linkedin} link={companyProfile.socials.linkedin} icon={<SocialIcon type="linkedin"/>} />
                            <InfoField label="Facebook" value={companyProfile.socials.facebook} link={companyProfile.socials.facebook} icon={<SocialIcon type="facebook"/>} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- ICONS ---
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>;
const LocationMarkerIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>;
const PhoneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>;
const MailIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>;
const GlobeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.527-1.973 6.002 6.002 0 011.912 2.706C15.988 8.45 16 9.225 16 10c0 .775-.012 1.55-.04 2.318a6.01 6.01 0 01-1.912 2.706C13.488 14.27 13.026 14 12.5 14a1.5 1.5 0 01-1.5-1.5v-.5a2 2 0 00-4 0v.5A1.5 1.5 0 016 14c-.526 0-.988.27-1.258.484a6.008 6.008 0 01-1.912-2.706A6.005 6.005 0 014 10c0-.775.012-1.55.04-2.318z" clipRule="evenodd" /></svg>;
const SocialIcon: React.FC<{ type: 'twitter' | 'linkedin' | 'facebook' }> = ({ type }) => {
    if (type === 'twitter') return <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616v.064c0 2.298 1.634 4.212 3.793 4.649-.418.113-.863.173-1.325.173-.305 0-.6-.029-.888-.084.618 1.895 2.413 3.273 4.545 3.311-1.621 1.272-3.666 2.03-5.885 2.03-.382 0-.759-.022-1.129-.066 2.092 1.352 4.582 2.132 7.24 2.132 8.683 0 13.44-7.185 13.44-13.44 0-.204 0-.408-.013-.61A9.617 9.617 0 0024 4.557z"/></svg>;
    if (type === 'linkedin') return <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22.23 0H1.77C.79 0 0 .79 0 1.77v20.46C0 23.21.79 24 1.77 24h20.46c.98 0 1.77-.79 1.77-1.77V1.77C24 .79 23.21 0 22.23 0zM7.06 20.45H3.53V9h3.53v11.45zM5.3 7.52c-1.11 0-2.01-.9-2.01-2.01s.9-2.01 2.01-2.01 2.01.9 2.01 2.01-.9 2.01-2.01 2.01zm15.15 12.93h-3.52V14.8c0-1.34-.02-3.07-1.87-3.07-1.87 0-2.16 1.46-2.16 2.97v5.75h-3.52V9h3.38v1.54h.05c.47-.88 1.62-1.82 3.33-1.82 3.56 0 4.22 2.34 4.22 5.38v6.35z"/></svg>;
    if (type === 'facebook') return <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35C.59 0 0 .59 0 1.325v21.35C0 23.41.59 24 1.325 24H12.82v-9.29H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.735 0 1.325-.59 1.325-1.325V1.325C24 .59 23.41 0 22.675 0z"/></svg>;
    return null;
}

export default CompanyProfileView;
