import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FilePlus2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLetters } from '../context/LetterContext';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { OfferLetterDocument } from '../components/OfferLetterPreview';
import { generatePDF } from '../utils/generatePDF';

export default function GeneratedLetters() {
  const navigate = useNavigate();
  const { letters, settings, duplicateLetter, deleteLetter, notify } =
    useLetters();

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [exportLetter, setExportLetter] = useState(null);
  const exportDocRef = useRef(null);

  const departments = useMemo(() => {
    const set = new Set();
    letters.forEach((l) => {
      if (l.department?.trim()) set.add(l.department.trim());
    });
    return Array.from(set).sort();
  }, [letters]);

  const filteredLetters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return letters.filter((letter) => {
      const matchesSearch =
        !q ||
        letter.candidateName?.toLowerCase().includes(q) ||
        letter.letterNumber?.toLowerCase().includes(q) ||
        letter.designation?.toLowerCase().includes(q);
      const matchesDept =
        departmentFilter === 'ALL' ||
        letter.department?.trim() === departmentFilter;
      const matchesType =
        typeFilter === 'ALL' || letter.letterType === typeFilter;
      const matchesStatus =
        statusFilter === 'ALL' || letter.status === statusFilter;
      return matchesSearch && matchesDept && matchesType && matchesStatus;
    });
  }, [letters, searchQuery, departmentFilter, typeFilter, statusFilter]);

  const handleDownload = async (letter) => {
    setExportLetter(letter);
    await new Promise((r) => setTimeout(r, 80));
    try {
      await generatePDF(
        exportDocRef.current,
        `${letter.letterNumber || 'Offer-Letter'}-${
          letter.candidateName || 'Candidate'
        }.pdf`
      );
      notify(`Downloaded PDF for ${letter.candidateName}`);
    } catch (err) {
      console.error(err);
      notify('Failed to download PDF', 'error');
    }
  };

  const handlePrint = async (letter) => {
    setExportLetter(letter);
    await new Promise((r) => setTimeout(r, 80));
    window.print();
  };

  const handleDuplicate = (letter) => {
    const copy = duplicateLetter(letter.id);
    if (copy) {
      notify(`Duplicated as ${copy.letterNumber} (Draft)`);
    }
  };

  return (
    <div className="space-y-5">
      {exportLetter && (
        <div
          className="fixed left-[-10000px] top-0 print:static print:left-0 print-only-container"
          aria-hidden="true"
        >
          <OfferLetterDocument
            data={exportLetter}
            settings={settings}
            innerRef={exportDocRef}
          />
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#123B70]">
              All Saved Letters
            </h2>
            <p className="text-xs text-slate-500">
              {filteredLetters.length} of {letters.length} record(s)
            </p>
          </div>

          <search className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px] sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by candidate name..."
                aria-label="Search by candidate name"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none focus:ring-2 focus:ring-[#123B70]/20"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none"
            >
              <option value="ALL">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by letter type"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none"
            >
              <option value="ALL">All Letter Types</option>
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

            <Link
              to="/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C92535] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#A81D2B]"
            >
              <FilePlus2 className="h-4 w-4" />
              Create New
            </Link>
          </search>
        </div>
      </div>

      {/* Letters Table */}
      <div className="no-print">
        <DataTable
          letters={filteredLetters}
          caption="Generated Offer and Appointment Letters"
          showCreatedDate
          showDuplicate
          onView={(letter) => navigate(`/preview/${letter.id}`)}
          onEdit={(letter) => navigate(`/edit/${letter.id}`)}
          onDownload={handleDownload}
          onPrint={handlePrint}
          onDuplicate={handleDuplicate}
          onDelete={(letter) => setDeleteTarget(letter)}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Offer Letter?"
        message={`Are you sure you want to delete ${
          deleteTarget?.letterNumber || 'this letter'
        } for ${deleteTarget?.candidateName || 'this candidate'}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) {
            deleteLetter(deleteTarget.id);
            notify(`Deleted letter ${deleteTarget.letterNumber}`);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
