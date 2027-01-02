import React, { useEffect, useRef, useState } from 'react';
import LetterHeader from './LetterHeader';
import SignatureSection from './SignatureSection';
import {
  calculateSalary,
  formatIndianNumber,
} from '../utils/calculateSalary';
import { formatFormalDate } from '../utils/generateLetterNumber';
import { getCompanyConfig } from '../utils/companies';

/**
 * Pure A4 document sheet component matching the KGISL reference layout 1:1
 * with VINSUP branding (Skill Academy / Infotech Pvt Ltd) and customizable content.
 */
export function OfferLetterDocument({ data, settings, innerRef }) {
  const company = getCompanyConfig(data?.company || data?.organizationName);
  const entityNoun = company.entityNoun;
  const companyName = data?.organizationName?.trim() || company.name;

  const salary = calculateSalary(data);
  const formattedLetterDate = formatFormalDate(data?.letterDate);
  const formattedJoiningDate = formatFormalDate(data?.joiningDate);
  const formattedResignationDate = formatFormalDate(data?.resignationDate);
  const formattedRelievingDate = formatFormalDate(data?.relievingDate);

  const isAppointment = data?.letterType === 'Appointment Letter';
  const isRelieving = data?.letterType === 'Relieving Letter';
  const subjectText = isRelieving
    ? 'Relieving Letter'
    : isAppointment
      ? 'Appointment Order'
      : 'Offer Letter';

  const rawReporting = data?.reportingPerson?.trim() || '';
  const effectiveReporting = !rawReporting
    ? `the CEO of the ${entityNoun}`
    : /^the CEO of the (Institution|Company)$/i.test(rawReporting)
      ? `the CEO of the ${entityNoun}`
      : rawReporting;

  const fullTitleName = [data?.candidateTitle, data?.candidateName]
    .filter(Boolean)
    .join(' ')
    .trim();

  const cityPinLine = [
    data?.city?.trim(),
    data?.pinCode?.trim()
      ? `${data?.city?.trim() ? '' : ''}${data.pinCode.trim()}`
      : '',
  ]
    .filter(Boolean)
    .join('-');

  const terms = Array.isArray(data?.terms)
    ? data.terms.filter((t) => t && t.trim().length > 0)
    : [];

  return (
    <article
      ref={innerRef}
      className="offer-letter text-[#252525]"
      aria-label="Offer Letter A4 Document"
    >
      {/* Letterhead */}
      <LetterHeader
        settings={settings}
        companyId={company.id}
        organizationName={companyName}
      />

      {/* Date aligned right (optional Ref No on left only when toggled) */}
      <div className="mt-5 flex items-baseline justify-between gap-4 text-[11pt]">
        <div className="text-[10pt] text-[#252525]">
          {data?.showReferenceNumber && data?.letterNumber && (
            <span>Ref: {data.letterNumber}</span>
          )}
        </div>
        <div className="text-right whitespace-nowrap">
          {formattedLetterDate || 'Date'}
        </div>
      </div>

      {/* Recipient Block aligned left (matching KGISL reference) */}
      <div className="mt-4 text-[11pt] leading-[1.4]">
        <div className="font-bold">
          {fullTitleName ? `${fullTitleName},` : 'Mr./Ms. [Candidate Name],'}
        </div>
        {data?.fatherGuardianName?.trim() && (
          <div>C/o {data.fatherGuardianName.trim()},</div>
        )}
        <div className="whitespace-pre-line">
          {data?.address?.trim() || '[Candidate Address]'}
        </div>
        {data?.state?.trim() && <div>{data.state.trim()}</div>}
        <div>{cityPinLine ? `${cityPinLine}.` : '[City-PIN Code.]'}</div>
      </div>

      {/* Greeting */}
      <div className="mt-7 text-[11pt]">
        Dear{' '}
        <span className="font-bold">
          {fullTitleName || '[Candidate Name]'}
        </span>
        ,
      </div>

      {/* Centered Bold & Underlined Subject */}
      <div className="mt-4 mb-4 text-center text-[11pt] font-bold text-[#252525]">
        Sub:{' '}
        <span className="underline underline-offset-4">{subjectText}</span>
      </div>

      {/* Main Offer / Appointment / Relieving Body */}
      {isRelieving ? (
        <div className="space-y-3.5 text-[11pt] leading-[1.6] text-justify">
          <p>
            With reference to your resignation letter
            {formattedResignationDate ? ` dated ${formattedResignationDate}` : ''}
            , we wish to inform you that your resignation has been accepted and
            you are relieved from your duties as{' '}
            <span className="font-bold">
              {data?.designation?.trim() || '[Designation]'}
            </span>{' '}
            in the Department of{' '}
            <span className="font-bold">
              {data?.department?.trim() || '[Department]'}
            </span>
            {data?.employeeId?.trim() ? (
              <>
                {' '}
                (Employee ID:{' '}
                <span className="font-bold">{data.employeeId.trim()}</span>)
              </>
            ) : null}{' '}
            in <span className="font-bold">{companyName}</span>
            {data?.workLocation?.trim()
              ? `, ${data.workLocation.trim()}`
              : ', Coimbatore'}
            , effective from the close of business hours on{' '}
            <span className="font-bold">
              {formattedRelievingDate || '[Relieving Date]'}
            </span>
            .
          </p>
          <p>
            Your service with the {entityNoun} from{' '}
            <span className="font-bold">
              {formattedJoiningDate || '[Joining Date]'}
            </span>{' '}
            to{' '}
            <span className="font-bold">
              {formattedRelievingDate || '[Relieving Date]'}
            </span>{' '}
            has been satisfactory, and during your tenure you have discharged
            your duties and responsibilities sincerely.
          </p>
        </div>
      ) : (
        <div className="text-[11pt] leading-[1.6] text-justify">
          <p>
            With reference to your application and the subsequent interview, we
            are pleased to{' '}
            {isAppointment ? 'appoint you as' : 'offer you the position of'}{' '}
            <span className="font-bold">
              {data?.designation?.trim() || '[Designation]'}
            </span>{' '}
            in the Department of{' '}
            <span className="font-bold">
              {data?.department?.trim() || '[Department]'}
            </span>{' '}
            in <span className="font-bold">{companyName}</span>
            {data?.workLocation?.trim()
              ? `, ${data.workLocation.trim()}`
              : ', Coimbatore'}
            . Your date of joining will be{' '}
            <span className="font-bold">
              {formattedJoiningDate || '[Joining Date]'}
            </span>
            . Your salary will be{' '}
            <span className="font-bold">
              Rs. {formatIndianNumber(salary.grossMonthly)}  
            </span>
            .
          </p>
        </div>
      )}

      {/* Optional Salary Breakup Table (only when toggled on for Offer/Appointment) */}
      {!isRelieving && data?.includeSalaryBreakup && (
        <div className="mt-4 mb-4 avoid-break">
          <table className="w-full border-collapse border border-slate-300 text-[9.5pt]">
            <thead>
              <tr className="bg-[#EBF1F8] text-[#123B70]">
                <th className="border border-slate-300 px-2.5 py-1 text-left font-bold">
                  Compensation Component
                </th>
                <th className="border border-slate-300 px-2.5 py-1 text-right font-bold">
                  Monthly (Rs.)
                </th>
                <th className="border border-slate-300 px-2.5 py-1 text-right font-bold">
                  Annual (Rs.)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-300 px-2.5 py-1">
                  Basic Salary
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  {formatIndianNumber(salary.basicSalary)}
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  {formatIndianNumber(salary.basicSalary * 12)}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-2.5 py-1">
                  House Rent Allowance (HRA)
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  {formatIndianNumber(salary.hra)}
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  {formatIndianNumber(salary.hra * 12)}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-2.5 py-1">
                  Allowances
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  {formatIndianNumber(salary.allowances)}
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  {formatIndianNumber(salary.allowances * 12)}
                </td>
              </tr>
              {salary.otherBenefits > 0 && (
                <tr>
                  <td className="border border-slate-300 px-2.5 py-1">
                    Other Benefits
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                    {formatIndianNumber(salary.otherBenefits)}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                    {formatIndianNumber(salary.otherBenefits * 12)}
                  </td>
                </tr>
              )}
              <tr className="bg-slate-50 font-bold text-[#123B70]">
                <td className="border border-slate-300 px-2.5 py-1">
                  Gross Salary / Annual CTC
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  Rs. {formatIndianNumber(salary.grossMonthly)}
                </td>
                <td className="border border-slate-300 px-2.5 py-1 text-right tabular-nums">
                  Rs. {formatIndianNumber(salary.annualCtc)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* CONDITIONS / CLEARANCE DETAILS: */}
      {terms.length > 0 && (
        <div className="mt-6">
          <h2 className="text-[11pt] font-bold underline underline-offset-4 uppercase tracking-wide text-[#252525] mb-2.5">
            {isRelieving ? 'CLEARANCE & RELIEVING DETAILS:' : 'CONDITIONS:'}
          </h2>
          <ol className="list-decimal pl-8 space-y-1.5 text-[11pt] leading-[1.55] text-justify">
            {terms.map((condition, index) => (
              <li key={index} className="pl-1.5">
                {condition}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Supervision & Welcome / Farewell Paragraphs */}
      {isRelieving ? (
        <div className="mt-5 text-[11pt] leading-[1.55] text-justify">
          <p>
            We appreciate your contributions to the {entityNoun} and wish you
            every success in your future endeavors.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3.5 text-[11pt] leading-[1.55] text-justify">
          <p>
            You will work under the general guidance, supervision and direction of{' '}
            {effectiveReporting}.
          </p>
          <p>
            We welcome you to the {entityNoun} and hope that your association
            with us will be mutually beneficial.
          </p>
        </div>
      )}

      {/* Signature Section */}
      <SignatureSection
        signatoryName={data?.signatoryName}
        signatoryDesignation={data?.signatoryDesignation}
        organizationName={companyName}
        signatureImage={data?.signatureImage}
        includeAcceptance={Boolean(data?.includeAcceptance)}
      />
    </article>
  );
}

/**
 * Responsive container that automatically scales the A4 document to fit narrow viewports
 * while leaving print & PDF export completely unscaled.
 */
export default function OfferLetterPreview({ data, settings, documentRef }) {
  const containerRef = useRef(null);
  const localDocRef = useRef(null);
  const targetRef = documentRef || localDocRef;
  const [scale, setScale] = useState(1);
  const [docHeight, setDocHeight] = useState(1123);

  useEffect(() => {
    const container = containerRef.current;
    const docEl = targetRef.current;
    if (!container || !docEl) return;

    const updateDimensions = () => {
      const availableWidth = container.clientWidth;
      const naturalWidth = docEl.offsetWidth || 794;
      const naturalHeight = docEl.offsetHeight || 1123;
      const nextScale =
        availableWidth > 0 && availableWidth < naturalWidth
          ? availableWidth / naturalWidth
          : 1;
      setScale(nextScale);
      setDocHeight(naturalHeight);
    };

    updateDimensions();

    const observer = new ResizeObserver(updateDimensions);
    observer.observe(container);
    observer.observe(docEl);

    return () => observer.disconnect();
  }, [targetRef, data, settings]);

  return (
    <div
      ref={containerRef}
      className="print-only-container w-full flex justify-center overflow-hidden"
    >
      <div
        className="offer-letter-scale-box"
        style={{
          width: scale < 1 ? `${794 * scale}px` : '210mm',
          height: scale < 1 ? `${docHeight * scale}px` : 'auto',
        }}
      >
        <div
          style={{
            transform: scale < 1 ? `scale(${scale})` : 'none',
            transformOrigin: 'top left',
            width: '210mm',
          }}
        >
          <OfferLetterDocument
            data={data}
            settings={settings}
            innerRef={targetRef}
          />
        </div>
      </div>
    </div>
  );
}
