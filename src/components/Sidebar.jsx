import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus2,
  Files,
  Settings,
  Eye,
  X,
  GraduationCap,
} from 'lucide-react';
import { useLetters } from '../context/LetterContext';

const navItems = [
  { to: '/', label: 'Admin Dashboard', icon: LayoutDashboard, end: true },
  { to: '/create', label: 'Create Offer Letter', icon: FilePlus2 },
  { to: '/preview', label: 'Offer Letter Preview', icon: Eye },
  { to: '/letters', label: 'Generated Letters', icon: Files },
  { to: '/settings', label: 'Organization Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { settings } = useLetters();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden no-print"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Navigation"
        className={`no-print fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col overflow-y-auto bg-[#123B70] text-white transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#123B70] shadow-sm">
              <GraduationCap className="h-6 w-6 text-[#C92535]" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-wide text-white">
                {settings.organizationName || 'VINSUP SKILL ACADEMY'}
              </p>
              <p className="truncate text-[11px] text-blue-100/80">
                HR Letter Suite
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-blue-100 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#C92535] text-white shadow-sm'
                      : 'text-blue-100/90 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Info */}
        <div className="border-t border-white/15 px-5 py-4 text-xs text-blue-100/75">
          <p className="font-medium text-white/90">Coimbatore Campus</p>
          <p className="mt-0.5 leading-relaxed">
            Ganapathy, Coimbatore – 641006
          </p>
        </div>
      </aside>
    </>
  );
}
