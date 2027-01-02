import React from 'react';
import { getCompanyConfig } from '../utils/companies';

export default function LetterHeader({ settings, companyId, organizationName }) {
  const company = getCompanyConfig(companyId || organizationName);
  const isInfotech = company.id === 'infotech';

  // Use custom uploaded logo from Settings only for Skill Academy if overridden,
  // otherwise always use the selected company's crisp official logo.
  const logoSrc =
    !isInfotech && settings?.logo ? settings.logo : company.logo;

  const displayOrgName = isInfotech
    ? company.upperName
    : settings?.organizationName || company.upperName;
  const displayTagline = isInfotech
    ? company.tagline
    : settings?.tagline || company.tagline;

  const hasCustomLogo = !isInfotech && Boolean(settings?.logo);
  const hasCustomBrandText =
    !isInfotech &&
    (displayOrgName.trim().toUpperCase() !== 'VINSUP SKILL ACADEMY' ||
      displayTagline.trim() !== 'Building Future – Ready Professionals');

  const showTextBlock =
    hasCustomLogo || settings?.showTextWithLogo || hasCustomBrandText;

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
        {/* Left: Selected Company Logo */}
        <div className="flex items-center gap-3 max-w-[50%]">
          <img
            src={logoSrc}
            alt={`${displayOrgName} — ${displayTagline}`}
            className="h-[74px] w-auto max-w-[215px] object-contain"
          />
          {showTextBlock ? (
            <div className="min-w-0 font-sans">
              <div className="text-[14px] font-bold tracking-wide text-[#123B70] leading-tight">
                {displayOrgName}
              </div>
              <div className="mt-0.5 text-[10.5px] font-medium text-[#C92535] leading-snug">
                {displayTagline}
              </div>
            </div>
          ) : (
            <div className="sr-only">
              <span>{displayOrgName}</span>
              <span>{displayTagline}</span>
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
