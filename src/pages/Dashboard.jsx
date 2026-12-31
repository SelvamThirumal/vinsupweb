import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  CalendarDays,
  FileEdit,
  CheckCircle2,
  FilePlus2,
  Files,
  Settings as SettingsIcon,
  Search,
} from 'lucide-react';
import { useLetters } from '../context/LetterContext';
import DashboardCard from '../components/DashboardCard';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { OfferLetterDocument } from '../components/OfferLetterPreview';
import { generatePDF } from '../utils/generatePDF';

export default function Dashboard() {
  const navigate = useNavigate();
  const { letters, stats, settings, deleteLetter, notify } = useLetters();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeExportLetter, setActiveExportLetter] = useState(null);
  const exportDocRef = useRef(null);

  const filteredLetters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return letters.filter((letter) => {
      const matchesSearch =
        !q ||
        letter.candidateName?.toLowerCase().includes(q) ||
        letter.letterNumber?.toLowerCase().includes(q) ||
        letter.designation?.toLowerCase().includes(q) ||
        letter.department?.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'ALL' || letter.status === statusFilter;
      const matchesType =
        typeFilter === 'ALL' || letter.letterType === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [letters, searchQuery, statusFilter, typeFilter]);

  const handleDownloadRow = async (letter) => {
    setActiveExportLetter(letter);
    await new Promise((r) => setTimeout(r, 80));
    try {
      await generatePDF(
        exportDocRef.current,
        `${letter.letterNumber || 'Offer-Letter'}-${letter.candidateName || 'Candidate'}.pdf`
      );
      notify(`Downloaded PDF for ${letter.candidateName}`);
    } catch (err) {
      console.error(err);
      notify('Failed to generate PDF. Please try again.', 'error');
    }
  };

  const handlePrintRow = async (letter) => {
    setActiveExportLetter(letter);
    await new Promise((r) => setTimeout(r, 80));
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Hidden Print / PDF Target for Direct Row Actions */}
      {activeExportLetter && (
        <div
          className="fixed left-[-10000px] top-0 print:static print:left-0 print-only-container"
          aria-hidden="true"
        >
          <OfferLetterDocument
            data={activeExportLetter}
            settings={settings}
            innerRef={exportDocRef}
          />
        </div>
      )}

      {/* Summary Cards */}
      <section
        aria-label="Offer Letter Summary"
        className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardCard
          title="Total Offer Letters"
          value={stats.total}
          subtitle="All saved records"
          icon={FileText}
          accent="navy"
        />
        <DashboardCard
          title="This Month's Letters"
          value={stats.thisMonth}
          subtitle="Issued or drafted this month"
          icon={CalendarDays}
          accent="red"
        />
        <DashboardCard
          title="Draft Letters"
          value={stats.drafts}
          subtitle="Saved for review"
          icon={FileEdit}
          accent="amber"
        />
        <DashboardCard
          title="Generated Letters"
          value={stats.generated}
          subtitle="Finalized offer letters"
          icon={CheckCircle2}
          accent="emerald"
        />
      </section>

      {/* Quick Actions */}
      <section
        aria-label="Quick Actions"
        className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-base font-bold text-[#123B70]">Quick Actions</h2>
            <p className="text-xs text-slate-500">
              Create, inspect, or configure VINSUP Skill Academy letterheads
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/create"
              className="inline-flex items-center gap-2 rounded-lg bg-[#C92535] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A81D2B]"
            >
              <FilePlus2 className="h-4 w-4" />
              Create New Offer Letter
            </Link>
            <Link
              to="/letters"
              className="inline-flex items-center gap-2 rounded-lg bg-[#123B70] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0D2C56]"
            >
              <Files className="h-4 w-4" />
              View All Letters
            </Link>
            <Link
              to="/settings"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <SettingsIcon className="h-4 w-4" />
              Organization Settings
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Offer Letters + Search & Filter */}
      <section aria-label="Recent Offer Letters" className="no-print space-y-4">
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-bold text-[#123B70]">
              Recent Offer Letters
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredLetters.length} of {letters.length} letter(s)
            </p>
          </div>

          <search className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[210px] sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidate, ID, role..."
                aria-label="Search recent offer letters"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none focus:ring-2 focus:ring-[#123B70]/20"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by letter type"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="Offer Letter">Offer Letter</option>
              <option value="Appointment Letter">Appointment Letter</option>
              <option value="Relieving Letter">Relieving Letter</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none"
            >
              <option value="ALL">All Status</option>
              <option value="Generated">Generated</option>
              <option value="Draft">Draft</option>
            </select>
          </search>
        </div>

        <DataTable
          letters={filteredLetters.slice(0, 10)}
          caption="Recent Offer Letters"
          onView={(letter) => navigate(`/preview/${letter.id}`)}
          onEdit={(letter) => navigate(`/edit/${letter.id}`)}
          onDownload={handleDownloadRow}
          onPrint={handlePrintRow}
          onDelete={(letter) => setDeleteTarget(letter)}
        />
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Offer Letter?"
        message={`Are you sure you want to permanently delete ${
          deleteTarget?.letterNumber || 'this letter'
        } for ${deleteTarget?.candidateName || 'this candidate'}?`}
        confirmLabel="Delete Letter"
        onConfirm={() => {
          if (deleteTarget) {
            deleteLetter(deleteTarget.id);
            notify(`Deleted letter for ${deleteTarget.candidateName}`);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
