import type { SchemeText, Lang } from '@/types';

// Shared per-language document and step vocabulary used to assemble
// scheme-specific document/step lists without duplicating every word.
const DOCS: Record<Lang, Record<string, string>> = {
  en: {
    aadhaar: 'Aadhaar card',
    land: 'Land ownership records (patta/khata)',
    bank: 'Bank account details',
    citizen: 'Citizenship proof',
    ration: 'Aadhaar card or ration card',
    mobile: 'Mobile number',
    familyId: 'Family ID if issued by the state',
    ageProof: 'Age proof (Aadhaar / Voter ID / Birth certificate)',
    bpl: 'BPL / ration card',
    bankPost: 'Bank or post office account details',
    residence: 'Residence / caste proof if applicable',
    landDoc: 'Land documents or no-objection for construction',
    savings: 'Savings bank account details',
    nominee: 'Nominee details',
    water: 'Land / water body documents for the proposed activity',
    project: 'Project proposal / estimate',
    motherAadhaar: "Aadhaar card of mother",
    mcp: 'MCP card / pregnancy registration',
    motherBank: 'Bank account in mother’s name',
    birthCert: 'Child birth certificate (for later instalments)',
    edu: 'Educational certificates',
    income: 'Income certificate',
    caste: 'Caste certificate (where applicable)',
    bankAadhaar: 'Bank account details and Aadhaar',
    bonafide: 'Institution verification / bonafide',
    photo: 'Passport-size photograph',
    girlBirth: 'Girl child’s birth certificate',
    guardianId: 'Guardian’s Aadhaar / ID proof',
    address: 'Address proof',
    photos: 'Photographs',
    photoId: 'Aadhaar card or any photo ID',
  },
  ta: {
    aadhaar: 'ஆதார் அட்டை',
    land: 'நில உரிமை ஆவணங்கள் (பட்டா)',
    bank: 'வங்கிக் கணக்கு விவரம்',
    citizen: 'குடியுரிமை சான்று',
    ration: 'ஆதார் அட்டை அல்லது ரேஷன் அட்டை',
    mobile: 'மொபைல் எண்',
    familyId: 'மாநிலம் வழங்கியிருந்தால் குடும்ப ஐடி',
    ageProof: 'வயது சான்று (ஆதார் / வாக்காளர் ஐடி / பிறப்பு சான்றிதழ்)',
    bpl: 'BPL / ரேஷன் அட்டை',
    bankPost: 'வங்கி அல்லது அஞ்சல் கணக்கு விவரம்',
    residence: 'வசிப்பிட / சாதி சான்று (தேவைப்பட்டால்)',
    landDoc: 'நில ஆவணம் அல்லது கட்டுமானத்திற்கு ஆட்சேபணை இல்லை என்ற சான்று',
    savings: 'சேமிப்பு வங்கிக் கணக்கு விவரம்',
    nominee: 'நியமித்த நபர் (nominee) விவரம்',
    water: 'முன்மொழியப்பட்ட தொழிலுக்கான நில / நீர்நிலை ஆவணம்',
    project: 'திட்ட அறிக்கை / மதிப்பீடு',
    motherAadhaar: 'தாயின் ஆதார் அட்டை',
    mcp: 'MCP அட்டை / கர்ப்பப் பதிவு',
    motherBank: 'தாயின் பெயரில் வங்கிக் கணக்கு',
    birthCert: 'குழந்தையின் பிறப்பு சான்றிதழ் (அடுத்த தவணைக்கு)',
    edu: 'கல்வி சான்றிதழ்கள்',
    income: 'வருமான சான்றிதழ்',
    caste: 'சாதி சான்றிதழ் (தேவைப்பட்டால்)',
    bankAadhaar: 'வங்கிக் கணக்கு விவரம் மற்றும் ஆதார்',
    bonafide: 'நிறுவனப் பதிவு / போனபைடு சான்று',
    photo: 'பாஸ்போர்ட் அளவு புகைப்படம்',
    girlBirth: 'பெண் குழந்தையின் பிறப்பு சான்றிதழ்',
    guardianId: 'பாதுகாவலரின் ஆதார் / அடையாள சான்று',
    address: 'முகவரி சான்று',
    photos: 'புகைப்படங்கள்',
    photoId: 'ஆதார் அட்டை அல்லது ஏதேனும் புகைப்படம் கொண்ட ஐடி',
  },
  hi: {
    aadhaar: 'आधार कार्ड',
    land: 'भूमि स्वामित्व दस्तावेज़ (पट्टा)',
    bank: 'बैंक खाता विवरण',
    citizen: 'नागरिकता प्रमाण',
    ration: 'आधार कार्ड या राशन कार्ड',
    mobile: 'मोबाइल नंबर',
    familyId: 'राज्य द्वारा जारी परिवार आईडी (यदि लागू)',
    ageProof: 'आयु प्रमाण (आधार/वोटर आईडी/जन्म प्रमाणपत्र)',
    bpl: 'BPL/राशन कार्ड',
    bankPost: 'बैंक या डाकघर खाता विवरण',
    residence: 'निवास/जाति प्रमाण (यदि लागू)',
    landDoc: 'भूमि दस्तावेज़ या निर्माण के लिए आपत्ति-रहित प्रमाण',
    savings: 'बचत बैंक खाता विवरण',
    nominee: 'नॉमिनी विवरण',
    water: 'प्रस्तावित गतिविधि के लिए भूमि/जल निकाय दस्तावेज़',
    project: 'परियोजना प्रस्ताव/अनुमान',
    motherAadhaar: 'माता का आधार कार्ड',
    mcp: 'MCP कार्ड/गर्भ पंजीकरण',
    motherBank: 'माता के नाम पर बैंक खाता',
    birthCert: 'बच्चे का जन्म प्रमाणपत्र (बाद की किस्त के लिए)',
    edu: 'शैक्षिक प्रमाणपत्र',
    income: 'आय प्रमाणपत्र',
    caste: 'जाति प्रमाणपत्र (यदि लागू)',
    bankAadhaar: 'बैंक खाता विवरण और आधार',
    bonafide: 'संस्थान सत्यापन/बोनाफाइड',
    photo: 'पासपोर्ट-साइज़ फोटो',
    girlBirth: 'बालिका का जन्म प्रमाणपत्र',
    guardianId: 'अभिभावक का आधार/आईडी प्रमाण',
    address: 'पता प्रमाण',
    photos: 'फोटो',
    photoId: 'आधार कार्ड या कोई फोटो आईडी',
  },
  ml: {
    aadhaar: 'ആധാർ കാർഡ്',
    land: 'ഭൂമി ഉടമസ്ഥാവകാശ രേഖ (പട്ടാ)',
    bank: 'ബാങ്ക് അക്കൗണ്ട് വിശദാംശം',
    citizen: 'പൗരത്വ തെളിവ്',
    ration: 'ആധാർ കാർഡ് അല്ലെങ്കിൽ റേഷൻ കാർഡ്',
    mobile: 'മൊബൈൽ നമ്പർ',
    familyId: 'സംസ്ഥാനം നൽകിയ കുടുംബ ഐഡി (ഉണ്ടെങ്കിൽ)',
    ageProof: 'പ്രായ തെളിവ് (ആധാർ/വോട്ടർ ഐഡി/ജനന സർട്ടിഫിക്കറ്റ്)',
    bpl: 'BPL/റേഷൻ കാർഡ്',
    bankPost: 'ബാങ്ക് അല്ലെങ്കിൽ പോസ്റ്റ് ഓഫീസ് അക്കൗണ്ട്',
    residence: 'താമസ/ജാതി തെളിവ് (ആവശ്യമെങ്കിൽ)',
    landDoc: 'ഭൂമി രേഖ അല്ലെങ്കിൽ നിർമ്മാണത്തിന് എതിർപ്പില്ലാത്ത തെളിവ്',
    savings: 'സേവിംഗ്സ് ബാങ്ക് അക്കൗണ്ട് വിശദാംശം',
    nominee: 'നോമിനി വിശദാംശം',
    water: 'നിർദ്ദേശിത പ്രവർത്തനത്തിനുള്ള ഭൂമി/ജലാശയ രേഖ',
    project: 'പദ്ധതി റിപ്പോർട്ട്/കണക്ക്',
    motherAadhaar: 'അമ്മയുടെ ആധാർ കാർഡ്',
    mcp: 'MCP കാർഡ്/ഗർഭ രജിസ്ട്രേഷൻ',
    motherBank: 'അമ്മയുടെ പേരിൽ ബാങ്ക് അക്കൗണ്ട്',
    birthCert: 'കുഞ്ഞിന്റെ ജനന സർട്ടിഫിക്കറ്റ് (അടുത്ത തവണയ്ക്ക്)',
    edu: 'വിദ്യാഭ്യാസ സർട്ടിഫിക്കറ്റുകൾ',
    income: 'വരുമാന സർട്ടിഫിക്കറ്റ്',
    caste: 'ജാതി സർട്ടിഫിക്കറ്റ് (ആവശ്യമെങ്കിൽ)',
    bankAadhaar: 'ബാങ്ക് അക്കൗണ്ട് വിശദാംശവും ആധാറും',
    bonafide: 'സ്ഥാപന ഉറപ്പാക്കൽ/ബോണഫൈഡ്',
    photo: 'പാസ്പോർട്ട്-സൈസ് ഫോട്ടോ',
    girlBirth: 'പെൺകുട്ടിയുടെ ജനന സർട്ടിഫിക്കറ്റ്',
    guardianId: 'രക്ഷിതാവിന്റെ ആധാർ/ഐഡി തെളിവ്',
    address: 'വിലാസ തെളിവ്',
    photos: 'ഫോട്ടോകൾ',
    photoId: 'ആധാർ കാർഡ് അല്ലെങ്കിൽ ഏതെങ്കിലും ഫോട്ടോ ഐഡി',
  },
  te: {
    aadhaar: 'ఆధార్ కార్డు',
    land: 'భూమి యాజమాన్య పత్రాలు (పట్టా)',
    bank: 'బ్యాంకు ఖాతా వివరాలు',
    citizen: 'పౌరసత్వ రుజువు',
    ration: 'ఆధార్ కార్డు లేదా రేషన్ కార్డు',
    mobile: 'మొబైల్ నంబర్',
    familyId: 'రాష్ట్రం ఇచ్చిన కుటుంబ ఐడి (ఉంటే)',
    ageProof: 'వయసు రుజువు (ఆధార్/వోటర్ ఐడి/జనన ధృవీకరణ పత్రం)',
    bpl: 'BPL/రేషన్ కార్డు',
    bankPost: 'బ్యాంకు లేదా పోస్టాఫీసు ఖాతా',
    residence: 'నివాస/కుల రుజువు (అవసరమైతే)',
    landDoc: 'భూమి పత్రాలు లేదా నిర్మాణానికి అభ్యంతరం లేదనే రుజువు',
    savings: 'సేవింగ్స్ బ్యాంకు ఖాతా వివరాలు',
    nominee: 'నామినీ వివరాలు',
    water: 'ప్రతిపాదిత కార్యకలాపానికి భూమి/జలరాశి పత్రాలు',
    project: 'ప్రాజెక్ట్ నివేదిక/అంచనా',
    motherAadhaar: 'తల్లి ఆధార్ కార్డు',
    mcp: 'MCP కార్డు/గర్భ నమోదు',
    motherBank: 'తల్లి పేరు మీద బ్యాంకు ఖాతా',
    birthCert: 'బిడ్డ జనన ధృవీకరణ పత్రం (తర్వాత వాయిదాకు)',
    edu: 'విద్యా ధృవీకరణ పత్రాలు',
    income: 'ఆదాయ ధృవీకరణ పత్రం',
    caste: 'కుల ధృవీకరణ పత్రం (అవసరమైతే)',
    bankAadhaar: 'బ్యాంకు ఖాతా వివరాలు మరియు ఆధార్',
    bonafide: 'సంస్థ నిర్ధారణ/బోనఫైడ్',
    photo: 'పాస్‌పోర్ట్-సైజ్ ఫోటో',
    girlBirth: 'బాలిక జనన ధృవీకరణ పత్రం',
    guardianId: 'సంరక్షకుడి ఆధార్/ఐడి రుజువు',
    address: 'చిరునామా రుజువు',
    photos: 'ఫోటోలు',
    photoId: 'ఆధార్ కార్డు లేదా ఏదైనా ఫోటో ఐడి',
  },
};

