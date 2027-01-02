import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
  useEffect,
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  generateLetterNumber,
  generateReferenceNumber,
  getTodayISO,
} from '../utils/generateLetterNumber';
import { calculateSalary } from '../utils/calculateSalary';
import {
  COMPANIES,
  getCompanyConfig,
  getDefaultTermsForCompany,
  getDefaultRelievingTermsForCompany,
} from '../utils/companies';
import defaultCeoSignature from '../assets/ceo-signature.png';

const STORAGE_KEYS = {
  LETTERS: 'vinsup_offer_letters',
  SETTINGS: 'vinsup_org_settings',
  ACTIVE_COMPANY: 'vinsup_active_company',
};

export const DEFAULT_TERMS = [
  'You will be in the probation period for six months from the date of joining.',
  'The employee will not be permitted to leave the institution without providing one month prior notice, as per the institutional policy.',
  'You should abide by the Rules and Regulations of VINSUP Skill Academy now in force or amended / altered / added to, from time to time.',
  'You must maintain professional conduct and confidentiality while working with the institution.',
  'You will perform duties and responsibilities assigned by the management from time to time.',
];

export const DEFAULT_RELIEVING_TERMS = [
  'All institutional assets, ID cards, documents, and handover responsibilities have been duly cleared.',
  'Full and final settlement has been processed as per the institutional norms.',
  'You are requested to continue maintaining strict confidentiality regarding institutional data, training materials, and proprietary information.',
];

export const DEFAULT_SETTINGS = {
  organizationName: 'VINSUP SKILL ACADEMY',
  tagline: 'Building Future – Ready Professionals',
  address:
    '148, A, B, Gopalasamy Koil Street,\nSridevi Nagar, Ganapathy,\nCoimbatore, Tamil Nadu – 641006.',
  landmark: 'Near Ganapathy Bus Stand.',
  phone: '',
  email: '',
  website: '',
  logo: '',
  showTextWithLogo: false,
  defaultSignatoryName: '',
  defaultSignatoryDesignation: 'C E O',
  defaultSignatureImage: defaultCeoSignature,
  defaultProbationPeriod: 'six months',
  defaultNoticePeriod: 'one month',
  defaultTerms: DEFAULT_TERMS,
};

const LetterContext = createContext(null);

