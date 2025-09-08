import React, { useState } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import type { CompanyProfile, User } from '../types';
import PencilIcon from '../src/components/icons/PencilIcon';
import LocationMarkerIcon from '../src/components/icons/LocationMarkerIcon';
import PhoneIcon from '../src/components/icons/PhoneIcon';
import MailIcon from '../src/components/icons/MailIcon';
import GlobeIcon from '../src/components/icons/GlobeIcon';
import SocialIcon from '../src/components/icons/SocialIcon';

// Helper component for displaying info fields
const InfoField: React.FC<{ label: string; value?: string; link?: string; icon: React.ReactNode; }> = ({ label, value, link, icon }) => (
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

export default CompanyProfileView;