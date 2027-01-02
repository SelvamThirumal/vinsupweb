import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, FileEdit, ArrowLeft } from 'lucide-react';
import {
  DEFAULT_TERMS,
  useLetters,
} from '../context/LetterContext';
import {
  getCompanyConfig,
  getDefaultTermsForCompany,
  getDefaultRelievingTermsForCompany,
} from '../utils/companies';
import { offerLetterSchema } from '../utils/validation';
import {
  generateLetterNumber,
  generateReferenceNumber,
} from '../utils/generateLetterNumber';
import { generatePDF } from '../utils/generatePDF';
import OfferLetterForm from '../components/OfferLetterForm';
import OfferLetterPreview from '../components/OfferLetterPreview';

export default function CreateOfferLetter() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    letters,
    settings,
    activeCompanyId,
    setActiveCompanyId,
    createEmptyLetter,
    getLetterById,
    saveLetter,
    notify,
  } = useLetters();

  const isEditing = Boolean(id);
  const existingLetter = isEditing ? getLetterById(id) : null;

  const [mobileTab, setMobileTab] = useState('form');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedId, setSavedId] = useState(id || null);
  const previewDocRef = useRef(null);

  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(offerLetterSchema),
    mode: 'onBlur',
    defaultValues: existingLetter || createEmptyLetter(),
  });

  useEffect(() => {
    if (isEditing && existingLetter) {
      const resolvedCompany = getCompanyConfig(
        existingLetter.company || existingLetter.organizationName
      ).id;
      reset({ ...existingLetter, company: resolvedCompany });
      setSavedId(existingLetter.id);
      setActiveCompanyId(resolvedCompany);
    } else if (!isEditing) {
      reset(createEmptyLetter());
      setSavedId(null);
    }
  }, [id, isEditing]);

  const liveValues = watch();
  const prevLetterTypeRef = useRef(liveValues.letterType);
  const prevCompanyRef = useRef(liveValues.company || 'skill-academy');

  const getDefaultsFor = (companyId, letterType) => {
    if (letterType === 'Relieving Letter') {
      return getDefaultRelievingTermsForCompany(companyId);
    }
    if (companyId === 'skill-academy') {
      return settings.defaultTerms && settings.defaultTerms.length > 0
        ? settings.defaultTerms
        : DEFAULT_TERMS;
    }
    return getDefaultTermsForCompany(
      companyId,
      settings.defaultProbationPeriod || 'six months',
      settings.defaultNoticePeriod || 'one month'
    );
  };

  // Sync when Header company dropdown changes on /create
  useEffect(() => {
    if (isEditing) return;
    const formCompany = getValues('company');
    if (activeCompanyId && formCompany !== activeCompanyId) {
      setValue('company', activeCompanyId, { shouldDirty: false });
    }
  }, [activeCompanyId, isEditing, getValues, setValue]);

  // Update company name, logo, reportingPerson, and default terms when company changes
  useEffect(() => {
    const currentCompany = liveValues.company || 'skill-academy';
    const prevCompany = prevCompanyRef.current;
    if (currentCompany === prevCompany) return;
    prevCompanyRef.current = currentCompany;

    const companyCfg = getCompanyConfig(currentCompany);
    setActiveCompanyId(currentCompany);
    setValue('organizationName', companyCfg.name, { shouldDirty: true });

    const currentReporting = getValues('reportingPerson') || '';
    if (
      !currentReporting.trim() ||
      /^the CEO of the (Institution|Company)$/i.test(currentReporting.trim())
    ) {
      setValue('reportingPerson', `the CEO of the ${companyCfg.entityNoun}`, {
        shouldDirty: true,
      });
    }

    const currentTerms = getValues('terms') || [];
    const currentType = getValues('letterType');
    const prevDefaults = getDefaultsFor(prevCompany, currentType);
    const prevBaseDefaults =
      currentType === 'Relieving Letter'
        ? getDefaultRelievingTermsForCompany(prevCompany)
        : getDefaultTermsForCompany(
            prevCompany,
            settings.defaultProbationPeriod || 'six months',
            settings.defaultNoticePeriod || 'one month'
          );

    if (
      JSON.stringify(currentTerms) === JSON.stringify(prevDefaults) ||
      JSON.stringify(currentTerms) === JSON.stringify(prevBaseDefaults)
    ) {
      setValue('terms', [...getDefaultsFor(currentCompany, currentType)], {
        shouldValidate: true,
      });
    }
  }, [
    liveValues.company,
    getValues,
    setValue,
    setActiveCompanyId,
    settings.defaultTerms,
    settings.defaultProbationPeriod,
    settings.defaultNoticePeriod,
  ]);

  // Update default terms when switching between Offer/Appointment and Relieving
  useEffect(() => {
    const currentType = liveValues.letterType;
    const prevType = prevLetterTypeRef.current;
    if (currentType === prevType) return;
    prevLetterTypeRef.current = currentType;

    if (isEditing) return;

    const companyId = getValues('company') || 'skill-academy';
    const currentTerms = getValues('terms') || [];
    const prevOfferDefaults = getDefaultsFor(companyId, 'Offer Letter');
    const prevRelievingDefaults = getDefaultsFor(companyId, 'Relieving Letter');

    if (
      currentType === 'Relieving Letter' &&
      (JSON.stringify(currentTerms) === JSON.stringify(prevOfferDefaults) ||
        JSON.stringify(currentTerms) === JSON.stringify(DEFAULT_TERMS))
    ) {
      setValue('terms', [...prevRelievingDefaults], { shouldValidate: true });
    } else if (
      currentType !== 'Relieving Letter' &&
      JSON.stringify(currentTerms) === JSON.stringify(prevRelievingDefaults)
    ) {
      setValue('terms', [...prevOfferDefaults], { shouldValidate: true });
    }
  }, [
    liveValues.letterType,
    isEditing,
    getValues,
    setValue,
    settings.defaultTerms,
    settings.defaultProbationPeriod,
    settings.defaultNoticePeriod,
  ]);

  const handleRegenerateNumber = () => {
    const currentDate = getValues('letterDate');
    setValue('letterNumber', generateLetterNumber(letters, currentDate), {
      shouldValidate: true,
    });
    setValue(
      'referenceNumber',
      generateReferenceNumber(letters, currentDate),
      { shouldDirty: true }
    );
    notify('Generated next sequential letter number');
  };

  const handleResetTerms = () => {
    const companyId = getValues('company') || 'skill-academy';
    const letterType = getValues('letterType');
    const isRelieving = letterType === 'Relieving Letter';
    const nextTerms = getDefaultsFor(companyId, letterType);
    setValue('terms', [...nextTerms], {
      shouldValidate: true,
      shouldDirty: true,
    });
    notify(
      isRelieving
        ? 'Loaded default relieving & clearance notes'
        : `Loaded default terms for ${getCompanyConfig(companyId).name}`
    );
  };

  const handleSaveDraft = async () => {
    const validDraft = await trigger(['letterNumber', 'candidateName']);
    if (!validDraft) {
      notify(
        'Please enter at least the Letter Number and Candidate Name to save a draft.',
        'error'
      );
      return;
    }
    setIsSubmitting(true);
    try {
      const data = getValues();
      const record = saveLetter(data, { id: savedId, status: 'Draft' });
      if (record?.id) {
        setSavedId(record.id);
      }
      notify(`Saved draft for ${data.candidateName}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitFinal = (data) => {
    setIsSubmitting(true);
    try {
      const record = saveLetter(data, { id: savedId, status: 'Generated' });
      if (record?.id) {
        setSavedId(record.id);
      }
      notify(
        isEditing
          ? `Updated offer letter ${record?.letterNumber || data.letterNumber}`
          : `Generated offer letter ${record?.letterNumber || data.letterNumber}`
      );
      if (record?.id && !isEditing) {
        navigate(`/edit/${record.id}`, { replace: true });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalidSubmit = () => {
    notify('Please fix the highlighted required fields before generating.', 'error');
  };

  const handleDownloadPDF = async () => {
    if (!previewDocRef.current) return;
    setIsDownloading(true);
    try {
      const name = liveValues.candidateName?.trim() || 'Candidate';
      const num = liveValues.letterNumber?.trim() || 'VINSUP-Offer-Letter';
      await generatePDF(previewDocRef.current, `${num}-${name}.pdf`);
      notify('PDF downloaded successfully');
    } catch (err) {
      console.error(err);
      notify('Failed to generate PDF. Please try again.', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isEditing && !existingLetter) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-bold text-[#123B70]">Letter Not Found</h2>
        <p className="mt-1 text-sm text-slate-500">
          The requested offer letter record could not be found in storage.
        </p>
        <button
          type="button"
          onClick={() => navigate('/letters')}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#123B70] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Generated Letters
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mobile View Switcher */}
      <div className="no-print flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2 shadow-sm lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors ${
            mobileTab === 'form'
              ? 'bg-[#123B70] text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileEdit className="h-4 w-4" />
          Edit Form
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors ${
            mobileTab === 'preview'
              ? 'bg-[#C92535] text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Eye className="h-4 w-4" />
          Live A4 Preview
        </button>
      </div>

      {/* Two-Column Split Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Form */}
        <div
          className={`no-print lg:col-span-6 ${
            mobileTab === 'form' ? 'block' : 'hidden lg:block'
          }`}
        >
          <OfferLetterForm
            register={register}
            errors={errors}
            values={liveValues}
            setValue={setValue}
            onRegenerateNumber={handleRegenerateNumber}
            onResetTerms={handleResetTerms}
            onSaveDraft={handleSaveDraft}
            onGenerateFinal={handleSubmit(onSubmitFinal, onInvalidSubmit)}
            onDownloadPDF={handleDownloadPDF}
            onPrint={handlePrint}
            isEditing={isEditing}
            isSubmitting={isSubmitting}
            isDownloading={isDownloading}
          />
        </div>

        {/* RIGHT COLUMN: Live A4 Document Preview */}
        <div
          className={`lg:col-span-6 lg:sticky lg:top-20 ${
            mobileTab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="no-print mb-2.5 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 shadow-sm">
            <span className="font-semibold text-[#123B70]">
              Live A4 Document Preview
            </span>
            <span>Updates automatically as you type</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-200/70 p-2 sm:p-4 print:border-none print:bg-white print:p-0">
            <OfferLetterPreview
              data={liveValues}
              settings={settings}
              documentRef={previewDocRef}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
