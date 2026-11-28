import type { Scheme } from '@/types';
import { buildSchemeText } from '@/lib/scheme-translations';

// Government scheme dataset. Only well-known, verifiable central & state schemes
// are included. Benefit amounts and income limits reflect publicly published
// scheme parameters; verify with the official source in `officialSourceUrl`.
// Schemes marked `needs-verification` should be confirmed with the department.

const SCHEMES_RAW: Omit<Scheme, 'translations'>[] = [
  {
    schemeId: 'pmkisan',
    schemeName: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    governmentLevel: 'central',
    department: 'Ministry of Agriculture and Farmers Welfare',
    targetCategory: ['farmer', 'financial'],
    description:
      'Income support scheme providing direct cash transfer to small and marginal farmer families holding cultivable land.',
    benefits:
      'Up to Rs. 6,000 per year per family in three equal instalments, credited directly to the bank account.',
    eligibilityConditions: [
      'Small and marginal farmer families holding cultivable land',
      'Family holds cultivable land in own name',
      'Institutional landholders, serving/retired government employees (Group A/Group B) are excluded',
    ],
    requiredDocuments: [
      'Aadhaar card',
      'Land ownership records (patta/khata)',
      'Bank account details',
      'Citizenship proof',
    ],
    applicationSteps: [
      'Visit the official PM-KISAN portal',
      'Click "New Farmer Registration"',
      'Enter Aadhaar, land and bank details',
      'Submit and verify via OTP at the Common Service Centre if needed',
    ],
    officialWebsite: 'https://pmkisan.gov.in',
    officialSourceUrl: 'https://pmkisan.gov.in',
    onlineApplyUrl: 'https://pmkisan.gov.in/NewRegistration.aspx',
    offlineApply:
      'Apply at your Block Development Office, Village Administrative Officer (VAO), or the nearest Common Service Centre (CSC) / e-Sevai centre.',
    applicableState: 'all',
    requiresLand: true,
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'pmjay',
    schemeName: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
    governmentLevel: 'central',
    department: 'National Health Authority, Ministry of Health and Family Welfare',
    targetCategory: ['health', 'financial'],
    description:
      'Health assurance scheme offering cashless hospital cover of up to Rs. 5 lakh per family per year for eligible poor families.',
    benefits:
      'Cashless hospitalisation cover up to Rs. 5,00,000 per family per year at empanelled hospitals.',
    eligibilityConditions: [
      'Family listed in the SECC-2011 database or eligible as per state criteria',
      'No income threshold fixed; based on deprivation/occupational criteria',
      'Coverage includes priority households and vulnerable groups',
    ],
    requiredDocuments: [
      'Aadhaar card or ration card',
      'Mobile number',
      'Family ID if issued by the state',
    ],
    applicationSteps: [
      'Locate the nearest Ayushman Bharat desk at an empanelled hospital or CSC',
      'Provide Aadhaar/ration card for verification',
      'Get the Ayushman Bharat Card (PMJAY ID)',
      'Use the card at any empanelled hospital for cashless treatment',
    ],
    officialWebsite: 'https://pmjay.gov.in',
    officialSourceUrl: 'https://pmjay.gov.in',
    onlineApplyUrl: 'https://mercfacility.pmjay.gov.in/',
    offlineApply:
      'Visit the Ayushman Bharat help desk at the nearest empanelled government hospital or a Common Service Centre (CSC).',
    applicableState: 'all',
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'nsap',
    schemeName: 'National Social Assistance Programme (NSAP) — Old Age Pension',
    governmentLevel: 'central',
    department: 'Ministry of Rural Development',
    targetCategory: ['health', 'financial', 'other'],
    description:
      'Social pension for below-poverty-line senior citizens aged 60 and above.',
    benefits:
      'Monthly old age pension under IGNOAPS; central share plus applicable state share credited directly.',
    eligibilityConditions: [
      'Age 60 years or above',
      'Belongs to a Below Poverty Line (BPL) household',
      'Applicant should not be receiving any other pension',
    ],
    requiredDocuments: [
      'Age proof (Aadhaar / Voter ID / Birth certificate)',
      'BPL / ration card',
      'Bank or post office account details',
    ],
    applicationSteps: [
      'Apply at the local Gram Panchayat / Municipality office',
      'Submit age proof and BPL certificate',
      'Officials verify and forward to state nodal agency',
      'Pension credited to bank/post office account after approval',
    ],
    officialWebsite: 'https://nsap.nic.in',
    officialSourceUrl: 'https://nsap.nic.in',
    offlineApply:
      'Apply at your Gram Panchayat / Municipality office or the nearest Common Service Centre (CSC).',
    applicableState: 'all',
    minAge: 60,
    maxIncome: 60000,
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'pmay-g',
    schemeName: 'Pradhan Mantri Awas Yojana — Gramin (PMAY-G)',
    governmentLevel: 'central',
    department: 'Ministry of Rural Development',
    targetCategory: ['housing', 'financial'],
    description:
      'Housing assistance for homeless families and those living in kutcha houses in rural areas.',
    benefits:
      'Financial assistance for construction of a pucca house with basic amenities; amount varies by state and plain/hilly area.',
    eligibilityConditions: [
      'Homeless or living in kutcha/dilapidated house',
      'Belongs to a household without a pucca house',
      'Preference to SC/ST, minorities, women-led households',
    ],
    requiredDocuments: [
      'Aadhaar card',
      'Bank account details',
      'Residence / caste proof if applicable',
      'Land documents or no-objection for construction',
    ],
    applicationSteps: [
      'Apply through the local Gram Panchayat or the AwaasApp',
      'Officials conduct physical survey and verification',
      'Name added to the Permanent Wait List if eligible',
      'Housing assistance credited in instalments during construction',
    ],
    officialWebsite: 'https://pmayg.nic.in',
    officialSourceUrl: 'https://pmayg.nic.in',
    offlineApply:
      'Apply at your Block Development Office (BDO) / Gram Panchayat or the nearest Common Service Centre (CSC).',
    applicableState: 'all',
    maxIncome: 100000,
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'pmjjby',
    schemeName: 'Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)',
    governmentLevel: 'central',
    department: 'Ministry of Finance',
    targetCategory: ['financial', 'health'],
    description:
      'Low-cost life insurance cover for savings bank account holders aged 18 to 50.',
    benefits:
      'Life insurance cover of Rs. 2,00,000 on death of the member, at an annual premium of Rs. 436 (auto-debited).',
    eligibilityConditions: [
      'Savings bank account holder',
      'Age between 18 and 50 years',
      'Consent for auto-debit of premium',
    ],
    requiredDocuments: [
      'Savings bank account details',
      'Aadhaar card',
      'Nominee details',
    ],
    applicationSteps: [
      'Visit your bank branch or use the bank’s mobile app',
      'Fill the PMJJBY enrolment form',
      'Submit Aadhaar and nominee details',
      'Annual premium is auto-debited every year',
    ],
    officialWebsite: 'https://jjby.gov.in',
    officialSourceUrl: 'https://jjby.gov.in',
    offlineApply:
      'Enrol at your bank branch (official form) or the nearest Common Service Centre (CSC).',
    applicableState: 'all',
    minAge: 18,
    maxAge: 50,
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'pmsy',
    schemeName: 'Pradhan Mantri Matsya Sampada Yojana (PMMSY)',
    governmentLevel: 'central',
    department: 'Department of Fisheries, Ministry of Fisheries, Animal Husbandry and Dairying',
    targetCategory: ['farmer', 'employment', 'financial'],
    description:
      'Scheme to enhance fish production and create livelihood opportunities for fishers and fish farmers.',
    benefits:
      'Subsidised assistance for construction of fish ponds, inputs, vehicles, and infrastructure; subsidy varies by component.',
    eligibilityConditions: [
      'Fishers, fish farmers, fisheries cooperatives and entrepreneurs',
      'Engaged in inland or marine fisheries activity',
    ],
    requiredDocuments: [
      'Aadhaar card',
      'Bank account details',
      'Land / water body documents for the proposed activity',
      'Project proposal / estimate',
    ],
    applicationSteps: [
      'Approach the State Fisheries Department or district office',
      'Submit the project proposal and documents',
      'Approval by the district-level committee',
      'Subsidy released in tranches after inspection',
    ],
    officialWebsite: 'https://pmmsy.dof.gov.in',
    officialSourceUrl: 'https://pmmsy.dof.gov.in',
    offlineApply:
      'Apply at the District Fisheries Office or the nearest Common Service Centre (CSC).',
    applicableState: 'all',
    occupations: ['fisher', 'fish farmer', 'fisheries'],
    verificationStatus: 'needs-verification',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'pmmvy',
    schemeName: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    governmentLevel: 'central',
    department: 'Ministry of Women and Child Development',
    targetCategory: ['women', 'health', 'financial'],
    description:
      'Maternity benefit scheme providing cash incentives to pregnant and lactating mothers for the first living child.',
    benefits:
      'Cash benefit of Rs. 5,000 in instalments to the mother for health and nutrition, paid directly to the bank account.',
    eligibilityConditions: [
      'Pregnant and lactating mothers aged 19 years and above',
      'For the first living child',
      'Not applicable to government employees',
    ],
    requiredDocuments: [
      'Aadhaar card of mother',
      'MCP card / pregnancy registration',
      'Bank account in mother’s name',
      'Child birth certificate (for later instalments)',
    ],
    applicationSteps: [
      'Register pregnancy at the Anganwadi centre',
      'Fill the PMMVY application form with Aadhaar and bank details',
      'Submit at Anganwadi / health centre',
      'Instalments credited on meeting the milestones',
    ],
    officialWebsite: 'https://wcd.nic.in/schemes/pradhan-mantri-matru-vandana-yojana',
    officialSourceUrl: 'https://wcd.nic.in/schemes/pradhan-mantri-matru-vandana-yojana',
    offlineApply:
      'Apply at the nearest Anganwadi centre, Primary Health Centre (PHC), or Women & Child Development Department office.',
    applicableState: 'all',
    minAge: 19,
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'nsp',
    schemeName: 'National Scholarship Portal (NSP) — Post-Matric Scholarships',
    governmentLevel: 'central',
    department: 'Ministry of Education / Multiple Ministries',
    targetCategory: ['education', 'financial'],
    description:
      'Single-window portal for scholarships for students from SC/ST/OBC/Minority/EBC categories at the post-matric level.',
    benefits:
      'Variable scholarship covering tuition, maintenance and other allowances as per the scheme selected.',
    eligibilityConditions: [
      'Student studying at post-matriculation level (Class 11 onwards)',
      'Belongs to SC/ST/OBC/Minority/EBC as per the relevant scheme',
      'Family income within the scheme’s prescribed limit (generally Rs. 2.5 lakh/year, varies)',
    ],
    requiredDocuments: [
      'Educational certificates',
      'Income certificate',
      'Caste certificate (where applicable)',
      'Bank account details and Aadhaar',
      'Institution verification / bonafide',
    ],
    applicationSteps: [
      'Register on the National Scholarship Portal (scholarships.gov.in)',
      'Select the applicable scheme and fill the application',
      'Upload documents and submit',
      'Institution verifies; funds disbursed via DBT',
    ],
    officialWebsite: 'https://www.scholarships.gov.in',
    officialSourceUrl: 'https://www.scholarships.gov.in',
    onlineApplyUrl: 'https://www.scholarships.gov.in',
    offlineApply:
      'Apply through your educational institution’s scholarship section or the nearest Common Service Centre (CSC).',
    applicableState: 'all',
    maxIncome: 250000,
    occupations: ['student'],
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'pmkvy',
    schemeName: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY)',
    governmentLevel: 'central',
    department: 'Ministry of Skill Development and Entrepreneurship',
    targetCategory: ['employment', 'education'],
    description:
      'Skill development scheme providing short-term skill training to youth and certifying prior learning.',
    benefits:
      'Free short-term skill training with certification; monetary reward on successful assessment (amount varies by job role).',
    eligibilityConditions: [
      'Indian citizen aged 15 years and above',
      'Unemployed or seeking skill certification',
      'Satisfies criteria of the specific job role',
    ],
    requiredDocuments: [
      'Aadhaar card',
      'Educational qualification proof',
      'Bank account details',
      'Passport-size photograph',
    ],
    applicationSteps: [
      'Find a PMKVY training centre via the official portal',
      'Register with Aadhaar and personal details',
      'Attend the short-term training course',
      'Get certified after the assessment',
    ],
    officialWebsite: 'https://www.pmkvyofficial.org',
    officialSourceUrl: 'https://www.pmkvyofficial.org',
    onlineApplyUrl: 'https://www.pmkvyofficial.org',
    offlineApply:
      'Visit the nearest PMKVY training centre or Common Service Centre (CSC) to enrol.',
    applicableState: 'all',
    minAge: 15,
    occupations: ['unemployed', 'student', 'youth'],
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'sukanya',
    schemeName: 'Sukanya Samriddhi Yojana',
    governmentLevel: 'central',
    department: 'Ministry of Finance',
    targetCategory: ['women', 'financial', 'education'],
    description:
      'Small savings scheme for the girl child, encouraging long-term savings for her education and marriage.',
    benefits:
      'Attractive interest rate (notified quarterly); deposit up to Rs. 1.5 lakh/year is tax-deductible under Sec 80C.',
    eligibilityConditions: [
      'Account opened for a girl child below 10 years',
      'Only for girl child who is an Indian citizen',
      'One account per girl child; max two per family (exceptions for twins/triplets)',
    ],
    requiredDocuments: [
      'Girl child’s birth certificate',
      'Guardian’s Aadhaar / ID proof',
      'Address proof',
      'Photographs',
    ],
    applicationSteps: [
      'Visit a post office or authorised bank',
      'Submit the birth certificate and guardian’s ID',
      'Open the Sukanya Samriddhi Account',
      'Deposit up to Rs. 1.5 lakh each financial year',
    ],
    officialWebsite: 'https://www.india.gov.in/sukanya-samriddhi-yojna',
    officialSourceUrl: 'https://www.india.gov.in/sukanya-samriddhi-yojna',
    offlineApply:
      'Open the account at any post office or authorised bank branch.',
    applicableState: 'all',
    verificationStatus: 'verified',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'tn-muthulakshmi',
    schemeName: 'Tamil Nadu Muvalur Ramamirtham Ammal Maternity Assistance Scheme',
    governmentLevel: 'state',
    department: 'Government of Tamil Nadu, Department of Social Welfare',
    targetCategory: ['women', 'health', 'financial'],
    description:
      'Tamil Nadu state maternity assistance scheme for poor pregnant women, with cash aid and nutrition support.',
    benefits:
      'Maternity assistance of Rs. 12,000 (in instalments) plus nutrition kit, to support the mother and child.',
    eligibilityConditions: [
      'Resident of Tamil Nadu',
      'Belongs to Below Poverty Line (BPL) household',
      'Pregnant women aged 19 years and above',
      'First two live births',
    ],
    requiredDocuments: [
      'Aadhaar / ration card',
      'BPL certificate',
      'Pregnancy registration at the health centre',
      'Bank account in mother’s name',
    ],
    applicationSteps: [
      'Register pregnancy at the nearest Primary Health Centre',
      'Apply through the Village Panchayat / Anganwadi',
      'Submit BPL and bank details',
      'Assistance credited in instalments during pregnancy and after delivery',
    ],
    officialWebsite: 'https://www.tn.gov.in',
    officialSourceUrl: 'https://www.tn.gov.in/scheme',
    offlineApply:
      'Apply at the nearest Primary Health Centre (PHC), Village Panchayat / Anganwadi in Tamil Nadu.',
    applicableState: 'tamil nadu',
    minAge: 19,
    maxIncome: 72000,
    verificationStatus: 'needs-verification',
    lastVerifiedDate: '2024-12-01',
  },
  {
    schemeId: 'tn-free-bus',
    schemeName: 'Tamil Nadu Free Bus Pass Scheme for Women',
    governmentLevel: 'state',
    department: 'Government of Tamil Nadu, Transport Department',
    targetCategory: ['women', 'financial'],
    description:
      'Free bus travel for women in Tamil Nadu government town buses, aimed at improving mobility and savings.',
    benefits:
      'Zero-fare travel on government town buses within Tamil Nadu for women and transgender persons.',
    eligibilityConditions: [
      'Resident of Tamil Nadu',
      'Women and transgender persons',
      'Travel within Tamil Nadu in government town buses',
    ],
    requiredDocuments: [
      'Aadhaar card or any photo ID',
    ],
    applicationSteps: [
      'Carry a valid photo ID while boarding',
      'Show the ID to the conductor when asked',
      'Travel free of cost in government town buses',
    ],
    officialWebsite: 'https://www.tn.gov.in',
    officialSourceUrl: 'https://www.tn.gov.in',
    offlineApply:
      'No application needed — just carry a valid photo ID while boarding government town buses in Tamil Nadu.',
    applicableState: 'tamil nadu',
    verificationStatus: 'needs-verification',
    lastVerifiedDate: '2024-12-01',
  },
];