// Document key sequences per scheme (language-agnostic indices into DOCS).
const SCHEME_DOC_KEYS: Record<string, string[]> = {
  pmkisan: ['aadhaar', 'land', 'bank', 'citizen'],
  pmjay: ['ration', 'mobile', 'familyId'],
  nsap: ['ageProof', 'bpl', 'bankPost'],
  'pmay-g': ['aadhaar', 'bank', 'residence', 'landDoc'],
  pmjjby: ['savings', 'aadhaar', 'nominee'],
  pmsy: ['aadhaar', 'bank', 'water', 'project'],
  pmmvy: ['motherAadhaar', 'mcp', 'motherBank', 'birthCert'],
  nsp: ['edu', 'income', 'caste', 'bankAadhaar', 'bonafide'],
  pmkvy: ['aadhaar', 'edu', 'bank', 'photo'],
  sukanya: ['girlBirth', 'guardianId', 'address', 'photos'],
  'tn-muthulakshmi': ['ration', 'bpl', 'mcp', 'motherBank'],
  'tn-free-bus': ['photoId'],
};

// Per-scheme, per-language core text (name, description, benefits, offlineApply).
// documents/eligibility/steps are assembled from shared vocabulary.
interface CoreText {
  schemeName: string;
  description: string;
  benefits: string;
  offlineApply: string;
}