export function LetterProvider({ children }) {
  const [letters, setLetters] = useLocalStorage(STORAGE_KEYS.LETTERS, []);
  const [settings, setSettings] = useLocalStorage(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  );
  const [activeCompanyId, setActiveCompanyId] = useLocalStorage(
    STORAGE_KEYS.ACTIVE_COMPANY,
    'skill-academy'
  );
  const [toasts, setToasts] = useState([]);

  const activeCompany = useMemo(
    () => getCompanyConfig(activeCompanyId),
    [activeCompanyId]
  );

  useEffect(() => {
    document.title = `${activeCompany.name} – Offer & Relieving Letter Generator`;
  }, [activeCompany.name]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3800);
    },
    [dismissToast]
  );

  const mergedSettings = useMemo(
    () => ({
      ...DEFAULT_SETTINGS,
      ...settings,
      defaultSignatureImage:
        settings?.defaultSignatureImage !== undefined
          ? settings.defaultSignatureImage
          : defaultCeoSignature,
    }),
    [settings]
  );

  const createEmptyLetter = useCallback(
    (overrides = {}) => {
      const today = getTodayISO();
      const targetCompany = getCompanyConfig(
        overrides.company || activeCompanyId
      );
      const isInfotech = targetCompany.id === 'infotech';

      let defaultTermsList;
      if (isInfotech) {
        defaultTermsList = getDefaultTermsForCompany(
          'infotech',
          mergedSettings.defaultProbationPeriod || 'six months',
          mergedSettings.defaultNoticePeriod || 'one month'
        );
      } else {
        defaultTermsList =
          Array.isArray(mergedSettings.defaultTerms) &&
          mergedSettings.defaultTerms.length > 0
            ? mergedSettings.defaultTerms.map((term) => {
                if (
                  mergedSettings.defaultProbationPeriod &&
                  /^You will be in the probation period for .+ from the date of joining\.$/i.test(
                    term.trim()
                  )
                ) {
                  return `You will be in the probation period for ${mergedSettings.defaultProbationPeriod.trim()} from the date of joining.`;
                }
                return term;
              })
            : [...DEFAULT_TERMS];
      }

      return {
        company: targetCompany.id,
        letterNumber: generateLetterNumber(letters, today),
        letterDate: today,
        letterType: 'Offer Letter',
        referenceNumber: generateReferenceNumber(letters, today),
        showReferenceNumber: false,

        candidateTitle: 'Ms.',
        candidateName: '',
        fatherGuardianName: '',
        address: '',
        city: '',
        state: 'Tamil Nadu',
        pinCode: '',
        email: '',
        mobile: '',

        designation: '',
        department: '',
        employeeId: '',
        employmentType: 'Full Time',
        workLocation: 'Coimbatore',
        joiningDate: today,
        resignationDate: '',
        relievingDate: today,
        reportingPerson: `the CEO of the ${targetCompany.entityNoun}`,
        workingDays: 'Monday to Saturday',
        workingHours: '9:30 AM to 6:00 PM',

        basicSalary: 15000,
        hra: 4500,
        allowances: 3115,
        otherBenefits: 0,
        includeSalaryBreakup: false,

        terms: defaultTermsList,

        signatoryName: mergedSettings.defaultSignatoryName ?? '',
        signatoryDesignation:
          mergedSettings.defaultSignatoryDesignation || 'C E O',
        organizationName: targetCompany.name,
        signatureImage:
          mergedSettings.defaultSignatureImage || defaultCeoSignature,
        includeAcceptance: false,
        ...overrides,
      };
    },
    [letters, mergedSettings, activeCompanyId]
  );

  const saveLetter = useCallback(
    (formData, { id = null, status = 'Generated' } = {}) => {
      const now = new Date().toISOString();
      const salary = calculateSalary(formData);

      if (id) {
        let updatedRecord = null;
        setLetters((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            updatedRecord = {
              ...item,
              ...formData,
              grossMonthly: salary.grossMonthly,
              annualCtc: salary.annualCtc,
              status,
              updatedAt: now,
            };
            return updatedRecord;
          })
        );
        return updatedRecord;
      }

      const newId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `ltr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      let uniqueLetterNumber = formData.letterNumber;
      if (letters.some((l) => l.letterNumber === uniqueLetterNumber)) {
        uniqueLetterNumber = generateLetterNumber(letters, formData.letterDate);
      }

      const newRecord = {
        ...formData,
        letterNumber: uniqueLetterNumber,
        id: newId,
        grossMonthly: salary.grossMonthly,
        annualCtc: salary.annualCtc,
        status,
        createdAt: now,
        updatedAt: now,
      };

      setLetters((prev) => [newRecord, ...prev]);
      return newRecord;
    },
    [letters, setLetters]
  );

  const deleteLetter = useCallback(
    (id) => {
      setLetters((prev) => prev.filter((item) => item.id !== id));
    },
    [setLetters]
  );

  const duplicateLetter = useCallback(
    (id) => {
      const source = letters.find((item) => item.id === id);
      if (!source) return null;

      const today = getTodayISO();
      const newId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `ltr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const now = new Date().toISOString();

      const copy = {
        ...source,
        id: newId,
        letterNumber: generateLetterNumber(letters, today),
        referenceNumber: generateReferenceNumber(letters, today),
        letterDate: today,
        candidateName: `${source.candidateName} (Copy)`,
        status: 'Draft',
        createdAt: now,
        updatedAt: now,
      };

      setLetters((prev) => [copy, ...prev]);
      return copy;
    },
    [letters, setLetters]
  );

  const getLetterById = useCallback(
    (id) => letters.find((item) => item.id === id) || null,
    [letters]
  );

  const updateSettings = useCallback(
    (newSettings) => {
      setSettings((prev) => ({ ...prev, ...newSettings }));
    },
    [setSettings]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, [setSettings]);

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let thisMonth = 0;
    let drafts = 0;
    let generated = 0;

    for (const letter of letters) {
      if (letter.status === 'Draft') drafts += 1;
      else generated += 1;

      const dateVal = letter.createdAt || letter.letterDate;
      if (dateVal) {
        const d = new Date(dateVal);
        if (
          !Number.isNaN(d.getTime()) &&
          d.getMonth() === currentMonth &&
          d.getFullYear() === currentYear
        ) {
          thisMonth += 1;
        }
      }
    }

    return {
      total: letters.length,
      thisMonth,
      drafts,
      generated,
    };
  }, [letters]);

  const value = useMemo(
    () => ({
      letters,
      settings: mergedSettings,
      activeCompanyId,
      activeCompany,
      setActiveCompanyId,
      stats,
      toasts,
      notify,
      dismissToast,
      createEmptyLetter,
      saveLetter,
      deleteLetter,
      duplicateLetter,
      getLetterById,
      updateSettings,
      resetSettings,
      getDefaultTermsForCompany,
      getDefaultRelievingTermsForCompany,
      COMPANIES,
    }),
    [
      letters,
      mergedSettings,
      activeCompanyId,
      activeCompany,
      setActiveCompanyId,
      stats,
      toasts,
      notify,
      dismissToast,
      createEmptyLetter,
      saveLetter,
      deleteLetter,
      duplicateLetter,
      getLetterById,
      updateSettings,
      resetSettings,
    ]
  );

  return (
    <LetterContext.Provider value={value}>{children}</LetterContext.Provider>
  );
}

export function useLetters() {
  const ctx = useContext(LetterContext);
  if (!ctx) {
    throw new Error('useLetters must be used within a LetterProvider');
  }
  return ctx;
}
