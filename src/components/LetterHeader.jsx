import React from 'react';
import defaultVinsupLogo from '../assets/vinsup-logo.png';

export default function LetterHeader({ settings }) {
  const logoSrc = settings?.logo || defaultVinsupLogo;
  const orgName = settings?.organizationName || 'VINSUP SKILL ACADEMY';
  const tagline = settings?.tagline || 'Building Future – Ready Professionals';
  const isDefaultLogo = !settings?.logo;
  const isCustomBrandText =
    orgName.trim().toUpperCase() !== 'VINSUP SKILL ACADEMY' ||
    tagline.trim() !== 'Building Future – Ready Professionals';

  const showTextBlock =
    !isDefaultLogo || settings?.showTextWithLogo || isCustomBrandText;

  const addressLines = (settings?.address || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const landmark = settings?.landmark?.trim();
  const phone = settings?.phone?.trim();
  const email = settings?.email?.trim();
  const website = settings?.website?.trim();

  return (
    <header className="pb-2.5 border-b-[2px] border-[#123B70]">
      <div className="flex items-start justify-between gap-4">
        {/* Left: VINSUP Logo + Organization Name & Tagline */}
        <div className="flex items-center gap-3 max-w-[50%]">
          <img
            src={logoSrc}
            alt={`${orgName} — ${tagline}`}
            className="h-[74px] w-auto max-w-[195px] object-contain"
          />
          {showTextBlock ? (
            <div className="min-w-0 font-sans">
              <div className="text-[14px] font-bold tracking-wide text-[#123B70] leading-tight">
                {orgName}
              </div>
              <div className="mt-0.5 text-[10.5px] font-medium text-[#C92535] leading-snug">
                {tagline}
              </div>
            </div>
          ) : (
            <div className="sr-only">
              <span>{orgName}</span>
              <span>{tagline}</span>
            </div>
          )}
        </div>

        {/* Right: Complete Organization Address & Settings-Configured Contact Info */}
        <div className="max-w-[50%] text-right font-sans text-[9.5pt] leading-[1.35] text-[#123B70]">
          {addressLines.map((line, idx) => (
            <div key={idx} className="font-medium">
              {line}
            </div>
          ))}
          {landmark && <div className="font-medium">{landmark}</div>}
          {(phone || email || website) && (
            <div className="mt-0.5 space-y-0.5">
              {phone && (
                <div>
                  <span className="font-semibold">Phone :</span> {phone}
                </div>
              )}
              {email && (
                <div>
                  <span className="font-semibold">Email :</span> {email}
                </div>
              )}
              {website && (
                <div>
                  <span className="font-semibold">Website :</span> {website}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
