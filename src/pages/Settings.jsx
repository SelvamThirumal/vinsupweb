import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Upload,
  RotateCcw,
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { DEFAULT_SETTINGS, useLetters } from '../context/LetterContext';
import { organizationSettingsSchema } from '../utils/validation';
import defaultVinsupLogo from '../assets/vinsup-logo.png';
import ConfirmDialog from '../components/ConfirmDialog';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#252525] transition-colors placeholder:text-slate-400 focus:border-[#123B70] focus:outline-none focus:ring-2 focus:ring-[#123B70]/20';
const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';
const errorClass = 'mt-1 text-xs font-medium text-[#C92535]';

export default function Settings() {
  const { settings, updateSettings, resetSettings, notify } = useLetters();
  const [newTerm, setNewTerm] = useState('');
  const [showResetDialog, setShowResetDialog] = useState(false);

  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(organizationSettingsSchema),
    defaultValues: settings,
  });

  useEffect(() => {
    reset(settings);
  }, [settings, reset]);

  const values = watch();
  const defaultTerms = Array.isArray(values.defaultTerms)
    ? values.defaultTerms
    : [];

  const handleImageUpload = (field) => (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValue(field, reader.result, { shouldDirty: true });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddTerm = () => {
    const trimmed = newTerm.trim();
    if (!trimmed) return;
    setValue('defaultTerms', [...defaultTerms, trimmed], {
      shouldValidate: true,
      shouldDirty: true,
    });
    setNewTerm('');
  };

  const handleEditTerm = (index, text) => {
    const updated = [...defaultTerms];
    updated[index] = text;
    setValue('defaultTerms', updated, { shouldValidate: true });
  };

  const handleRemoveTerm = (index) => {
    setValue(
      'defaultTerms',
      defaultTerms.filter((_, i) => i !== index),
      { shouldValidate: true }
    );
  };

  const handleMoveTerm = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= defaultTerms.length) return;
    const updated = [...defaultTerms];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    setValue('defaultTerms', updated, { shouldValidate: true });
  };

  const onSubmit = (data) => {
    updateSettings(data);
    notify('Organization settings saved and applied to future offer letters');
  };

  const onInvalid = () => {
    notify('Please review the highlighted fields in Organization Settings.', 'error');
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      className="no-print mx-auto max-w-4xl space-y-6"
    >
      {/* Organization Branding & Logo */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-[#123B70]">
          Organization Branding & Letterhead
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className={labelClass}>Organization Logo</span>
            <div className="mt-1 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <img
                src={values.logo || defaultVinsupLogo}
                alt="Organization Logo Preview"
                className="h-16 w-auto rounded bg-white p-1.5 shadow-sm object-contain"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <label
                  htmlFor="orgLogoUpload"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#123B70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0D2C56]"
                >
                  <Upload className="h-4 w-4" />
                  Upload Custom Logo
                </label>
                <input
                  id="orgLogoUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload('logo')}
                  className="sr-only"
                />
                {values.logo && (
                  <button
                    type="button"
                    onClick={() => setValue('logo', '', { shouldDirty: true })}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Restore VINSUP Logo
                  </button>
                )}
              </div>
            </div>
            <label className="mt-2.5 inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 accent-[#123B70]"
                {...register('showTextWithLogo')}
              />
              Also show organization name & tagline text next to logo
            </label>
          </div>

          <div>
            <label htmlFor="orgName" className={labelClass}>
              Organization Name <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="orgName"
              type="text"
              className={inputClass}
              {...register('organizationName')}
            />
            {errors.organizationName && (
              <p className={errorClass}>{errors.organizationName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="orgTagline" className={labelClass}>
              Tagline <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="orgTagline"
              type="text"
              className={inputClass}
              {...register('tagline')}
            />
            {errors.tagline && (
              <p className={errorClass}>{errors.tagline.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="orgAddress" className={labelClass}>
              Full Address <span className="text-[#C92535]">*</span>
            </label>
            <textarea
              id="orgAddress"
              rows={3}
              className={inputClass}
              {...register('address')}
            />
            {errors.address && (
              <p className={errorClass}>{errors.address.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="orgLandmark" className={labelClass}>
              Landmark
            </label>
            <input
              id="orgLandmark"
              type="text"
              className={inputClass}
              {...register('landmark')}
            />
          </div>

          <div>
            <label htmlFor="orgPhone" className={labelClass}>
              Phone Number (shown only when entered)
            </label>
            <input
              id="orgPhone"
              type="tel"
              placeholder="Enter organization phone"
              className={inputClass}
              {...register('phone')}
            />
          </div>

          <div>
            <label htmlFor="orgEmail" className={labelClass}>
              Email Address (shown only when entered)
            </label>
            <input
              id="orgEmail"
              type="email"
              placeholder="Enter organization email"
              className={inputClass}
              {...register('email')}
            />
            {errors.email && (
              <p className={errorClass}>{errors.email.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="orgWebsite" className={labelClass}>
              Website (shown only when entered)
            </label>
            <input
              id="orgWebsite"
              type="url"
              placeholder="Enter organization website"
              className={inputClass}
              {...register('website')}
            />
          </div>
        </div>
      </section>

      {/* Default Signatory & Policy */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-[#123B70]">
          Default Signatory & Policy Settings
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="defaultSignatoryName" className={labelClass}>
              Default Signatory Name
            </label>
            <input
              id="defaultSignatoryName"
              type="text"
              className={inputClass}
              {...register('defaultSignatoryName')}
            />
          </div>

          <div>
            <label htmlFor="defaultSignatoryDesignation" className={labelClass}>
              Default Signatory Designation{' '}
              <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="defaultSignatoryDesignation"
              type="text"
              className={inputClass}
              {...register('defaultSignatoryDesignation')}
            />
            {errors.defaultSignatoryDesignation && (
              <p className={errorClass}>
                {errors.defaultSignatoryDesignation.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <span className={labelClass}>Default Digital Signature</span>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="defaultSigUpload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Upload className="h-4 w-4 text-[#123B70]" />
                Upload Default Signature
              </label>
              <input
                id="defaultSigUpload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload('defaultSignatureImage')}
                className="sr-only"
              />
              {values.defaultSignatureImage && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1">
                  <img
                    src={values.defaultSignatureImage}
                    alt="Default Signature"
                    className="h-8 w-auto object-contain"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setValue('defaultSignatureImage', '', {
                        shouldDirty: true,
                      })
                    }
                    className="text-xs font-medium text-[#C92535] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="defaultProbationPeriod" className={labelClass}>
              Default Probation Period <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="defaultProbationPeriod"
              type="text"
              className={inputClass}
              {...register('defaultProbationPeriod')}
            />
            {errors.defaultProbationPeriod && (
              <p className={errorClass}>
                {errors.defaultProbationPeriod.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="defaultNoticePeriod" className={labelClass}>
              Default Notice Period <span className="text-[#C92535]">*</span>
            </label>
            <input
              id="defaultNoticePeriod"
              type="text"
              className={inputClass}
              {...register('defaultNoticePeriod')}
            />
            {errors.defaultNoticePeriod && (
              <p className={errorClass}>{errors.defaultNoticePeriod.message}</p>
            )}
          </div>
        </div>
      </section>

      {/* Default Terms and Conditions */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-[#123B70]">
            Default Terms and Conditions
          </h2>
          <p className="text-xs text-slate-500">
            Pre-populated automatically when creating new offer letters
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          {defaultTerms.map((term, index) => (
            <div
              key={index}
              className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5"
            >
              <span className="mt-2 w-6 shrink-0 text-center text-xs font-bold text-[#123B70]">
                {index + 1}.
              </span>
              <textarea
                rows={2}
                value={term}
                onChange={(e) => handleEditTerm(index, e.target.value)}
                aria-label={`Default condition ${index + 1}`}
                className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-[#252525] focus:border-[#123B70] focus:outline-none"
              />
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleMoveTerm(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move default condition ${index + 1} up`}
                  className="rounded p-1 text-slate-600 hover:bg-white disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveTerm(index, 1)}
                  disabled={index === defaultTerms.length - 1}
                  aria-label={`Move default condition ${index + 1} down`}
                  className="rounded p-1 text-slate-600 hover:bg-white disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveTerm(index)}
                  aria-label={`Remove default condition ${index + 1}`}
                  className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-[#C92535]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {errors.defaultTerms && (
          <p className={errorClass}>
            {errors.defaultTerms.message || 'Check default terms.'}
          </p>
        )}

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newTerm}
            onChange={(e) => setNewTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTerm();
              }
            }}
            placeholder="Add default term or condition..."
            aria-label="New default condition"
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

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowResetDialog(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset to VINSUP Defaults
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-[#C92535] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#A81D2B]"
        >
          <Save className="h-4 w-4" />
          Save Organization Settings
        </button>
      </div>

      <ConfirmDialog
        open={showResetDialog}
        title="Reset Organization Settings?"
        message="This will restore all VINSUP Skill Academy default branding, address, and default terms & conditions."
        confirmLabel="Reset Defaults"
        onConfirm={() => {
          resetSettings();
          reset(DEFAULT_SETTINGS);
          setShowResetDialog(false);
          notify('Restored default VINSUP settings');
        }}
        onCancel={() => setShowResetDialog(false)}
      />
    </form>
  );
}
