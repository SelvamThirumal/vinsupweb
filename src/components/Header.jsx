import React from 'react';
import { Menu, FilePlus2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Header({ title, subtitle, onOpenMenu, actions }) {
  return (
    <header className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-[#123B70] sm:text-xl">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-xs text-slate-500 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {actions}
          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-lg bg-[#C92535] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A81D2B]"
          >
            <FilePlus2 className="h-4 w-4" />
            <span className="hidden sm:inline">New Offer Letter</span>
            <span className="sm:hidden">New</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
