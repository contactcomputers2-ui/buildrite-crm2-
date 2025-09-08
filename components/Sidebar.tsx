import React from 'react';
import type { View, User } from '../types';
import DashboardIcon from '../src/components/icons/DashboardIcon';
import StoreIcon from '../src/components/icons/StoreIcon';
import ContactsIcon from '../src/components/icons/ContactsIcon';
import CampaignIcon from '../src/components/icons/CampaignIcon';
import GroupIcon from '../src/components/icons/GroupIcon';
import WhatsAppIcon from '../src/components/icons/WhatsAppIcon';
import MarketingIcon from '../src/components/icons/MarketingIcon';
import ReportsIcon from '../src/components/icons/ReportsIcon';
import UserIcon from '../src/components/icons/UserIcon';
import BriefcaseIcon from '../src/components/icons/BriefcaseIcon';
import BotIcon from '../src/components/icons/BotIcon';
import CliIcon from '../src/components/icons/CliIcon';
import LogoutIcon from '../src/components/icons/LogoutIcon';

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
  icon: React.ReactNode;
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

export default Sidebar;