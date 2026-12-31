import React from 'react';
import defaultCeoSignature from '../assets/ceo-signature.png';

export default function SignatureSection({
  signatoryName,
  signatoryDesignation,
  organizationName,
  signatureImage,
  includeAcceptance = false,
}) {
  const effectiveSignature =
    signatureImage === '' ? '' : signatureImage || defaultCeoSignature;

  return (
    <div className="mt-8 avoid-break">
      {/* Authorized Signatory matching KGISL exact spacing */}
      <div className="text-[11pt] leading-[1.45] text-[#252525]">
        <p className="mb-1">Yours Truly,</p>

        <div className="my-1.5 min-h-[46px] flex items-end pl-6">
          {effectiveSignature ? (
            <img
              src={effectiveSignature}
              alt={`Signature of ${signatoryName || signatoryDesignation || 'CEO'}`}
              className="max-h-[46px] max-w-[160px] object-contain"
            />
          ) : (
            <div className="h-[40px]" aria-hidden="true" />
          )}
        </div>

        {signatoryName?.trim() && (
          <p className="text-[#252525]">({signatoryName.trim()})</p>
        )}
        <p className="text-[#252525] tracking-wider">
          {signatoryDesignation || 'C E O'}
        </p>
        <p className="text-[#252525]">
          {organizationName || 'VINSUP Skill Academy'}
        </p>
      </div>

      {/* Optional Candidate Acceptance Section (only when toggled on) */}
      {includeAcceptance && (
        <div className="mt-6 pt-3.5 border-t border-dashed border-slate-400 text-[10.5pt] leading-[1.5] text-[#252525]">
          <p className="font-semibold uppercase tracking-wide text-[9.5pt] text-[#123B70] mb-1">
            Candidate Acceptance
          </p>
          <p>
            I hereby accept the above offer and agree to the terms and
            conditions mentioned in this letter.
          </p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>Candidate Signature: ______________________</div>
            <div>Date: ______________________</div>
          </div>
        </div>
      )}
    </div>
  );
}
