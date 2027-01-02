import { z } from 'zod';

const optionalNumberField = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? 0 : Number(val)),
  z
    .number({ invalid_type_error: 'Must be a valid number' })
    .min(0, 'Amount cannot be negative')
);

export const offerLetterSchema = z.object({
  // A. Letter Information
  company: z.enum(['skill-academy', 'infotech']).default('skill-academy'),
  letterNumber: z.string().trim().min(1, 'Letter number is required'),
  letterDate: z.string().trim().min(1, 'Letter date is required'),
  letterType: z.enum([
    'Offer Letter',
    'Appointment Letter',
    'Relieving Letter',
  ]),
  referenceNumber: z.string().trim().optional().default(''),
  showReferenceNumber: z.boolean().default(false),

  // B. Candidate Information
  candidateTitle: z
    .enum(['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Mr./Ms.'])
    .default('Mr./Ms.'),
  candidateName: z
    .string()
    .trim()
    .min(2, 'Candidate full name must be at least 2 characters'),
  fatherGuardianName: z.string().trim().optional().default(''),
  address: z.string().trim().min(5, 'Residential address is required'),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pinCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  email: z.string().trim().email('Enter a valid email address'),
  mobile: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{10,15}$/, 'Enter a valid 10-digit mobile number'),

  // C. Employment Information
  designation: z.string().trim().min(2, 'Designation is required'),
  department: z.string().trim().min(2, 'Department is required'),
  employeeId: z.string().trim().optional().default(''),
  employmentType: z.enum(['Full Time', 'Part Time', 'Internship', 'Contract']),
  workLocation: z.string().trim().min(2, 'Work location is required'),
  joiningDate: z.string().trim().min(1, 'Joining date is required'),
  resignationDate: z.string().trim().optional().default(''),
  relievingDate: z.string().trim().optional().default(''),
  reportingPerson: z.string().trim().optional().default(''),
  workingDays: z.string().trim().min(2, 'Working days are required'),
  workingHours: z.string().trim().min(2, 'Working hours are required'),

  // D. Salary Information
  basicSalary: optionalNumberField,
  hra: optionalNumberField,
  allowances: optionalNumberField,
  otherBenefits: optionalNumberField,
  includeSalaryBreakup: z.boolean().default(false),

  // E. Terms and Conditions
  terms: z
    .array(z.string().trim().min(3, 'Condition text cannot be empty'))
    .min(1, 'At least one term and condition is required'),

  // F. Authorized Signatory
  signatoryName: z.string().trim().optional().default(''),
  signatoryDesignation: z
    .string()
    .trim()
    .min(2, 'Signatory designation is required'),
  organizationName: z.string().trim().min(2, 'Organization name is required'),
  signatureImage: z.string().optional().default(''),
  includeAcceptance: z.boolean().default(false),
})
  .superRefine((data, ctx) => {
    if (data.letterType === 'Relieving Letter') {
      if (!data.relievingDate?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['relievingDate'],
          message: 'Relieving date is required',
        });
      }
    } else if (Number(data.basicSalary) <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['basicSalary'],
        message: 'Monthly basic salary must be greater than 0',
      });
    }
  });

export const organizationSettingsSchema = z.object({
  organizationName: z.string().trim().min(2, 'Organization name is required'),
  tagline: z.string().trim().min(2, 'Tagline is required'),
  address: z.string().trim().min(5, 'Official address is required'),
  landmark: z.string().trim().optional().default(''),
  phone: z.string().trim().optional().default(''),
  email: z
    .string()
    .trim()
    .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'Enter a valid email address or leave blank',
    }),
  website: z.string().trim().optional().default(''),
  logo: z.string().optional().default(''),
  defaultSignatoryName: z.string().trim().optional().default(''),
  defaultSignatoryDesignation: z
    .string()
    .trim()
    .min(2, 'Default signatory designation is required'),
  defaultSignatureImage: z.string().optional().default(''),
  defaultProbationPeriod: z
    .string()
    .trim()
    .min(2, 'Default probation period is required'),
  defaultNoticePeriod: z
    .string()
    .trim()
    .min(2, 'Default notice period is required'),
  defaultTerms: z
    .array(z.string().trim().min(3, 'Condition cannot be empty'))
    .min(1, 'At least one default condition is required'),
});
