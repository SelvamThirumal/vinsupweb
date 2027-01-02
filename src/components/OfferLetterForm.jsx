import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Upload,
  Save,
  CheckCircle2,
  Download,
  Printer,
  Sparkles,
} from 'lucide-react';
import { calculateSalary, formatINR } from '../utils/calculateSalary';
import { COMPANY_LIST } from '../utils/companies';
import defaultCeoSignature from '../assets/ceo-signature.png';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#252525] transition-colors placeholder:text-slate-400 focus:border-[#123B70] focus:outline-none focus:ring-2 focus:ring-[#123B70]/20';
const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';
const errorClass = 'mt-1 text-xs font-medium text-[#C92535]';

export default function OfferLetterForm({
  register,
  errors,
  values,
  setValue,
  onRegenerateNumber,
  onResetTerms,
  onSaveDraft,
  onGenerateFinal,
  onDownloadPDF,
  onPrint,
  isEditing = false,
  isSubmitting = false,
  isDownloading = false,
}) {
  const [newTermText, setNewTermText] = useState('');
  const salary = calculateSalary(values);
  const terms = Array.isArray(values?.terms) ? values.terms : [];
  const isRelieving = values?.letterType === 'Relieving Letter';

  const handleAddTerm = () => {
    const trimmed = newTermText.trim();
    if (!trimmed) return;
    setValue('terms', [...terms, trimmed], {
      shouldValidate: true,
      shouldDirty: true,
    });
    setNewTermText('');
  };

  const handleEditTerm = (index, text) => {
    const updated = [...terms];
    updated[index] = text;
    setValue('terms', updated, { shouldValidate: true, shouldDirty: true });
  };

  const handleRemoveTerm = (index) => {
    const updated = terms.filter((_, idx) => idx !== index);
    setValue('terms', updated, { shouldValidate: true, shouldDirty: true });
  };

  const handleMoveTerm = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= terms.length) return;
    const updated = [...terms];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    setValue('terms', updated, { shouldValidate: true, shouldDirty: true });
  };

  const handleSignatureUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValue('signatureImage', reader.result, { shouldDirty: true });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="space-y-6"
      noValidate
      aria-label="Offer Letter Form"
    >
      {/* A. Letter Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#123B70]">
              A. Letter Information
            </h2>
            <p className="text-xs text-slate-500">
              Unique numbering, letter type, and issue date
            </p>
          </div>
          {!isEditing && (
            <button
              type="button"
              onClick={onRegenerateNumber}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#123B70] hover:bg-slate-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Auto Number
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="company" className={labelClass}>
              Company / Organization <span className="text-[#C92535]">*</span>
            </label>
            <select
              id="company"
              className={inputClass}
              {...register('company')}
            >
              {COMPANY_LIST.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="letterNumber" className={labelClass}>
              Letter Number <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="letterNumber"
              type="text"
              className={inputClass}
              placeholder="VINSUP/HR/2026/001"
              aria-invalid={Boolean(errors.letterNumber)}
              {...register('letterNumber')}
            />
            {errors.letterNumber && (
              <p className={errorClass}>{errors.letterNumber.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="letterDate" className={labelClass}>
              Letter Date <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="letterDate"
              type="date"
              className={inputClass}
              aria-invalid={Boolean(errors.letterDate)}
              {...register('letterDate')}
            />
            {errors.letterDate && (
              <p className={errorClass}>{errors.letterDate.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="letterType" className={labelClass}>
              Letter Type <span className="text-[#C92535]">*</span>
            </label>
            <select
              id="letterType"
              className={inputClass}
              {...register('letterType')}
            >
              <option value="Offer Letter">Offer Letter</option>
              <option value="Appointment Letter">Appointment Letter</option>
              <option value="Relieving Letter">Relieving Letter</option>
            </select>
          </div>

          <div>
            <label htmlFor="referenceNumber" className={labelClass}>
              Reference Number
            </label>
            <input
              id="referenceNumber"
              type="text"
              className={inputClass}
              placeholder="REF/VINSUP/2026/001"
              {...register('referenceNumber')}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 accent-[#123B70]"
                {...register('showReferenceNumber')}
              />
              Print Letter / Ref Number on letter header
            </label>
          </div>
        </div>
      </section>

      {/* B. Candidate Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#123B70]">
            B. Candidate Information
          </h2>
          <p className="text-xs text-slate-500">
            Recipient name, address, and contact details
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div>
              <label htmlFor="candidateTitle" className={labelClass}>
                Salutation
              </label>
              <select
                id="candidateTitle"
                className={inputClass}
                {...register('candidateTitle')}
              >
                <option value="Mr./Ms.">Mr./Ms.</option>
                <option value="Mr.">Mr.</option>
                <option value="Ms.">Ms.</option>
                <option value="Mrs.">Mrs.</option>
                <option value="Dr.">Dr.</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="candidateName" className={labelClass}>
                Candidate Full Name <span className="text-[#C92535]">*</span>
              </label>
              <input
                id="candidateName"
                type="text"
                className={inputClass}
                placeholder="e.g., Priya Dharshini S"
                aria-invalid={Boolean(errors.candidateName)}
                {...register('candidateName')}
              />
              {errors.candidateName && (
                <p className={errorClass}>{errors.candidateName.message}</p>
              )}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="fatherGuardianName" className={labelClass}>
              Father / Guardian Name (optional)
            </label>
            <input
              id="fatherGuardianName"
              type="text"
              className={inputClass}
              placeholder="Optional"
              {...register('fatherGuardianName')}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="address" className={labelClass}>
              Residential Address <span className="text-[#C92535]">*</span>
            </label>
            <textarea
              id="address"
              rows={2}
              className={inputClass}
              placeholder="Door No., Street Name, Area"
              aria-invalid={Boolean(errors.address)}
              {...register('address')}
            />
            {errors.address && (
              <p className={errorClass}>{errors.address.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="city" className={labelClass}>
              City <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="city"
              type="text"
              className={inputClass}
              placeholder="Coimbatore"
              aria-invalid={Boolean(errors.city)}
              {...register('city')}
            />
            {errors.city && <p className={errorClass}>{errors.city.message}</p>}
          </div>

          <div>
            <label htmlFor="state" className={labelClass}>
              State <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="state"
              type="text"
              className={inputClass}
              placeholder="Tamil Nadu"
              aria-invalid={Boolean(errors.state)}
              {...register('state')}
            />
            {errors.state && (
              <p className={errorClass}>{errors.state.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="pinCode" className={labelClass}>
              PIN Code <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="pinCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              className={inputClass}
              placeholder="641006"
              aria-invalid={Boolean(errors.pinCode)}
              {...register('pinCode')}
            />
            {errors.pinCode && (
              <p className={errorClass}>{errors.pinCode.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="mobile" className={labelClass}>
              Mobile Number <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="mobile"
              type="tel"
              className={inputClass}
              placeholder="9876543210"
              aria-invalid={Boolean(errors.mobile)}
              {...register('mobile')}
            />
            {errors.mobile && (
              <p className={errorClass}>{errors.mobile.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="email" className={labelClass}>
              Email Address <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="email"
              type="email"
              className={inputClass}
              placeholder="candidate@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
            {errors.email && (
              <p className={errorClass}>{errors.email.message}</p>
            )}
          </div>
        </div>
      </section>

      {/* C. Employment Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#123B70]">
            C. Employment Information
          </h2>
          <p className="text-xs text-slate-500">
            Role, department, schedule, and joining date
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="designation" className={labelClass}>
              Designation / Job Title <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="designation"
              type="text"
              className={inputClass}
              placeholder="e.g., Technical Trainer"
              aria-invalid={Boolean(errors.designation)}
              {...register('designation')}
            />
            {errors.designation && (
              <p className={errorClass}>{errors.designation.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="department" className={labelClass}>
              Department <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="department"
              type="text"
              className={inputClass}
              placeholder="e.g., Software Training"
              aria-invalid={Boolean(errors.department)}
              {...register('department')}
            />
            {errors.department && (
              <p className={errorClass}>{errors.department.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="employmentType" className={labelClass}>
              Employment Type <span className="text-[#C92535]">*</span>
            </label>
            <select
              id="employmentType"
              className={inputClass}
              {...register('employmentType')}
            >
              <option value="Full Time">Full Time</option>
              <option value="Part Time">Part Time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div>
            <label htmlFor="workLocation" className={labelClass}>
              Work Location <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="workLocation"
              type="text"
              className={inputClass}
              placeholder="Coimbatore"
              aria-invalid={Boolean(errors.workLocation)}
              {...register('workLocation')}
            />
            {errors.workLocation && (
              <p className={errorClass}>{errors.workLocation.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="joiningDate" className={labelClass}>
              {isRelieving ? 'Date of Joining' : 'Joining Date'}{' '}
              <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="joiningDate"
              type="date"
              className={inputClass}
              aria-invalid={Boolean(errors.joiningDate)}
              {...register('joiningDate')}
            />
            {errors.joiningDate && (
              <p className={errorClass}>{errors.joiningDate.message}</p>
            )}
          </div>

          {isRelieving && (
            <>
              <div>
                <label htmlFor="relievingDate" className={labelClass}>
                  Relieving Date / Last Working Day{' '}
                  <span className="text-[#C92535]">*</span>
                </label>
                <input
                  id="relievingDate"
                  type="date"
                  className={inputClass}
                  aria-invalid={Boolean(errors.relievingDate)}
                  {...register('relievingDate')}
                />
                {errors.relievingDate && (
                  <p className={errorClass}>{errors.relievingDate.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="resignationDate" className={labelClass}>
                  Resignation Letter Date (optional)
                </label>
                <input
                  id="resignationDate"
                  type="date"
                  className={inputClass}
                  {...register('resignationDate')}
                />
              </div>

              <div>
                <label htmlFor="employeeId" className={labelClass}>
                  Employee ID (optional)
                </label>
                <input
                  id="employeeId"
                  type="text"
                  className={inputClass}
                  placeholder="e.g., VINSUP-EMP-014"
                  {...register('employeeId')}
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="reportingPerson" className={labelClass}>
              Reporting Person
            </label>
            <input
              id="reportingPerson"
              type="text"
              className={inputClass}
              placeholder="e.g., Academic Head / Director"
              {...register('reportingPerson')}
            />
          </div>

          <div>
            <label htmlFor="workingDays" className={labelClass}>
              Working Days <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="workingDays"
              type="text"
              className={inputClass}
              placeholder="Monday to Saturday"
              aria-invalid={Boolean(errors.workingDays)}
              {...register('workingDays')}
            />
            {errors.workingDays && (
              <p className={errorClass}>{errors.workingDays.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="workingHours" className={labelClass}>
              Working Hours <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="workingHours"
              type="text"
              className={inputClass}
              placeholder="9:30 AM to 6:00 PM"
              aria-invalid={Boolean(errors.workingHours)}
              {...register('workingHours')}
            />
            {errors.workingHours && (
              <p className={errorClass}>{errors.workingHours.message}</p>
            )}
          </div>
        </div>
      </section>

      {/* D. Salary Information (Offer / Appointment Letters) */}
      {!isRelieving && (
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#123B70]">
              D. Salary Information
            </h2>
            <p className="text-xs text-slate-500">
              Gross Monthly & Annual CTC calculate automatically
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#123B70]"
              {...register('includeSalaryBreakup')}
            />
            Include breakup table in letter
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="basicSalary" className={labelClass}>
              Monthly Basic Salary (₹) <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="basicSalary"
              type="number"
              min={0}
              step="any"
              className={inputClass}
              aria-invalid={Boolean(errors.basicSalary)}
              {...register('basicSalary')}
            />
            {errors.basicSalary && (
              <p className={errorClass}>{errors.basicSalary.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="hra" className={labelClass}>
              HRA (₹)
            </label>
            <input
              id="hra"
              type="number"
              min={0}
              step="any"
              className={inputClass}
              aria-invalid={Boolean(errors.hra)}
              {...register('hra')}
            />
            {errors.hra && <p className={errorClass}>{errors.hra.message}</p>}
          </div>

          <div>
            <label htmlFor="allowances" className={labelClass}>
              Allowances (₹)
            </label>
            <input
              id="allowances"
              type="number"
              min={0}
              step="any"
              className={inputClass}
              aria-invalid={Boolean(errors.allowances)}
              {...register('allowances')}
            />
            {errors.allowances && (
              <p className={errorClass}>{errors.allowances.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="otherBenefits" className={labelClass}>
              Other Benefits (₹)
            </label>
            <input
              id="otherBenefits"
              type="number"
              min={0}
              step="any"
              className={inputClass}
              aria-invalid={Boolean(errors.otherBenefits)}
              {...register('otherBenefits')}
            />
            {errors.otherBenefits && (
              <p className={errorClass}>{errors.otherBenefits.message}</p>
            )}
          </div>
        </div>

        {/* Auto-calculated Summary */}
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg bg-[#EBF1F8] p-3.5 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#123B70]/80">
              Gross Monthly Salary
            </p>
            <p className="mt-0.5 text-lg font-bold text-[#123B70] tabular-nums">
              {formatINR(salary.grossMonthly)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#123B70]/80">
              Annual CTC
            </p>
            <p className="mt-0.5 text-lg font-bold text-[#C92535] tabular-nums">
              {formatINR(salary.annualCtc)}
            </p>
          </div>
        </div>
      </section>
      )}

      {/* E. Employment Terms and Conditions */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#123B70]">
              {isRelieving
                ? 'E. Clearance & Relieving Details'
                : 'E. Terms and Conditions'}
            </h2>
            <p className="text-xs text-slate-500">
              {isRelieving
                ? 'Add, edit, remove, or reorder clearance & relieving points'
                : 'Add, edit, remove, or reorder numbered conditions'}
            </p>
          </div>
          <button
            type="button"
            onClick={onResetTerms}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Load Defaults
          </button>
        </div>

        <div className="space-y-2.5">
          {terms.map((term, index) => (
            <div
              key={index}
              className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5"
            >
              <span className="mt-2 w-6 shrink-0 text-center text-xs font-bold text-[#123B70]">
                {index + 1}.
              </span>
              <textarea
                rows={2}
                value={term}
                onChange={(e) => handleEditTerm(index, e.target.value)}
                aria-label={`Condition ${index + 1}`}
                className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none focus:ring-2 focus:ring-[#123B70]/20"
              />
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleMoveTerm(index, -1)}
                  disabled={index === 0}
                  title="Move Up"
                  aria-label={`Move condition ${index + 1} up`}
                  className="rounded p-1 text-slate-600 hover:bg-white disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveTerm(index, 1)}
                  disabled={index === terms.length - 1}
                  title="Move Down"
                  aria-label={`Move condition ${index + 1} down`}
                  className="rounded p-1 text-slate-600 hover:bg-white disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveTerm(index)}
                  title="Remove Condition"
                  aria-label={`Remove condition ${index + 1}`}
                  className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-[#C92535]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {errors.terms && (
          <p className={errorClass}>
            {errors.terms.message || 'Check all terms and conditions entries.'}
          </p>
        )}

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newTermText}
            onChange={(e) => setNewTermText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTerm();
              }
            }}
            placeholder="Add a custom term or condition..."
            aria-label="New custom condition"
            className={inputClass}
          />
          <button
            type="button"
            onClick={handleAddTerm}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#123B70] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#0D2C56]"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </section>

      {/* F. Authorized Signatory */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#123B70]">
              F. Authorized Signatory
            </h2>
            <p className="text-xs text-slate-500">
              Signatory block & digital signature image
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#123B70]"
              {...register('includeAcceptance')}
            />
            Include Candidate Acceptance
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="signatoryName" className={labelClass}>
              Signatory Name (optional)
            </label>
            <input
              id="signatoryName"
              type="text"
              className={inputClass}
              placeholder="Leave blank or enter CEO name"
              aria-invalid={Boolean(errors.signatoryName)}
              {...register('signatoryName')}
            />
            {errors.signatoryName && (
              <p className={errorClass}>{errors.signatoryName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="signatoryDesignation" className={labelClass}>
              Designation <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="signatoryDesignation"
              type="text"
              className={inputClass}
              placeholder="Director / HR Manager"
              aria-invalid={Boolean(errors.signatoryDesignation)}
              {...register('signatoryDesignation')}
            />
            {errors.signatoryDesignation && (
              <p className={errorClass}>
                {errors.signatoryDesignation.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="organizationName" className={labelClass}>
              Organization Name <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="organizationName"
              type="text"
              className={inputClass}
              aria-invalid={Boolean(errors.organizationName)}
              {...register('organizationName')}
            />
            {errors.organizationName && (
              <p className={errorClass}>{errors.organizationName.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="signatureUpload" className={labelClass}>
              Signature Image Upload (PNG/JPG)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="signatureUpload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Upload className="h-4 w-4 text-[#123B70]" />
                Upload Signature
              </label>
              <input
                id="signatureUpload"
                type="file"
                accept="image/*"
                onChange={handleSignatureUpload}
                className="sr-only"
              />
              {values?.signatureImage && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                  <img
                    src={values.signatureImage}
                    alt="Signature preview"
                    className="h-8 w-auto object-contain"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setValue('signatureImage', '', { shouldDirty: true })
                    }
                    className="text-xs font-medium text-[#C92535] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
              {values?.signatureImage !== defaultCeoSignature && (
                <button
                  type="button"
                  onClick={() =>
                    setValue('signatureImage', defaultCeoSignature, {
                      shouldDirty: true,
                    })
                  }
                  className="text-xs font-medium text-[#123B70] hover:underline"
                >
                  Use Default CEO Signature
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Action Toolbar */}
      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-lg backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onSaveDraft}
            className="inline-flex items-center gap-2 rounded-lg border border-[#123B70] bg-white px-3.5 py-2 text-sm font-semibold text-[#123B70] hover:bg-[#EBF1F8] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onGenerateFinal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C92535] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#A81D2B] disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isEditing ? 'Update Final Letter' : 'Generate Final Letter'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isDownloading}
            onClick={onDownloadPDF}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#123B70] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#0D2C56] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {isDownloading ? 'Generating...' : 'Download PDF'}
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>
      </div>
    </form>
  );
}
