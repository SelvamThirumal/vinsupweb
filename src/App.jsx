import React, { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from 'react-router-dom';
import { LetterProvider, useLetters } from './context/LetterContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ToastContainer from './components/ToastContainer';
import Dashboard from './pages/Dashboard';
import CreateOfferLetter from './pages/CreateOfferLetter';
import OfferLetterPreviewPage from './pages/OfferLetterPreviewPage';
import GeneratedLetters from './pages/GeneratedLetters';
import Settings from './pages/Settings';

const getPageMeta = (companyName) => [
  {
    match: (path) => path === '/',
    title: 'Admin Dashboard',
    subtitle: `Manage ${companyName} offer, appointment & relieving letters`,
  },
  {
    match: (path) => path === '/create',
    title: 'Create Letter',
    subtitle: `Fill details for ${companyName} with live A4 preview`,
  },
  {
    match: (path) => path.startsWith('/edit/'),
    title: 'Edit Letter',
    subtitle: `Update details for ${companyName} and regenerate A4 document`,
  },
  {
    match: (path) => path.startsWith('/preview'),
    title: 'Letter Preview',
    subtitle: 'A4 print-ready view, PDF export, and browser print',
  },
  {
    match: (path) => path === '/letters',
    title: 'Generated Letters',
    subtitle: 'Search, filter, duplicate, download, and manage saved letters',
  },
  {
    match: (path) => path === '/settings',
    title: 'Organization Settings',
    subtitle: 'Configure letterhead, contact details, and defaults',
  },
];

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { activeCompany } = useLetters();

  const pageMeta = getPageMeta(activeCompany.name);
  const meta =
    pageMeta.find((item) => item.match(location.pathname)) || pageMeta[0];

  return (
    <div className="flex min-h-screen bg-slate-50 text-[#252525]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64 print:pl-0">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 print:p-0 print:m-0">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<CreateOfferLetter />} />
            <Route path="/edit/:id" element={<CreateOfferLetter />} />
            <Route path="/preview" element={<OfferLetterPreviewPage />} />
            <Route path="/preview/:id" element={<OfferLetterPreviewPage />} />
            <Route path="/letters" element={<GeneratedLetters />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <LetterProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </LetterProvider>
  );
}