const CORE: Record<string, Partial<Record<Lang, CoreText>>> = {
  pmkisan: {
    ta: {
      schemeName: 'பிரதமந்திரி கிசான் சம்மான் நிதி (PM-KISAN)',
      description: 'சிறு மற்றும் குறுகிய விவசாய் குடும்பங்களுக்கு நேரடி பண உதவி வழங்கும் திட்டம்.',
      benefits: 'ஒரு குடும்பத்திற்கு ஆண்டுக்கு ரூ. 6,000 வரை மூன்று தவணைகளில் நேரடியாக வங்கிக் கணக்கில் வரவு வைக்கப்படுகிறது.',
      offlineApply: 'உங்கள் ஊராட்சி ஒன்றிய அலுவலகம், வருவாய் அலுவலர் (VAO) அல்லது அருகிலுள்ள காமன் சர்வீஸ் சென்டர் (CSC) / மின்சேவை மையத்தில் விண்ணப்பிக்கலாம்.',
    },
    hi: {
      schemeName: 'प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)',
      description: 'छोटे और सीमांत किसान परिवारों को सीधे नकद हस्तांतरण देने वाली योजना।',
      benefits: 'प्रति परिवार प्रति वर्ष रु. 6,000 तक तीन किस्तों में सीधे बैंक खाते में जमा।',
      offlineApply: 'अपने ब्लॉक कार्यालय, राजस्व अधिकारी (Patwari) या नज़दीकी कॉमन सर्विस सेंटर (CSC) पर जाएँ।',
    },
    ml: {
      schemeName: 'പ്രധാനമന്ത്രി കിസാൻ സമ്മാൻ നിധി (PM-KISAN)',
      description: 'ചെറുകിട കർഷക കുടുംബങ്ങൾക്ക് നേരിട്ട് പണ സഹായം നൽകുന്ന പദ്ധതി.',
      benefits: 'ഒരു കുടുംബത്തിന് പ്രതിവർഷം രൂ. 6,000 വരെ മൂന്ന് തവണകളായി ബാങ്ക് അക്കൗണ്ടിൽ എത്തുന്നു.',
      offlineApply: 'നിങ്ങളുടെ ബ്ലോക്ക് ഓഫീസ്, റവന്യൂ ഉദ്യോഗസ്ഥൻ അല്ലെങ്കിൽ അടുത്തുള്ള കോമൺ സർവീസ് സെന്ററിൽ (CSC) അപേക്ഷിക്കാം.',
    },
    te: {
      schemeName: 'ప్రధానమంత్రి కిసాన్ సమ్మాన్ నిధి (PM-KISAN)',
      description: 'చిన్న మరియు సన్నని రైతు కుటుంబాలకు నేరుగా నగదు సాయం అందించే పథకం.',
      benefits: 'ఒక్కో కుటుంబానికి సంవత్సరానికి రూ. 6,000 వరకు మూడు వాయిదాల్లో బ్యాంకు ఖాతాకు జమ.',
      offlineApply: 'మీ బ్లాక్ కార్యాలయం, రెవెన్యూ అధికారి (MRO) లేదా దగ్గరలోని కామన్ సర్వీస్ సెంటర్ (CSC) వద్ద దరఖాస్తు చేయండి.',
    },
  },
  pmjay: {
    ta: {
      schemeName: 'ஆயுஷ்மான் பாரத் பிரதமந்திரி ஜன் ஆரோக்ய யோஜனை (PM-JAY)',
      description: 'தகுதியான ஏழை குடும்பங்களுக்கு ஆண்டுக்கு ரூ. 5 லட்சம் வரை கேஷ்லெஸ் மருத்துவ சிகிச்சை.',
      benefits: 'அங்கீகரிக்கப்பட்ட மருத்துவமனைகளில் குடும்பம் ஒன்றுக்கு ஆண்டுக்கு ரூ. 5,00,000 வரை கேஷ்லெஸ் சிகிச்சை.',
      offlineApply: 'அருகிலுள்ள அரசு மருத்துவமனையின் ஆயுஷ்மான் டெஸ்க் அல்லது காமன் சர்வீஸ் சென்டரில் (CSC) விண்ணப்பிக்கலாம்.',
    },
    hi: {
      schemeName: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY)',
      description: 'पात्र गरीब परिवारों को प्रति वर्ष रु. 5 लाख तक कैशलेस अस्पताल कवर।',
      benefits: 'अनुमत अस्पतालों में प्रति परिवार प्रति वर्ष रु. 5,00,000 तक कैशलेस अस्पताल भर्ती।',
      offlineApply: 'नज़दीकी सरकारी अस्पताल के आयुष्मान डेस्क या कॉमन सर्विस सेंटर (CSC) पर जाएँ।',
    },
    ml: {
      schemeName: 'ആയുഷ്മാൻ ഭാരത് പ്രധാനമന്ത്രി ജൻ ആരോഗ്യ യോജന (PM-JAY)',
      description: 'അർഹിക്കുന്ന ദരിദ്ര കുടുംബങ്ങൾക്ക് പ്രതിവർഷം രൂ. 5 ലക്ഷം വരെ ക്യാഷ്ലെസ് ചികിത്സ.',
      benefits: 'അംഗീകൃത ആശുപത്രികളിൽ ഒരു കുടുംബത്തിന് പ്രതിവർഷം രൂ. 5,00,000 വരെ ക്യാഷ്ലെസ് ചികിത്സ.',
      offlineApply: 'അടുത്തുള്ള സർക്കാർ ആശുപത്രിയിലെ ആയുഷ്മാൻ ഡെസ്ക് അല്ലെങ്കിൽ കോമൺ സർവീസ് സെന്ററിൽ (CSC) അപേക്ഷിക്കാം.',
    },
    te: {
      schemeName: 'ఆయుష్మాన్ భారత్ ప్రధానమంత్రి జన్ ఆరోగ్య యోజన (PM-JAY)',
      description: 'అర్హత కలిగిన పేద కుటుంబాలకు సంవత్సరానికి రూ. 5 లక్షల వరకు క్యాష్‌లెస్ ఆసుపత్రి కవర్.',
      benefits: 'అనుమతించబడిన ఆసుపత్రుల్లో ఒక్కో కుటుంబానికి సంవత్సరానికి రూ. 5,00,000 వరకు క్యాష్‌లెస్ చికిత్స.',
      offlineApply: 'దగ్గరలోని ప్రభుత్వ ఆసుపత్రిలోని ఆయుష్మాన్ డెస్క్ లేదా కామన్ సర్వీస్ సెంటర్ (CSC) వద్ద దరఖాస్తు చేయండి.',
    },
  },
  nsap: {
    ta: {
      schemeName: 'தேசிய சமூக உதவி திட்டம் (NSAP) — முதியோர் ஓய்வூதியம்',
      description: 'வறுமைக் கோட்டிற்குக் கீழ் உள்ள 60 வயது மற்றும் அதற்கு மேற்பட்ட முதியோருக்கான சமூக ஓய்வூதியம்.',
      benefits: 'IGNOAPS மூலம் மாதாந்திர முதியோர் ஓய்வூதியம்; மத்திய மற்றும் மாநில பங்கு நேரடியாக வழங்கப்படுகிறது.',
      offlineApply: 'உங்கள் ஊராட்சி / பஞ்சாயத்து அலுவலகம் அல்லது நகராட்சி அலுவலகத்தில் விண்ணப்பிக்கவும்.',
    },
    hi: {
      schemeName: 'राष्ट्रीय सामाजिक सहायता कार्यक्रम (NSAP) — वृद्धावस्था पेंशन',
      description: 'गरीबी रेखा से नीचे के 60 वर्ष+ वरिष्ठ नागरिकों के लिए सामाजिक पेंशन।',
      benefits: 'IGNOAPS के तहत मासिक वृद्धावस्था पेंशन; केंद्रीय व ह राज्य हिस्सा सीधे जमा।',
      offlineApply: 'अपने ग्राम पंचायत / नगर पालिका कार्यालय में आवेदन करें।',
    },
    ml: {
      schemeName: 'ദേശീയ സാമൂഹിക സഹായ പദ്ധതി (NSAP) — വാർദ്ധക്യ പെൻഷൻ',
      description: 'ദാരിദ്ര്യരേഖയ്ക്ക് താഴെയുള്ള 60+ പ്രായമുള്ള മുതിർന്നവർക്കുള്ള സാമൂഹിക പെൻഷൻ.',
      benefits: 'IGNOAPS വഴി മാസാന്തിര വാർദ്ധക്യ പെൻഷൻ; കേന്ദ്ര-സംസ്ഥാന വിഹിതം നേരിട്ട്.',
      offlineApply: 'നിങ്ങളുടെ ഗ്രാമ പഞ്ചായത്ത് / മുനിസിപ്പാലിറ്റി ഓഫീസിൽ അപേക്ഷിക്കുക.',
    },
    te: {
      schemeName: 'జాతీయ సాంఘిక సహాయ కార్యక్రమం (NSAP) — వృద్ధాప్య పింఛన్',
      description: 'దారిద్ర్య రేఖకు దిగువన 60+ వయస్సు గల వృద్ధులకు సాంఘిక పింఛన్.',
      benefits: 'IGNOAPS ద్వారా నెలవారీ వృద్ధాప్య పింఛన్; కేంద్ర-రాష్ట్ర వాటా నేరుగా.',
      offlineApply: 'మీ గ్రామ పంచాయతీ / మునిసిపాలిటీ కార్యాలయంలో దరఖాస్తు చేయండి.',
    },
  },
  'pmay-g': {
    ta: {
      schemeName: 'பிரதமந்திரி ஆவாஸ் யோஜனை — கிராமப்புறம் (PMAY-G)',
      description: 'கிராமப்புறங்களில் வீடற்ற மற்றும் குடிசை வீடுகளில் வாழும் குடும்பங்களுக்கு வீட்டு உதவி.',
      benefits: 'அடிப்படை வசதிகளுடன் பக்கா வீடு கட்ட நிதி உதவி; மாநிலம்/பகுதி அடிப்படையில் தொகை மாறுபடும்.',
      offlineApply: 'உங்கள் ஊராட்சி ஒன்றிய அலுவலகம் (BDO) அல்லது காமன் சர்வீஸ் சென்டரில் (CSC) விண்ணப்பிக்கலாம்.',
    },
    hi: {
      schemeName: 'प्रधानमंत्री आवास योजना — ग्रामीण (PMAY-G)',
      description: 'ग्रामीण क्षेत्रों में बेघर और कच्चे घर में रहने वाले परिवारों के लिए आवास सहायता।',
      benefits: 'पक्का घर निर्माण के लिए वित्तीय सहायता; राज्य/क्षेत्र अनुसार राशि भिन्न।',
      offlineApply: 'अपने ब्लॉक विकास कार्यालय (BDO) या कॉमन सर्विस सेंटर (CSC) पर जाएँ।',
    },
    ml: {
      schemeName: 'പ്രധാനമന്ത്രി ആവാസ് യോജന — ഗ്രാമീണ്‍ (PMAY-G)',
      description: 'ഗ്രാമപ്രദേശങ്ങളിൽ വീടില്ലാത്തവർക്കും കുടിലുകളിൽ താമസിക്കുന്നവർക്കും വീട് സഹായം.',
      benefits: 'അടിസ്ഥാന സൗകര്യങ്ങളോടെ പക്കാ വീട് നിർമ്മാണത്തിന് ധനസഹായം; സംസ്ഥാനം അനുസരിച്ച് മാറും.',
      offlineApply: 'നിങ്ങളുടെ ബ്ലോക്ക് ഡെവലപ്മെന്റ് ഓഫീസ് (BDO) അല്ലെങ്കിൽ കോമൺ സർവീസ് സെന്ററിൽ (CSC) അപേക്ഷിക്കാം.',
    },
    te: {
      schemeName: 'ప్రధానమంత్రి ఆవాస్ యోజన — గ్రామీణ (PMAY-G)',
      description: 'గ్రామీణ ప్రాంతాల్లో ఇల్లు లేని మరియు గుడిసెల్లో నివసించే కుటుంబాలకు గృహ సాయం.',
      benefits: 'ప్రాథమిక సౌకర్యాలతో పక్కా ఇల్లు నిర్మాణానికి ఆర్థిక సాయం; రాష్ట్రం బట్టి మారుతుంది.',
      offlineApply: 'మీ బ్లాక్ డెవలప్‌మెంట్ ఆఫీస్ (MDO) లేదా కామన్ సర్వీస్ సెంటర్ (CSC) వద్ద దరఖాస్తు చేయండి.',
    },
  },
  pmjjby: {
    ta: {
      schemeName: 'பிரதமந்திரி ஜீவன் ஜோதி பீமா யோஜனை (PMJJBY)',
      description: '18 முதல் 50 வயது வரையிலான சேமிப்பு வங்கிக் கணக்கு வைத்திருப்பவர்களுக்கான குறைந்த கட்டண ஆயுள் காப்பீடு.',
      benefits: 'ஆண்டு கட்டணம் ரூ. 436 (தானாகப் பிடிக்கப்படும்); மரணத்தின்போது ரூ. 2,00,000 ஆயுள் காப்பீடு.',
      offlineApply: 'உங்கள் வங்கி கிளையில் அல்லது காமன் சர்வீஸ் சென்டரில் (CSC) விண்ணப்பிக்கலாம்.',
    },
    hi: {
      schemeName: 'प्रधानमंत्री जीवन ज्योति बीमा योजना (PMJJBY)',
      description: '18 से 50 वर्ष आयु वाले बचत बैंक खाता धारकों के लिए कम लागत जीवन बीमा।',
      benefits: 'वार्षिक प्रीमियम रु. 436 (स्वतः कटा); मृत्यु पर रु. 2,00,000 जीवन बीमा कवर।',
      offlineApply: 'अपनी बैंक शाखा या कॉमन सर्विस सेंटर (CSC) पर जाएँ।',
    },
    ml: {
      schemeName: 'പ്രധാനമന്ത്രി ജീവൻ ജ്യോതി ബീമ യോജന (PMJJBY)',
      description: '18 മുതൽ 50 വയസ്സുവരെയുള്ള സേവിംഗ്സ് ബാങ്ക് അക്കൗണ്ട് ഉടമകൾക്ക് കുറഞ്ഞ നിരക്കിൽ ജീവൻ ഇൻഷുറൻസ്.',
      benefits: 'വാർഷിക പ്രീമിയം രൂ. 436 (സ്വയം ഡെബിറ്റ്); മരണത്തിൽ രൂ. 2,00,000 ജീവൻ ഇൻഷുറൻസ്.',
      offlineApply: 'നിങ്ങളുടെ ബാങ്ക് ബ്രാഞ്ചിൽ അല്ലെങ്കിൽ കോമൺ സർവീസ് സെന്ററിൽ (CSC) അപേക്ഷിക്കാം.',
    },
    te: {
      schemeName: 'ప్రధానమంత్రి జీవన్ జ్యోతి బీమా యోజన (PMJJBY)',
      description: '18 నుండి 50 సంవత్సరాల వయస్సు గల సేవింగ్స్ బ్యాంకు ఖాతాదారులకు తక్కువ ధర జీవిత బీమా.',
      benefits: 'వార్షిక ప్రీమియం రూ. 436 (స్వయంచాలక డెబిట్); మరణంపై రూ. 2,00,000 జీవిత బీమా.',
      offlineApply: 'మీ బ్యాంకు శాఖ లేదా కామన్ సర్వీస్ సెంటర్ (CSC) వద్ద దరఖాస్తు చేయండి.',
    },
  },
  pmsy: {
    ta: {
      schemeName: 'பிரதமந்திரி மத்ஸ்ய சம்பதா யோஜனை (PMMSY)',
      description: 'மீன் உற்பத்தியை அதிகரித்து மீனவர்களுக்கு வேலைவாய்ப்பு உருவாக்கும் திட்டம்.',
      benefits: 'மீன் குளம், உள்ளீடு, வாகனம், உள்கட்டமைப்புக்கு மானிய உதவி; பகுதிக்கேற்ப மாறுபடும்.',
      offlineApply: 'மாவட்ட மீன்வளத் துறை அலுவலகம் அல்லது காமன் சர்வீஸ் சென்டரில் (CSC) விண்ணப்பிக்கலாம்.',
    },
    hi: {
      schemeName: 'प्रधानमंत्री मत्स्य संपदा योजना (PMMSY)',
      description: 'मछली उत्पादन बढ़ाने और मछुआरों के लिए रोजगार पैदा करने वाली योजना।',
      benefits: 'मछली तालाब, इनपुट, वाहन, बुनियादी ढांचे के लिए सब्सिडी; घटक अनुसार राशि भिन्न।',
      offlineApply: 'ज़िला मत्स्य विभाग कार्यालय या कॉमन सर्विस सेंटर (CSC) पर जाएँ।',
    },
    ml: {
      schemeName: 'പ്രധാനമന്ത്രി മത്സ്യ സമ്പദാ യോജന (PMMSY)',
      description: 'മത്സ്യ ഉൽപാദനം വർദ്ധിപ്പിച്ച് മൽസ്യതൊഴലുകാർക്ക് തൊഴിൽ സൃഷ്ടിക്കുന്ന പദ്ധതി.',
      benefits: 'മത്സ്യക്കുളം, ഇൻപുട്ട്, വാഹനം, അടിസ്ഥാന സൗകര്യങ്ങൾക്ക് സബ്സിഡി; ഘടകം അനുസരിച്ച് മാറും.',
      offlineApply: 'ജില്ലാ മത്സ്യവക വകുപ്പ് ഓഫീസ് അല്ലെങ്കിൽ കോമൺ സർവീസ് സെന്ററിൽ (CSC) അപേക്ഷിക്കാം.',
    },
    te: {
      schemeName: 'ప్రధానమంత్రి మత్స్య సంపద యోజన (PMMSY)',
      description: 'చేపల ఉత్పత్తి పెంచి మత్స్యకారులకు ఉపాధి కల్పించే పథకం.',
      benefits: 'చేప చెరువు, ఇన్‌పుట్, వాహనం, మౌలిక సదుపాయానికి సబ్సిడీ; భాగం బట్టి మారుతుంది.',
      offlineApply: 'జిల్లా మత్స్య శాఖ కార్యాలయం లేదా కామన్ సర్వీస్ సెంటర్ (CSC) వద్ద దరఖాస్తు చేయండి.',
    },
  },
  pmmvy: {
    ta: {
      schemeName: 'பிரதமந்திரி மாது வந்தனா யோஜனை (PMMVY)',
      description: 'முதல் குழந்தையை எதிர்பார்க்கும் மற்றும் பாலூட்டும் தாய்மார்களுக்கு பண ஊக்கம்.',
      benefits: 'தாயின் ஆரோக்கியத்திற்காக தவணைகளில் ரூ. 5,000 நேரடியாக வங்கிக் கணக்கில்.',
      offlineApply: 'அருகிலுள்ள அங்கன்வாடி, முதன்மை சுகாதார மையம் (PHC) அல்லது மகளிர் & குழந்தைகள் நலத்துறை அலுவலகத்தில்.',
    },
    hi: {
      schemeName: 'प्रधानमंत्री मातृ वंदना योजना (PMMVY)',
      description: 'पहले जीवित बच्चे के लिए गर्भवती और धात्री माताओं को नकद प्रोत्साहन।',
      benefits: 'माता के स्वास्थ्य हेतु रु. 5,000 किस्तों में सीधे बैंक खाते में।',
      offlineApply: 'नज़दीकी आँगनबाड़ी, प्राथमिक स्वास्थ्य केंद्र (PHC) या महिला एवं बाल विकास कार्यालय में।',
    },
    ml: {
      schemeName: 'പ്രധാനമന്ത്രി മാതൃ വന്ദന യോജന (PMMVY)',
      description: 'ആദ്യ കുഞ്ഞിനായി ഗർഭിണികളെയും മുലയൂട്ടുന്ന അമ്മമാരെയും പണ പ്രോത്സാഹനം.',
      benefits: 'അമ്മയുടെ ആരോഗ്യത്തിനായി രൂ. 5,000 തവണകളായി നേരിട്ട് ബാങ്ക് അക്കൗണ്ടിൽ.',
      offlineApply: 'അടുത്തുള്ള അംഗൻവാടി, പ്രാഥമിക ആരോഗ്യ കേന്ദ്രം (PHC) അല്ലെങ്കിൽ വനിതാ ശിശു ക്ഷേമ ഓഫീസിൽ.',
    },
    te: {
      schemeName: 'ప్రధానమంత్రి మాతృ వందన యోజన (PMMVY)',
      description: 'మొదటి సంతానం కోసం గర్భిణులకు మరియు పాలిచ్చే తల్లులకు నగదు ప్రోత్సాహం.',
      benefits: 'తల్లి ఆరోగ్యం కోసం రూ. 5,000 వాయిదాల్లో నేరుగా బ్యాంకు ఖాతాకు.',
      offlineApply: 'దగ్గరలోని అంగన్‌వాడి, ప్రాథమిక ఆరోగ్య కేంద్రం (PHC) లేదా మహిళా శిశు సంక్షేమ కార్యాలయంలో.',
    },
  },
  nsp: {
    ta: {
      schemeName: 'தேசிய உதவித்தொகை இணையதளம் (NSP) — பட்டமேற்படிப்பு உதவித்தொகை',
      description: 'SC/ST/OBC/சிறுபான்மை/EBC மாணவர்களுக்கு பட்டமேற்படிப்பு மட்டத்தில் உதவித்தொகை.',
      benefits: 'திட்டப்படி கட்டணம், பராமரிப்பு மற்றும் பிற செலவுகளை உள்ளடக்கிய உதவித்தொகை.',
      offlineApply: 'உங்கள் கல்வி நிறுவனத்தின் உதவித்தொகை பிரிவு அல்லது காமன் சர்வீஸ் சென்டரில் (CSC) விண்ணப்பிக்கலாம்.',
    },
    hi: {
      schemeName: 'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) — पोस्ट-मैट्रिक छात्रवृत्ति',
      description: 'SC/ST/OBC/अल्पसंख्यक/EBC छात्रों के लिए पोस्ट-मैट्रिक छात्रवृत्ति।',
      benefits: 'योजना अनुसार शुल्क, भत्ता और अन्य खर्चों को कवर करती छात्रवृत्ति।',
      offlineApply: 'अपनी शैक्षणिक संस्थान के छात्रवृत्ति अनुभाग या कॉमन सर्विस सेंटर (CSC) पर जाएँ।',
    },
    ml: {
      schemeName: 'ദേശീയ സ്കോളർഷിപ്പ് പോർട്ടൽ (NSP) — പോസ്റ്റ്-മാട്രിക് സ്കോളർഷിപ്പ്',
      description: 'SC/ST/OBC/ന്യൂനപക്ഷ/EBC വിദ്യാർത്ഥികൾക്ക് പോസ്റ്റ്-മാട്രിക് സ്കോളർഷിപ്പ്.',
      benefits: 'പദ്ധതി അനുസരിച്ച് ഫീസ്, നിലനിൽപ്പ്, മറ്റ് ചെലവുകൾ ഉൾപ്പെടുന്ന സ്കോളർഷിപ്പ്.',
      offlineApply: 'നിങ്ങളുടെ വിദ്യാഭ്യാസ സ്ഥാപനത്തിലെ സ്കോളർഷിപ്പ് വിഭാഗം അല്ലെങ്കിൽ കോമൺ സർവീസ് സെന്ററിൽ (CSC).',
    },
    te: {
      schemeName: 'జాతీయ స్కాలర్‌షిప్ పోర్టల్ (NSP) — పోస్ట్-మెట్రిక్ స్కాలర్‌షిప్',
      description: 'SC/ST/OBC/మైనారిటీ/EBC విద్యార్థుల కోసం పోస్ట్-మెట్రిక్ స్కాలర్‌షిప్.',
      benefits: 'పథకం ప్రకారం ఫీజు, నిత్యభత్తం మరియు ఇతర ఖర్చులను కవర్ చేసే స్కాలర్‌షిప్.',
      offlineApply: 'మీ విద్యా సంస్థ స్కాలర్‌షిప్ విభాగం లేదా కామన్ సర్వీస్ సెంటర్ (CSC) వద్ద.',
    },
  },
  pmkvy: {
    ta: {
      schemeName: 'பிரதமந்திரி கௌசல் விகாஸ் யோஜனை (PMKVY)',
      description: 'இளைஞர்களுக்கு குறுகிய கால திறன் பயிற்சி அளித்து சான்றிதழ் வழங்கும் திட்டம்.',
      benefits: 'இலவச குறுகிய கால திறன் பயிற்சி மற்றும் சான்றிதழ்; தேர்வில் தேர்ச்சி பெற்றால் பண ஊக்கம்.',
      offlineApply: 'அருகிலுள்ள PMKVY பயிற்சி மையம் அல்லது காமன் சர்வீஸ் சென்டரில் (CSC) விண்ணப்பிக்கலாம்.',
    },
    hi: {
      schemeName: 'प्रधानमंत्री कौशल विकास योजना (PMKVY)',
      description: 'युवाओं को अल्पकालिक कौशल प्रशिक्षण और प्रमाणन देने वाली योजना।',
      benefits: 'मुफ़्त अल्पकालिक कौशल प्रशिक्षण और प्रमाणपत्र; उत्तीर्ण होने पर नकद पुरस्कार।',
      offlineApply: 'नज़दीकी PMKVY प्रशिक्षण केंद्र या कॉमन सर्विस सेंटर (CSC) पर जाएँ।',
    },
    ml: {
      schemeName: 'പ്രധാനമന്ത്രി കൗശല വികാസ് യോജന (PMKVY)',
      description: 'യുവാക്കൾക്ക് ഹ്രസ്വകാല കൗശല പരിശീലനവും സർട്ടിഫിക്കറ്റും നൽകുന്ന പദ്ധതി.',
      benefits: 'സൗജന്യ ഹ്രസ്വകാല കൗശല പരിശീലനവും സർട്ടിഫിക്കറ്റും; വിജയിച്ചാൽ പണ പ്രോത്സാഹനം.',
      offlineApply: 'അടുത്തുള്ള PMKVY പരിശീലന കേന്ദ്രം അല്ലെങ്കിൽ കോമൺ സർവീസ് സെന്ററിൽ (CSC).',
    },
    te: {
      schemeName: 'ప్రధానమంత్రి కౌశల్ వికాస్ యోజన (PMKVY)',
      description: 'యువతకు స్వల్పకాలిక నైపుణ్య శిక్షణ మరియు ధృవీకరణ పత్రం అందించే పథకం.',
      benefits: 'ఉచిత స్వల్పకాలిక నైపుణ్య శిక్షణ మరియు ధృవీకరణ పత్రం; ఉత్తీర్ణతైతే నగదు బహుమతి.',
      offlineApply: 'దగ్గరలోని PMKVY శిక్షణ కేంద్రం లేదా కామన్ సర్వీస్ సెంటర్ (CSC) వద్ద.',
    },
  },
  sukanya: {
    ta: {
      schemeName: 'சுகன்யா சம்ரித்தி யோஜனை',
      description: 'பெண் குழந்தைக்கான சிறு சேமிப்பு திட்டம்; கல்வி மற்றும் திருமணத்திற்கான நீண்டகால சேமிப்பு.',
      benefits: 'கவர்ச்சிகரமான வட்டி விகிதம்; ஆண்டுக்கு ரூ. 1.5 லட்சம் வரை வருமான விலக்கு (80C).',
      offlineApply: 'அஞ்சலகம் அல்லது அங்கீகரிக்கப்பட்ட வங்கியில் கணக்கைத் தொடங்கலாம்.',
    },
    hi: {
      schemeName: 'सुकन्या समृद्धि योजना',
      description: 'बालिका के लिए लघु बचत योजना; शिक्षा और विवाह हेतु दीर्घकालिक बचत।',
      benefits: 'आकर्षक ब्याज दर; वार्षिक रु. 1.5 लाख तक कर-कटौती (80C)।',
      offlineApply: 'डाकघर या अधिकृत बैंक में खाता खोलें।',
    },
    ml: {
      schemeName: 'സുകന്യ സമൃദ്ധി യോജന',
      description: 'പെൺകുട്ടിക്കായുള്ള ചെറു സേവിംഗ്സ് പദ്ധതി; വിദ്യാഭ്യാസത്തിനും വിവാഹത്തിനും.',
      benefits: 'ആകർഷക പലിശ നിരക്ക്; പ്രതിവർഷം രൂ. 1.5 ലക്ഷം വരെ നികുതി ഇളവ് (80C).',
      offlineApply: 'പോസ്റ്റ് ഓഫീസ് അല്ലെങ്കിൽ അംഗീകൃത ബാങ്കിൽ അക്കൗണ്ട് തുറക്കാം.',
    },
    te: {
      schemeName: 'సుకన్య సమృద్ధి యోజన',
      description: 'బాలిక కోసం చిన్న పొదుపు పథకం; విద్య మరియు వివాహం కోసం దీర్ఘకాలిక పొదుపు.',
      benefits: 'ఆకర్షణీయమైన వడ్డీ రేటు; సంవత్సరానికి రూ. 1.5 లక్షల వరకు పన్ను మినహాయింపు (80C).',
      offlineApply: 'పోస్టాఫీసు లేదా అధీకృత బ్యాంకులో ఖాతా తెరవండి.',
    },
  },
  'tn-muthulakshmi': {
    ta: {
      schemeName: 'தமிழ்நாடு முவாலூர் ராமாமிர்தம் அம்மாள் கர்ப்பகால உதவித் திட்டம்',
      description: 'ஏழை கர்ப்பிணிப் பெண்களுக்கு பண உதவி மற்றும் ஊட்டச்சத்து ஆதரவு.',
      benefits: 'ரூ. 12,000 (தவணைகளில்) கர்ப்பகால உதவி மற்றும் ஊட்டச்சத்து கிட்.',
      offlineApply: 'அருகிலுள்ள முதன்மை சுகாதார மையம் (PHC), ஊராட்சி / அங்கன்வாடி மூலம் விண்ணப்பிக்கவும்.',
    },
    hi: { schemeName: 'Tamil Nadu Muvalur Maternity Assistance', description: 'Tamil Nadu state maternity aid for poor women.', benefits: 'Rs. 12,000 maternity aid in instalments.', offlineApply: 'Apply at nearest PHC / Anganwadi in Tamil Nadu.' },
    ml: { schemeName: 'Tamil Nadu Muvalur Maternity Assistance', description: 'Tamil Nadu state maternity aid for poor women.', benefits: 'Rs. 12,000 maternity aid in instalments.', offlineApply: 'Apply at nearest PHC / Anganwadi in Tamil Nadu.' },
    te: { schemeName: 'Tamil Nadu Muvalur Maternity Assistance', description: 'Tamil Nadu state maternity aid for poor women.', benefits: 'Rs. 12,000 maternity aid in instalments.', offlineApply: 'Apply at nearest PHC / Anganwadi in Tamil Nadu.' },
  },
  'tn-free-bus': {
    ta: {
      schemeName: 'தமிழ்நாடு பெண்களுக்கான இலவச பேருந்து பயணச்சீட்டு திட்டம்',
      description: 'தமிழ்நாடு அரசு நகர பேருந்துகளில் பெண்களுக்கு இலவச பயணம்.',
      benefits: 'தமிழ்நாட்டில் அரசு நகர பேருந்துகளில் பெண்கள் மற்றும் மூன்றாம் பாலினத்தவருக்கு இலவச பயணம்.',
      offlineApply: 'பேருந்தில் ஏறும்போது புகைப்படம் கொண்ட ஐடியை காட்டினால் போதும்.',
    },
    hi: { schemeName: 'Tamil Nadu Free Bus Pass for Women', description: 'Free bus travel for women in TN govt buses.', benefits: 'Zero-fare travel for women in TN govt town buses.', offlineApply: 'Show photo ID while boarding in Tamil Nadu.' },
    ml: { schemeName: 'Tamil Nadu Free Bus Pass for Women', description: 'Free bus travel for women in TN govt buses.', benefits: 'Zero-fare travel for women in TN govt town buses.', offlineApply: 'Show photo ID while boarding in Tamil Nadu.' },
    te: { schemeName: 'Tamil Nadu Free Bus Pass for Women', description: 'Free bus travel for women in TN govt buses.', benefits: 'Zero-fare travel for women in TN govt town buses.', offlineApply: 'Show photo ID while boarding in Tamil Nadu.' },
  },
};