// Tamil-specific eligibility/steps (we have full translations from original data).
const TAMIL_EXTRA: Record<string, { eligibility: string[]; steps: string[] }> = {
  pmkisan: {
    eligibility: [
      'சொந்தமாக விவசாய நிலம் வைத்திருக்கும் சிறு & குறுகிய விவசாயிகள்',
      'குடும்பத்தின் பெயரில் விவசாய நிலம் இருக்க வேண்டும்',
      'அரசு ஊழியர்கள் (Group A/B), நிறுவன நில உரிமையாளர்கள் தகுதியற்றவர்கள்',
    ],
    steps: [
      'அதிகாரப்பூர்வ PM-KISAN இணையதளத்திற்குச் செல்லவும்',
      '"New Farmer Registration" என்பதைக் க்ளிக் செய்யவும்',
      'ஆதார், நில மற்றும் வங்கி விவரங்களை உள்ளிடவும்',
      'தேவைப்பட்டால் காமன் சர்வீஸ் சென்டரில் OTP மூலம் சரிபார்க்கவும்',
    ],
  },
  pmjay: {
    eligibility: [
      'SECC-2011 பட்டியலில் உள்ள அல்லது மாநில அளவுகோல்படி தகுதியான குடும்பங்கள்',
      'வருமான வரம்பு நிர்ணயிக்கப்படவில்லை; பற்றாக்குறை/தொழில் அடிப்படையில்',
      'முன்னுரிமை குடும்பங்கள் மற்றும் பாதிக்கப்படும் குழுக்களுக்கு உதவி',
    ],
    steps: [
      'அருகிலுள்ள அங்கீகரிக்கப்பட்ட மருத்துவமனை அல்லது CSC-ல் ஆயுஷ்மான் டெஸ்க்கைத் தொடர்பு கொள்ளவும்',
      'சரிபார்ப்புக்கு ஆதார்/ரேஷன் அட்டை கொடுக்கவும்',
      'ஆயுஷ்மான் பாரத் அட்டை (PMJAY ID) பெறவும்',
      'அங்கீகரிக்கப்பட்ட மருத்துவமனைகளில் கேஷ்லெஸ் சிகிச்சைக்கு அட்டையைப் பயன்படுத்தவும்',
    ],
  },
  nsap: {
    eligibility: [
      'வயது 60 ஆண்டுகள் அல்லது அதற்கு மேல்',
      'வறுமைக் கோட்டிற்கு கீழ் (BPL) குடும்பத்தைச் சேர்ந்தவர்',
      'வேறு ஓய்வூதியம் பெறாதவர்',
    ],
    steps: [
      'உள்ளாட்சி அலுவலகத்தில் விண்ணப்பிக்கவும்',
      'வயது மற்றும் BPL சான்றிதழை சமர்ப்பிக்கவும்',
      'அதிகாரிகள் சரிபார்த்து மாநில நோடல் ஏஜென்சிக்கு அனுப்புவார்கள்',
      'ஒப்புதலுக்குப் பிறகு ஓய்வூதியம் கணக்கில் வரவு வைக்கப்படும்',
    ],
  },
  'pmay-g': {
    eligibility: [
      'வீடற்றவர் அல்லது குடிசை/பழைய வீட்டில் வாழ்பவர்',
      'பக்கா வீடு இல்லாத குடும்பங்கள்',
      'SC/ST, சிறுபான்மையினர், பெண் தலைமை குடும்பங்களுக்கு முன்னுரிமை',
    ],
    steps: [
      'உள்ளாட்சி அலுவலகம் அல்லது AwaasApp மூலம் விண்ணப்பிக்கவும்',
      'அதிகாரிகள் நேரடி சர்வே மற்றும் சரிபார்ப்பு செய்வார்கள்',
      'தகுதியானால் Permanent Wait List-ல் பெயர் சேர்க்கப்படும்',
      'கட்டுமானத்தின்போது தவணைகளில் உதவி வழங்கப்படும்',
    ],
  },
  pmjjby: {
    eligibility: [
      'சேமிப்பு வங்கிக் கணக்கு வைத்திருப்பவர்',
      'வயது 18 முதல் 50 வரை',
      'காப்பீட்டு கட்டணம் தானாகப் பிடிக்க சம்மதம்',
    ],
    steps: [
      'உங்கள் வங்கி கிளைக்குச் செல்லவும் அல்லது மொபைல் ஆப்பைப் பயன்படுத்தவும்',
      'PMJJBY விண்ணப்பப் படிவத்தை நிரப்பவும்',
      'ஆதார் மற்றும் nominee விவரத்தை சமர்ப்பிக்கவும்',
      'ஆண்டுதோறும் காப்பீட்டு கட்டணம் தானாகப் பிடிக்கப்படும்',
    ],
  },
  pmsy: {
    eligibility: [
      'மீனவர்கள், மீன் வளர்ப்பாளர்கள், மீன்பிடி கூட்டுறவு மற்றும் தொழில்முனைவோர்',
      'உள்நாட்டு அல்லது கடலோர மீன்பிடித் தொழிலில் ஈடுபடுபவர்',
    ],
    steps: [
      'மாநில மீன்வளத் துறை அல்லது மாவட்ட அலுவலகத்தை அணுகவும்',
      'திட்ட அறிக்கை மற்றும் ஆவணங்களை சமர்ப்பிக்கவும்',
      'மாவட்ட மட்டக் குழு ஒப்புதல் அளிக்கும்',
      'ஆய்வுக்குப் பிறகு மானியம் தவணைகளில் வழங்கப்படும்',
    ],
  },
  pmmvy: {
    eligibility: [
      '19 வயது மற்றும் அதற்கு மேற்பட்ட கர்ப்பிணி மற்றும் பாலூட்டும் தாய்மார்கள்',
      'முதல் குழந்தைக்கு மட்டும்',
      'அரசு ஊழியர்களுக்கு பொருந்தாது',
    ],
    steps: [
      'அங்கன்வாடி மையத்தில் கர்ப்பத்தைப் பதிவு செய்யவும்',
      'PMMVY விண்ணப்பப் படிவத்தை ஆதார் மற்றும் வங்கி விவரத்துடன் நிரப்பவும்',
      'அங்கன்வாடி / சுகாதார மையத்தில் சமர்ப்பிக்கவும்',
      'மைல்கற்கள் நிறைவேற்றப்பட்டவுடன் தவணைகள் வழங்கப்படும்',
    ],
  },
  nsp: {
    eligibility: [
      'பட்டமேற்படிப்பு (11-ஆம் வகுப்பு முதல்) மாணவர்',
      'SC/ST/OBC/சிறுபான்மை/EBC பிரிவினர்',
      'குடும்ப வருமானம் திட்டத்தின் வரம்பிற்குள் (பொதுவாக ஆண்டுக்கு ரூ. 2.5 லட்சம், மாறுபடலாம்)',
    ],
    steps: [
      'தேசிய உதவித்தொகை இணையதளத்தில் பதிவு செய்யவும்',
      'பொருந்தும் திட்டத்தைத் தேர்ந்தெடுத்து விண்ணப்பிக்கவும்',
      'ஆவணங்களை பதிவேற்றி சமர்ப்பிக்கவும்',
      'நிறுவனம் சரிபார்த்த பிறகு DBT மூலம் தொகை வழங்கப்படும்',
    ],
  },
  pmkvy: {
    eligibility: [
      '15 வயது மற்றும் அதற்கு மேற்பட்ட இந்தியக் குடிமகன்',
      'வேலையில்லாதவர் அல்லது திறன் சான்றிதழ் தேடுபவர்',
      'குறிப்பிட்ட வேலைப் பகுதியின் அளவுகோல்களை பூர்த்தி செய்பவர்',
    ],
    steps: [
      'அதிகாரப்பூர்வ இணையதளம் மூலம் PMKVY பயிற்சி மையத்தைக் கண்டறியவும்',
      'ஆதார் மற்றும் தனிப்பட்ட விவரத்துடன் பதிவு செய்யவும்',
      'குறுகிய கால பயிற்சி பாடத்தில் கலந்து கொள்ளவும்',
      'தேர்வுக்குப் பிறகு சான்றிதழ் பெறவும்',
    ],
  },
  sukanya: {
    eligibility: [
      '10 வயதுக்குட்பட்ட பெண் குழந்தைக்கு கணக்கு தொடங்கப்படும்',
      'இந்திய குடிமகளான பெண் குழந்தைக்கு மட்டுமே',
      'ஒரு பெண் குழந்தைக்கு ஒரு கணக்கு; குடும்பத்திற்கு அதிகபட்சம் இரண்டு (இரட்டை/மும்மடி விதிவிலக்கு)',
    ],
    steps: [
      'அஞ்சலகம் அல்லது அங்கீகரிக்கப்பட்ட வங்கிக்குச் செல்லவும்',
      'பிறப்பு சான்றிதழ் மற்றும் பாதுகாவலரின் ஐடியை சமர்ப்பிக்கவும்',
      'சுகன்யா சம்ரித்தி கணக்கைத் தொடங்கவும்',
      'ஒவ்வொரு நிதியாண்டும் ரூ. 1.5 லட்சம் வரை செலுத்தவும்',
    ],
  },
  'tn-muthulakshmi': {
    eligibility: [
      'தமிழ்நாடு குடியுரிமை',
      'வறுமைக் கோட்டிற்கு கீழ் (BPL) குடும்பம்',
      '19 வயது மற்றும் அதற்கு மேற்பட்ட கர்ப்பிணிப் பெண்கள்',
      'முதல் இரண்டு குழந்தைப் பிறப்புகள்',
    ],
    steps: [
      'அருகிலுள்ள முதன்மை சுகாதார மையத்தில் கர்ப்பத்தைப் பதிவு செய்யவும்',
      'ஊராட்சி / அங்கன்வாடி மூலம் விண்ணப்பிக்கவும்',
      'BPL மற்றும் வங்கி விவரத்தை சமர்ப்பிக்கவும்',
      'கர்ப்பகாலத்திலும் பிரசவத்திற்குப் பிறகும் தவணைகளில் உதவி வழங்கப்படும்',
    ],
  },
  'tn-free-bus': {
    eligibility: [
      'தமிழ்நாடு குடியுரிமை',
      'பெண்கள் மற்றும் மூன்றாம் பாலினத்தவர்',
      'தமிழ்நாட்டிற்குள் அரசு நகர பேருந்துகளில் பயணம்',
    ],
    steps: [
      'ஏறும்போது செல்லுபடியாகும் புகைப்படம் கொண்ட ஐடியை எடுத்துச் செல்லவும்',
      'கண்டக்டர் கேட்டால் ஐடியை காட்டவும்',
      'அரசு நகர பேருந்துகளில் இலவசமாக பயணிக்கவும்',
    ],
  },
};

export const schemes: Scheme[] = SCHEMES_RAW.map((raw) => {
  const translations: Scheme['translations'] = {};

  (['ta', 'hi', 'ml', 'te'] as const).forEach((lang) => {
    const en = {
      schemeName: raw.schemeName,
      description: raw.description,
      benefits: raw.benefits,
      eligibility: raw.eligibilityConditions,
      requiredDocuments: raw.requiredDocuments,
      applicationSteps: raw.applicationSteps,
      offlineApply: raw.offlineApply,
    };
    const built = buildSchemeText(raw.schemeId, lang, en);

    // For Tamil, prefer full eligibility/steps when available.
    if (lang === 'ta' && TAMIL_EXTRA[raw.schemeId]) {
      translations.ta = {
        schemeName: built.schemeName,
        description: built.description,
        benefits: built.benefits,
        eligibility: TAMIL_EXTRA[raw.schemeId].eligibility,
        requiredDocuments: built.requiredDocuments,
        applicationSteps: TAMIL_EXTRA[raw.schemeId].steps,
        offlineApply: built.offlineApply,
      };
    } else {
      translations[lang] = built;
    }
  });

  return { ...raw, translations };
});
