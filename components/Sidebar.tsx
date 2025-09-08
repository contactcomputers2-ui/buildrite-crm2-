

import React from 'react';
import type { View, User } from '../types';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  currentUser: User;
  onOpenCli: () => void;
  onLogout: () => void;
}

const NavItem: React.FC<{
  viewName: View;
  label: string;
  icon: JSX.Element;
  currentView: View;
  setCurrentView: (view: View) => void;
}> = ({ viewName, label, icon, currentView, setCurrentView }) => {
  const isActive = currentView === viewName;
  return (
    <li
      onClick={() => setCurrentView(viewName)}
      className={`
        flex items-center p-3 my-1 rounded-lg cursor-pointer transition-all duration-200
        ${isActive
          ? 'bg-brand-orange text-white shadow-md'
          : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }
      `}
      aria-current={isActive ? 'page' : undefined}
    >
      {icon}
      <span className="ml-3 font-medium text-lg">{label}</span>
    </li>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, currentUser, onOpenCli, onLogout }) => {
  return (
    <div className="w-64 bg-slate-800 text-white flex flex-col p-4 shadow-lg">
      <div className="flex items-center mb-8 p-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-orange" viewBox="0 0 20 20" fill="currentColor">
            <path d="M18 0H2a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V2a2 2 0 00-2-2zM5 14l-1-1 4-4 4 4-1 1-3-3-3 3z"/>
        </svg>
        <h2 className="text-2xl font-bold ml-2 text-white">BUILDRITE</h2>
      </div>
      <nav className="flex-grow">
        <ul className="flex flex-col h-full">
          <div>
            <NavItem
              viewName="dashboard"
              label="Dashboard"
              icon={<DashboardIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <NavItem
              viewName="stores"
              label="Stores"
              icon={<StoreIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <NavItem
              viewName="contacts"
              label="All Contacts"
              icon={<ContactsIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <NavItem
              viewName="campaigns"
              label="Campaigns"
              icon={<CampaignIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <NavItem
              viewName="groups"
              label="Contact Groups"
              icon={<GroupIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <NavItem
              viewName="whatsapp"
              label="WhatsApp Mgt."
              icon={<WhatsAppIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <NavItem
              viewName="marketing"
              label="Marketing"
              icon={<MarketingIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <NavItem
              viewName="reports"
              label="Reports"
              icon={<ReportsIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            {currentUser.role === 'Admin' && (
              <NavItem
                viewName="users"
                label="User Management"
                icon={<UserIcon />}
                currentView={currentView}
                setCurrentView={setCurrentView}
              />
            )}
            <NavItem
              viewName="companyProfile"
              label="Company Profile"
              icon={<BriefcaseIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <div className="border-t border-slate-700 my-2"></div>
            <NavItem
              viewName="bot"
              label="Bot Assistant"
              icon={<BotIcon />}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
            <li
                onClick={onOpenCli}
                className="flex items-center p-3 my-1 rounded-lg cursor-pointer transition-all duration-200 text-slate-300 hover:bg-slate-700 hover:text-white"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') onOpenCli() }}
                aria-label="Open Mudslide CLI Instructions"
            >
                <CliIcon />
                <span className="ml-3 font-medium text-lg">Mudslide CLI</span>
            </li>
          </div>
          <li className="mt-auto">
             <div
                onClick={onLogout}
                className="flex items-center p-3 my-1 rounded-lg cursor-pointer transition-all duration-200 text-slate-300 hover:bg-red-800/50 hover:text-white"
                role="button"
            >
                <LogoutIcon />
                <span className="ml-3 font-medium text-lg">Logout</span>
            </div>
          </li>
        </ul>
      </nav>
      <div className="mt-4 p-2 text-center text-slate-400 text-sm">
        <p>BUILDRITE CRM</p>
        <p>&copy; {new Date().getFullYear()}</p>
      </div>
    </div>
  );
};


const DashboardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const StoreIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
);

const ContactsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-5.176-5.97M15 21h6v-1a6 6 0 00-9-5.197" />
    </svg>
);

const CampaignIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.834 9.168-4.789M12 12h.01" />
    </svg>
);

const GroupIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.124-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.124-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const WhatsAppIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
        <path d="M18 0H2a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V2a2 2 0 00-2-2zM5 14l-1-1 4-4 4 4-1 1-3-3-3 3z"/>
    </svg>
);

const MarketingIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
    </svg>
);

const ReportsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const BriefcaseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

const BotIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zM5.5 8.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6 13a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

const CliIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M4 6h16v12H4z" />
    </svg>
);

const LogoutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);


export default Sidebar;