// Generic eligibility text per language (used when no scheme-specific translation).
const GENERIC_ELIGIBILITY: Record<Lang, string[]> = {
  en: ['See official source for detailed eligibility conditions.'],
  ta: ['விரிவான தகுதி அளவுகோல்களுக்கு அதிகாரப்பூர்வ மூலத்தைப் பார்க்கவும்.'],
  hi: ['विस्तृत पात्रता के लिए आधिकारिक स्रोत देखें।'],
  ml: ['വിശദമായ യോഗ്യതയ്ക്കായി ഔദ്യോഗിക സ്രോതസ്സ് കാണുക.'],
  te: ['వివరణాత్మక అర్హత కోసం అధికారిక మూలాధారం చూడండి.'],
};

// Generic application steps per language.
const GENERIC_STEPS: Record<Lang, string[]> = {
  en: ['Visit the official website or nearest Common Service Centre (CSC)', 'Submit required documents', 'Officials verify and process the application', 'Benefit is received after approval'],
  ta: ['அதிகாரப்பூர்வ இணையதளம் அல்லது அருகிலுள்ள காமன் சர்வீஸ் சென்டருக்குச் செல்லவும்', 'தேவையான ஆவணங்களை சமர்ப்பிக்கவும்', 'அதிகாரிகள் சரிபார்த்து செயல்படுத்துவார்கள்', 'ஒப்புதலுக்குப் பிறகு பயன் கிடைக்கும்'],
  hi: ['आधिकारिक वेबसाइट या नज़दीकी कॉमन सर्विस सेंटर (CSC) पर जाएँ', 'आवश्यक दस्तावेज़ जमा करें', 'अधिकारी जाँच कर संसाधित करते हैं', 'अनुमोदन के बाद लाभ मिलता है'],
  ml: ['ഔദ്യോഗിക വെബ്സൈറ്റ് അല്ലെങ്കിൽ അടുത്തുള്ള കോമൺ സർവീസ് സെന്റർ സന്ദർശിക്കുക', 'ആവശ്യമായ രേഖകൾ സമർപ്പിക്കുക', 'ഉദ്യോഗസ്ഥർ പരിശോധിച്ച് സംസ്കരിക്കും', 'അനുമതനത്തിന് ശേഷം പ്രയോജനം ലഭിക്കും'],
  te: ['అధికారిక వెబ్‌సైట్ లేదా దగ్గరలోని కామన్ సర్వీస్ సెంటర్ (CSC) వద్దకు వెళ్ళండి', 'అవసరమైన పత్రాలు సమర్పించండి', 'అధికారులు పరిశీలించి ప్రాసెస్ చేస్తారు', 'ఆమోదం తర్వాత లాభం లభిస్తుంది'],
};

export function buildSchemeText(schemeId: string, lang: Lang, englishFallback: {
  schemeName: string;
  description: string;
  benefits: string;
  eligibility: string[];
  requiredDocuments: string[];
  applicationSteps: string[];
  offlineApply: string;
}): SchemeText {
  if (lang === 'en') return englishFallback;

  const core = CORE[schemeId]?.[lang];
  const docKeys = SCHEME_DOC_KEYS[schemeId] ?? [];

  const schemeName = core?.schemeName ?? englishFallback.schemeName;
  const description = core?.description ?? englishFallback.description;
  const benefits = core?.benefits ?? englishFallback.benefits;
  const offlineApply = core?.offlineApply ?? englishFallback.offlineApply;
  const requiredDocuments = docKeys.map((k) => DOCS[lang][k] ?? DOCS.en[k] ?? k);

  // For Tamil we have full eligibility/step translations in the original scheme data;
  // for hi/ml/te we use generic eligibility + generic steps unless we can do better.
  const eligibility = GENERIC_ELIGIBILITY[lang];
  const applicationSteps = GENERIC_STEPS[lang];

  return { schemeName, description, benefits, eligibility, requiredDocuments, applicationSteps, offlineApply };
}
