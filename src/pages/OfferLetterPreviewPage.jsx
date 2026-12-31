import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Download,
  Printer,
  Pencil,
  ArrowLeft,
  FilePlus2,
} from 'lucide-react';
import { useLetters } from '../context/LetterContext';
import OfferLetterPreview from '../components/OfferLetterPreview';
import { generatePDF } from '../utils/generatePDF';

export default function OfferLetterPreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { letters, settings, getLetterById, notify } = useLetters();
  const [isDownloading, setIsDownloading] = useState(false);
  const docRef = useRef(null);

  const selectedLetter = useMemo(() => {
    if (id) return getLetterById(id);
    return letters[0] || null;
  }, [id, letters, getLetterById]);

  const handleDownloadPDF = async () => {
    if (!docRef.current || !selectedLetter) return;
    setIsDownloading(true);
    try {
      await generatePDF(
        docRef.current,
        `${selectedLetter.letterNumber || 'Offer-Letter'}-${
          selectedLetter.candidateName || 'Candidate'
        }.pdf`
      );
      notify('PDF downloaded successfully');
    } catch (err) {
      console.error(err);
      notify('Failed to download PDF', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  if (!selectedLetter) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h2 className="text-lg font-bold text-[#123B70]">
          No Offer Letters Available to Preview
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Create a new offer letter first, then return here for full-page A4
          inspection, PDF export, and printing.
        </p>
        <Link
          to="/create"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#C92535] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#A81D2B]"
        >
          <FilePlus2 className="h-4 w-4" />
          Create Offer Letter
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/letters')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            All Letters
          </button>

          {letters.length > 1 && (
            <select
              value={selectedLetter.id}
              onChange={(e) => navigate(`/preview/${e.target.value}`)}
              aria-label="Select offer letter to preview"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#123B70] focus:border-[#123B70] focus:outline-none"
            >
              {letters.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.letterNumber} — {item.candidateName}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`/edit/${selectedLetter.id}`)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit Letter
          </button>
          <button
            type="button"
            disabled={isDownloading}
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#123B70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D2C56] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {isDownloading ? 'Generating PDF...' : 'Download PDF'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C92535] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A81D2B]"
          >
            <Printer className="h-4 w-4" />
            Print Letter
          </button>
        </div>
      </div>

      {/* A4 Document Container */}
      <div className="rounded-xl border border-slate-200 bg-slate-200/70 p-3 sm:p-6 print:border-none print:bg-white print:p-0">
        <OfferLetterPreview
          data={selectedLetter}
          settings={settings}
          documentRef={docRef}
        />
      </div>
    </div>
  );
}
