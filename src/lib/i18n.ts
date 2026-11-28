import type { Lang, IntentCategory } from '@/types';

export interface Strings {
  appName: string;
  tagline: string;
  privacyBadge: string;
  startVoice: string;
  startVoiceHint: string;
  typingMode: string;
  voiceMode: string;
  greeting: string;
  intro: string;
  askIntent: string;
  askName: string;
  askAge: string;
  askState: string;
  askOccupation: string;
  askIncome: string;
  askLand: string;
  askLandAcres: string;
  askConfirm: string;
  yes: string;
  no: string;
  correct: string;
  skip: string;
  repeat: string;
  back: string;
  mute: string;
  unmute: string;
  stopSpeaking: string;
  stopListening: string;
  startListening: string;
  endConversation: string;
  clearData: string;
  send: string;
  typePlaceholder: string;
  listening: string;
  speaking: string;
  idle: string;
  thinking: string;
  voiceUnsupported: string;
  micDenied: string;
  micError: string;
  noVoiceTa: string;
  noVoiceEn: string;
  noResults: string;
  noResultsHint: string;
  resultsTitle: string;
  benefits: string;
  eligibility: string;
  documents: string;
  apply: string;
  readMore: string;
  listen: string;
  backToResults: string;
  officialSource: string;
  verification: string;
  needsVerification: string;
  verified: string;
  lastVerified: string;
  disclaimer: string;
  profileSummary: string;
  name: string;
  age: string;
  state: string;
  occupation: string;
  income: string;
  land: string;
  yesShort: string;
  noShort: string;
  notProvided: string;
  restart: string;
  changeLanguage: string;
  progress: string;
  step: string;
  intentOptions: Record<IntentCategory, string>;
  matchReason: string;
  potentialEligibilityNote: string;
  matchedSchemesCount: (n: number) => string;
  autoListenHint: string;
  changeLanguageWarning: string;
  proceed: string;
  cancel: string;
  confirmClear: string;
  audioMuted: string;
  listeningError: string;
  transcriptEmpty: string;
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    appName: 'Schemify',
    tagline: 'Discover government welfare schemes by voice',
    privacyBadge: 'Private session — no data stored',
    startVoice: 'Start Voice Conversation',
    startVoiceHint: 'Tap once to enable voice. You can also type.',
    typingMode: 'Typing mode',
    voiceMode: 'Voice mode',
    greeting: 'Welcome to Schemify!',
    intro:
      'I can help you discover government welfare schemes that may suit your needs. Let’s talk — just answer a few simple questions.',
    askIntent: 'What kind of government help are you looking for? You can say: farmer assistance, education, women and child welfare, employment, housing, health, financial assistance, or other.',
    askName: 'What is your name? You can skip this if you prefer.',
    askAge: 'What is your age?',
    askState: 'Which state and district do you live in? For example, Tamil Nadu, Madurai.',
    askOccupation: 'What is your occupation? For example, farmer, student, daily-wage worker, homemaker.',
    askIncome: 'What is your approximate annual household income in rupees? You can give a rough estimate.',
    askLand: 'Do you own any cultivable land? Please say yes or no.',
    askLandAcres: 'Roughly how many acres of land do you own?',
    askConfirm:
      'Are these details correct? Shall I use them to find potentially relevant schemes? Please say yes or no.',
    yes: 'Yes',
    no: 'No',
    correct: 'Correct, find schemes',
    skip: 'Skip',
    repeat: 'Repeat question',
    back: 'Back',
    mute: 'Mute audio',
    unmute: 'Unmute audio',
    stopSpeaking: 'Stop speaking',
    stopListening: 'Stop listening',
    startListening: 'Start listening',
    endConversation: 'End conversation',
    clearData: 'Clear my data',
    send: 'Send',
    typePlaceholder: 'Type your answer here…',
    listening: 'Listening…',
    speaking: 'Speaking…',
    idle: 'Tap the mic to answer',
    thinking: 'Thinking…',
    voiceUnsupported:
      'Your browser does not support voice recognition. You can continue using the text input below.',
    micDenied:
      'Microphone access was denied. Please allow microphone permission in your browser, or use the text input below.',
    micError: 'Could not access the microphone. Please try again or type your answer.',
    noVoiceTa:
      'A Tamil speaking voice is not available on this device. Tamil text will still be shown; you can enable a Tamil voice in your device’s language settings.',
    noVoiceEn:
      'No English speaking voice is available on this device. Text will still be shown.',
    noResults: 'No potentially relevant schemes were found for your details.',
    noResultsHint:
      'Try changing your answers, especially income, age, state, or the type of help you need.',
    resultsTitle: 'Potentially relevant schemes',
    benefits: 'Benefits',
    eligibility: 'Potential eligibility',
    documents: 'Required documents',
    apply: 'How to apply',
    readMore: 'Read more',
    listen: 'Listen to explanation',
    backToResults: 'Back to results',
    officialSource: 'Official source',
    verification: 'Verification status',
    needsVerification: 'Needs verification — confirm with the official department',
    verified: 'Verified with official source',
    lastVerified: 'Last verified',
    disclaimer:
      'Schemify is an independent information and guidance prototype. It is not a government website or government authority. Scheme information should be verified with the official department. Final eligibility and approval are determined by the relevant government authority.',
    profileSummary: 'Here is a summary of your details:',
    name: 'Name',
    age: 'Age',
    state: 'State / District',
    occupation: 'Occupation',
    income: 'Annual household income',
    land: 'Owns cultivable land',
    yesShort: 'Yes',
    noShort: 'No',
    notProvided: 'Not provided',
    restart: 'Start over',
    changeLanguage: 'Switch language',
    progress: 'Profile completion',
    step: 'Step',
    intentOptions: {
      farmer: 'Farmer assistance',
      education: 'Education and scholarships',
      women: 'Women and child welfare',
      employment: 'Employment and skill development',
      housing: 'Housing',
      health: 'Health and social security',
      financial: 'Financial assistance',
      other: 'Other government benefits',
    },
    matchReason: 'Why this appeared',
    potentialEligibilityNote:
      'Based on the information provided, this scheme may be relevant to you. Final eligibility is determined by the official department.',
    matchedSchemesCount: (n) => `${n} potentially relevant scheme${n === 1 ? '' : 's'} found`,
    autoListenHint: 'After I finish speaking, the mic will turn on automatically.',
    changeLanguageWarning: 'Switching language will restart the conversation. Continue?',
    proceed: 'Proceed',
    cancel: 'Cancel',
    confirmClear: 'Clear all conversation and profile data? This cannot be undone.',
    audioMuted: 'Audio is muted.',
    listeningError: 'I didn’t catch that. Please try again or type your answer.',
    transcriptEmpty: 'I didn’t hear anything. Please try again.',
  },
  ta: {
    appName: 'Schemify',
    tagline: 'குரல் மூலம் அரசு நலத்திட்டங்களைக் கண்டறிய',
    privacyBadge: 'தனியார் அமர்வு — தரவு சேமிக்கப்படவில்லை',
    startVoice: 'குரல் உரையாடலைத் தொடங்கவும்',
    startVoiceHint: 'குரலை இயக்க ஒரு முறை தட்டவும். விரும்பினால் தட்டச்சு செய்யலாம்.',
    typingMode: 'தட்டச்சு பயன்முறை',
    voiceMode: 'குரல் பயன்முறை',
    greeting: 'வணக்கம்! Schemify-க்கு வரவேற்கிறோம்.',
    intro:
      'உங்களுக்கு ஏற்ற அரசு நலத்திட்டங்களைக் கண்டறிய நான் உதவுகிறேன். சில எளிய கேள்விகளுக்கு பதிலளியுங்கள்.',
    askIntent:
      'உங்களுக்கு எந்த வகையான அரசு உதவி தேவை? விவசாய உதவி, கல்வி, பெண்கள் & குழந்தைகள் நலன், வேலைவாய்ப்பு, வீடு, சுகாதாரம், நிதி உதவி, அல்லது பிற திட்டங்கள் எனச் சொல்லலாம்.',
    askName: 'உங்கள் பெயர் என்ன? விரும்பினால் தவிர்க்கலாம்.',
    askAge: 'உங்கள் வயது என்ன?',
    askState: 'நீங்கள் எந்த மாநிலம் மற்றும் மாவட்டத்தில் வாழ்கிறீர்கள்? எ.கா. தமிழ்நாடு, மதுரை.',
    askOccupation: 'உங்கள் தொழில் என்ன? எ.கா. விவசாயி, மாணவர், கூலி தொழிலாளி, இல்லத்தரசி.',
    askIncome: 'உங்கள் ஆண்டு குடும்ப வருமானம் ஏறக்குறைய எவ்வளவு ரூபாய்? தோராயமாகச் சொல்லலாம்.',
    askLand: 'உங்களுக்கு விவசாய நிலம் உண்டா? ஆம் அல்லது இல்லை எனச் சொல்லுங்கள்.',
    askLandAcres: 'ஏறக்குறைய எவ்வளவு ஏக்கர் நிலம் உங்களுக்கு உண்டு?',
    askConfirm:
      'நீங்கள் வழங்கிய விவரங்கள் சரியா? இவற்றின் அடிப்படையில் திட்டங்களைத் தேடலாமா? ஆம் அல்லது இல்லை எனச் சொல்லுங்கள்.',
    yes: 'ஆம்',
    no: 'இல்லை',
    correct: 'சரி, திட்டங்களைத் தேடு',
    skip: 'தவிர்',
    repeat: 'கேள்வியை மீண்டும் கேள்',
    back: 'பின்செல்',
    mute: 'ஒலியை முட',
    unmute: 'ஒலியை இயக்கு',
    stopSpeaking: 'பேசுவதை நிறுத்து',
    stopListening: 'கேட்பதை நிறுத்து',
    startListening: 'கேட்கத் தொடங்கு',
    endConversation: 'உரையாடலை முடி',
    clearData: 'என் தரவை அழி',
    send: 'அனுப்பு',
    typePlaceholder: 'உங்கள் பதிலை இங்கே தட்டச்சு செய்யவும்…',
    listening: 'கேட்கிறேன்…',
    speaking: 'பேசுகிறேன்…',
    idle: 'பதிலளிக்க மைக்கை தட்டவும்',
    thinking: 'சிந்திக்கிறேன்…',
    voiceUnsupported:
      'உங்கள் உலாவி குரல் அங்கீகரிப்பை ஆதரிக்கவில்லை. கீழே உள்ள தட்டச்சு பெட்டியைப் பயன்படுத்தலாம்.',
    micDenied:
      'மைக்ரோஃபோன் அணுகல் மறுக்கப்பட்டது. உலாவியில் அனுமதி வழங்கவும், அல்லது கீழே தட்டச்சு செய்யவும்.',
    micError: 'மைக்ரோஃபோனை அணுக முடியவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
    noVoiceTa:
      'இந்தச் சாதனத்தில் தமிழ் குரல் கிடைக்கவில்லை. தமிழ் உரை இன்னும் காட்டப்படும்; சாதன மொழி அமைப்பில் தமிழ் குரலை இயக்கலாம்.',
    noVoiceEn:
      'இந்தச் சாதனத்தில் ஆங்கில குரல் கிடைக்கவில்லை. உரை இன்னும் காட்டப்படும்.',
    noResults: 'உங்கள் விவரங்களுக்கு ஏற்ற திட்டங்கள் எதுவும் இல்லை.',
    noResultsHint:
      'பதில்களை மாற்றிப் பார்க்கவும் — குறிப்பாக வருமானம், வயது, மாநிலம் அல்லது உதவி வகை.',
    resultsTitle: 'பொருந்தக்கூடிய திட்டங்கள்',
    benefits: 'பயன்கள்',
    eligibility: 'தகுதி அளவுகோல்கள்',
    documents: 'தேவையான ஆவணங்கள்',
    apply: 'விண்ணப்பிப்பது எப்படி',
    readMore: 'மேலும் படிக்க',
    listen: 'விளக்கத்தைக் கேள்',
    backToResults: 'திட்டப் பட்டியலுக்குத் திரும்பு',
    officialSource: 'அதிகாரப்பூர்வ மூலம்',
    verification: 'சரிபார்ப்பு நிலை',
    needsVerification: 'சரிபார்க்கப்பட வேண்டும் — அதிகாரப்பூர்வ துறையிடம் உறுதிப்படுத்தவும்',
    verified: 'அதிகாரப்பூர்வ மூலத்தில் சரிபார்க்கப்பட்டது',
    lastVerified: 'கடைசியாக சரிபார்த்த தேதி',
    disclaimer:
      'Schemify ஒரு சுயாதீன தகவல் மற்றும் வழிகாட்டுதல் மாதிரி. இது அரசு இணையதளமோ அதிகாரமோ அல்ல. திட்ட தகவலை அதிகாரப்பூர்வ துறையிடம் சரிபார்க்கவும். இறுதி தகுதி மற்றும் ஒப்புதல் சம்பந்தப்பட்ட அரசு அதிகாரியால் மட்டுமே தீர்மானிக்கப்படும்.',
    profileSummary: 'உங்கள் விவரங்களின் சுருக்கம்:',
    name: 'பெயர்',
    age: 'வயது',
    state: 'மாநிலம் / மாவட்டம்',
    occupation: 'தொழில்',
    income: 'ஆண்டு குடும்ப வருமானம்',
    land: 'விவசாய நிலம்',
    yesShort: 'ஆம்',
    noShort: 'இல்லை',
    notProvided: 'வழங்கப்படவில்லை',
    restart: 'மீண்டும் தொடங்கு',
    changeLanguage: 'மொழி மாற்று',
    progress: 'சுயவிவர முடிப்பு',
    step: 'படி',
    intentOptions: {
      farmer: 'விவசாய உதவி',
      education: 'கல்வி & உதவித்தொகை',
      women: 'பெண்கள் & குழந்தைகள் நலன்',
      employment: 'வேலைவாய்ப்பு & திறன் மேம்பாடு',
      housing: 'வீடு',
      health: 'சுகாதாரம் & சமூக பாதுகாப்பு',
      financial: 'நிதி உதவி',
      other: 'பிற அரசு நலத்திட்டங்கள்',
    },
    matchReason: 'இது ஏன் பட்டியலில் வந்தது',
    potentialEligibilityNote:
      'நீங்கள் வழங்கிய தகவலின்படி இந்தத் திட்டம் உங்களுக்குப் பொருந்தலாம். இறுதி தகுதியை அதிகாரப்பூர்வ துறை மட்டுமே தீர்மானிக்கும்.',
    matchedSchemesCount: (n) => `${n} பொருந்தக்கூடிய திட்ட${n === 1 ? 'ம்' : 'ங்கள்'} கண்டறியப்பட்டன`,
    autoListenHint: 'நான் பேசி முடித்ததும் மைக் தானாக இயங்கும்.',
    changeLanguageWarning: 'மொழி மாற்றினால் உரையாடல் மீண்டும் தொடங்கும். தொடரவா?',
    proceed: 'தொடர்',
    cancel: 'ரத்து',
    confirmClear: 'அனைத்து உரையாடல் மற்றும் சுயவிவர தரவை அழிக்கவா? இதை மீட்டெடுக்க முடியாது.',
    audioMuted: 'ஒலி முடக்கப்பட்டுள்ளது.',
    listeningError: 'சரியாகக் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
    transcriptEmpty: 'எதையும் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும்.',
  },
};
