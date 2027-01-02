import skillAcademyLogo from '../assets/vinsup-logo.png';
import infotechLogo from '../assets/vinsup-infotech-logo.jpg';

export const COMPANIES = {
  'skill-academy': {
    id: 'skill-academy',
    name: 'VINSUP Skill Academy',
    upperName: 'VINSUP SKILL ACADEMY',
    tagline: 'Building Future – Ready Professionals',
    logo: skillAcademyLogo,
    entityNoun: 'Institution',
    entityLower: 'institution',
    possessiveNoun: 'institutional',
  },
  infotech: {
    id: 'infotech',
    name: 'VINSUP Infotech Pvt Ltd',
    upperName: 'VINSUP INFOTECH PVT LTD',
    tagline: 'Innovative Technology Solutions',
    logo: infotechLogo,
    entityNoun: 'Company',
    entityLower: 'company',
    possessiveNoun: 'company',
  },
};

export const COMPANY_LIST = [
  COMPANIES['skill-academy'],
  COMPANIES.infotech,
];

export function getCompanyConfig(companyIdOrName) {
  if (!companyIdOrName) return COMPANIES['skill-academy'];
  if (COMPANIES[companyIdOrName]) return COMPANIES[companyIdOrName];
  const lower = String(companyIdOrName).toLowerCase();
  if (lower.includes('infotech')) return COMPANIES.infotech;
  return COMPANIES['skill-academy'];
}

export function getDefaultTermsForCompany(
  companyId = 'skill-academy',
  probationPeriod = 'six months',
  noticePeriod = 'one month'
) {
  const company = getCompanyConfig(companyId);
  const noun = company.entityLower;
  const poss = company.possessiveNoun;

  return [
    `You will be in the probation period for ${probationPeriod} from the date of joining.`,
    `The employee will not be permitted to leave the ${noun} without providing ${noticePeriod} prior notice, as per the ${poss} policy.`,
    `You should abide by the Rules and Regulations of ${company.name} now in force or amended / altered / added to, from time to time.`,
    `You must maintain professional conduct and confidentiality while working with the ${noun}.`,
    `You will perform duties and responsibilities assigned by the management from time to time.`,
  ];
}

export function getDefaultRelievingTermsForCompany(companyId = 'skill-academy') {
  const company = getCompanyConfig(companyId);
  const poss = company.possessiveNoun;
  const isCompany = company.id === 'infotech';

  return [
    `All ${poss} assets, ID cards, documents, and handover responsibilities have been duly cleared.`,
    `Full and final settlement has been processed as per the ${poss} norms.`,
    `You are requested to continue maintaining strict confidentiality regarding ${poss} data, ${
      isCompany ? 'project' : 'training'
    } materials, and proprietary information.`,
  ];
}
