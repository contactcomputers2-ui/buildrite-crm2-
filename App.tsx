import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import StoresView from './components/StoresView';
import CampaignsView from './components/CampaignsView';
import ContactsView from './components/ContactsView';
import WhatsAppView from './components/WhatsAppView';
import MarketingView from './components/MarketingView';
import ReportsView from './components/ReportsView';
import UserManagementView from './components/UserManagementView';
import BotView from './components/BotView';
import { useCrmStore } from './hooks/useCrmStore';
import type { View, User } from './types';
import GroupsView from './components/GroupsView';
import CompanyProfileView from './components/CompanyProfileView';
import CliModal from './components/CliModal';
import LoginView from './components/LoginView';
import MudslideLoginModal from './components/MudslideLoginModal';
import LocalCommandRunnerModal from './components/LocalCommandRunnerModal';
import AccessDeniedView from './src/components/AccessDeniedView';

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

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const crmStore = useCrmStore();
  const { currentUser, login, logout } = crmStore;
  const [isCliModalOpen, setCliModalOpen] = useState(false);
  
  if (!currentUser) {
    return <LoginView onLogin={login} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        // FIX: Removed unnecessary setCurrentView prop that was causing a type error.
        return <DashboardView {...crmStore} currentUser={currentUser} />;
      case 'stores':
        return <StoresView {...crmStore} currentUser={currentUser} />;
      case 'contacts':
        return <ContactsView {...crmStore} currentUser={currentUser} />;
      case 'campaigns':
        return <CampaignsView {...crmStore} currentUser={currentUser} />;
      case 'groups':
        return <GroupsView {...crmStore} currentUser={currentUser} />;
      case 'whatsapp':
        return <WhatsAppView {...crmStore} currentUser={currentUser} />;
      case 'marketing':
        return <MarketingView allStores={crmStore.allStores} marketingAssets={crmStore.marketingAssets} addMarketingAsset={crmStore.addMarketingAsset} />;
      case 'reports':
        return <ReportsView {...crmStore} currentUser={currentUser} />;
      case 'users':
        return currentUser.role === 'Admin'
          ? <UserManagementView {...crmStore} currentUser={currentUser} />
          : <AccessDeniedView role={currentUser.role} />;
      case 'companyProfile':
        return <CompanyProfileView {...crmStore} currentUser={currentUser} />;
      case 'bot':
        return <BotView {...crmStore} currentUser={currentUser} />;
      default:
        // FIX: Removed unnecessary setCurrentView prop that was causing a type error.
        return <DashboardView {...crmStore} currentUser={currentUser} />;
    }
  };
  
  const viewTitle: Record<View, string> = {
    dashboard: 'Dashboard',
    stores: 'Stores & Contacts',
    contacts: 'All Contacts',
    campaigns: 'Campaign Management',
    groups: 'Contact Groups',
    whatsapp: 'WhatsApp Management',
    marketing: 'Marketing',
    reports: 'Reports',
    users: 'User Management',
    companyProfile: 'Company Profile',
    bot: 'Bot Assistant',
  };

  return (
    <div className="flex h-screen font-sans">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} currentUser={currentUser} onOpenCli={() => setCliModalOpen(true)} onLogout={logout} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-slate-800 p-4 z-10 shadow-md flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">{viewTitle[currentView]}</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">Logged in as:</span>
            <span className="font-semibold text-white bg-slate-700 px-3 py-1 rounded-md">{currentUser.name} ({currentUser.role})</span>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6 bg-gray-100">
          {renderView()}
        </div>
      </main>
      <MudslideLoginModal
        state={crmStore.mudslideLoginState}
        onClose={crmStore.resetMudslideLogin}
      />
      <LocalCommandRunnerModal
        status={crmStore.localRunStatus}
        logs={crmStore.localRunLogs}
        progress={crmStore.localRunProgress}
        onClose={crmStore.resetLocalRun}
      />
      <CliModal isOpen={isCliModalOpen} onClose={() => setCliModalOpen(false)} />
    </div>
  );
};

export default App;