import React from 'react';
import type { User } from '../../types';

const AccessDeniedView: React.FC<{ role: User['role'] }> = ({ role }) => (
  <div className="flex flex-col items-center justify-center h-full text-center bg-white p-6 rounded-lg shadow-md">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
    </svg>
    <h2 className="mt-4 text-3xl font-bold text-gray-800">Access Denied</h2>
    <p className="mt-2 text-lg text-gray-600">
      Your current role (<span className="font-semibold">{role}</span>) does not have permission to access this page.
    </p>
    <p className="mt-1 text-gray-500">Please contact an administrator if you believe this is an error.</p>
  </div>
);

export default AccessDeniedView;