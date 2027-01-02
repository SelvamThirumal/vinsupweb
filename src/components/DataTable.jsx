import React from 'react';
import {
  Eye,
  Pencil,
  Download,
  Printer,
  Trash2,
  Copy,
  FileText,
} from 'lucide-react';
import { formatINR } from '../utils/calculateSalary';
import { formatShortDate } from '../utils/generateLetterNumber';
import { getCompanyConfig } from '../utils/companies';

export default function DataTable({
  letters,
  caption = 'Offer and Appointment Letters',
  showDuplicate = false,
  showCreatedDate = false,
  showSalary = true,
  onView,
  onEdit,
  onDownload,
  onPrint,
  onDuplicate,
  onDelete,
  emptyTitle = 'No offer letters found',
  emptyDescription = 'Create your first offer letter or adjust your search filters.',
}) {
  if (!letters || letters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <FileText className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-800">
          {emptyTitle}
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption}
      className="table-wrapper responsive-table rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#123B70]"
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600 border-b border-slate-200">
          <tr>
            <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
              Letter Number
            </th>
            <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
              Candidate Name
            </th>
            <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
              Designation
            </th>
            <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
              Department
            </th>
            {showCreatedDate && (
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Created Date
              </th>
            )}
            <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
              Joining Date
            </th>
            {showSalary && (
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Gross Salary
              </th>
            )}
            <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
              Status
            </th>
            <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {letters.map((letter) => (
            <tr
              key={letter.id}
              className="transition-colors hover:bg-slate-50/80"
            >
              <th
                scope="row"
                data-label="Letter Number"
                className="px-4 py-3.5 font-semibold text-[#123B70] whitespace-nowrap"
              >
                <div>{letter.letterNumber}</div>
                <div className="text-[11px] font-normal text-slate-500">
                  {letter.letterType}
                </div>
                <div className="text-[10.5px] font-medium text-[#C92535]">
                  {
                    getCompanyConfig(
                      letter.company || letter.organizationName
                    ).name
                  }
                </div>
              </th>
              <td
                data-label="Candidate Name"
                className="px-4 py-3.5 font-medium text-[#252525]"
              >
                <div>{letter.candidateName}</div>
                {letter.email && (
                  <div className="text-xs text-slate-500">{letter.email}</div>
                )}
              </td>
              <td data-label="Designation" className="px-4 py-3.5 text-slate-700">
                {letter.designation}
              </td>
              <td data-label="Department" className="px-4 py-3.5 text-slate-700">
                {letter.department}
              </td>
              {showCreatedDate && (
                <td
                  data-label="Created Date"
                  className="px-4 py-3.5 text-slate-600 whitespace-nowrap"
                >
                  {formatShortDate(letter.createdAt || letter.letterDate)}
                </td>
              )}
              <td
                data-label="Joining Date"
                className="px-4 py-3.5 text-slate-600 whitespace-nowrap"
              >
                {formatShortDate(letter.joiningDate)}
              </td>
              {showSalary && (
                <td
                  data-label="Compensation / Relieved"
                  className="px-4 py-3.5 font-semibold text-slate-800 whitespace-nowrap tabular-nums"
                >
                  {letter.letterType === 'Relieving Letter' ? (
                    <span className="text-xs font-medium text-slate-600">
                      Relieved {formatShortDate(letter.relievingDate)}
                    </span>
                  ) : (
                    formatINR(letter.grossMonthly)
                  )}
                </td>
              )}
              <td data-label="Status" className="px-4 py-3.5 whitespace-nowrap">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    letter.status === 'Draft'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {letter.status || 'Generated'}
                </span>
              </td>
              <td
                data-label="Actions"
                className="px-4 py-3.5 text-right whitespace-nowrap"
              >
                <div className="inline-flex items-center justify-end gap-1">
                  {onView && (
                    <button
                      type="button"
                      onClick={() => onView(letter)}
                      title="View Letter"
                      aria-label={`View offer letter for ${letter.candidateName}`}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#123B70]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  )}
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(letter)}
                      title="Edit Letter"
                      aria-label={`Edit offer letter for ${letter.candidateName}`}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#123B70]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  {onDownload && (
                    <button
                      type="button"
                      onClick={() => onDownload(letter)}
                      title="Download PDF"
                      aria-label={`Download PDF for ${letter.candidateName}`}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#123B70]"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  )}
                  {onPrint && (
                    <button
                      type="button"
                      onClick={() => onPrint(letter)}
                      title="Print Letter"
                      aria-label={`Print offer letter for ${letter.candidateName}`}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#123B70]"
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                  )}
                  {showDuplicate && onDuplicate && (
                    <button
                      type="button"
                      onClick={() => onDuplicate(letter)}
                      title="Duplicate Letter"
                      aria-label={`Duplicate offer letter for ${letter.candidateName}`}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#123B70]"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(letter)}
                      title="Delete Letter"
                      aria-label={`Delete offer letter for ${letter.candidateName}`}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-red-50 hover:text-[#C92535]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
