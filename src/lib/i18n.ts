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
  replaying: string;
  speechFinished: string;
  speechStopped: string;
  voiceUnavailableShort: string;
  userSpeaking: string;
  processingAnswer: string;
  idle: string;
  thinking: string;
  voiceUnsupported: string;
  micDenied: string;
  micError: string;
  micNotFound: string;
  noVoiceTa: string;
  noVoiceEn: string;
  noVoiceForLang: (langName: string) => string;
  noVoiceCloudMissing: (langName: string) => string;
  cloudVoiceLabel: (provider: string, locale: string) => string;
  langNotSupportedRecog: (langName: string) => string;
  noResults: string;
  noResultsHint: string;
  resultsTitle: string;
  benefits: string;
  eligibility: string;
  documents: string;
  apply: string;
  readMore: string;
  listen: string;
  replayMessageAria: string;
  backToResults: string;
  officialSource: string;
  verification: string;
  needsVerification: string;
  verified: string;
  lastVerified: string;
  disclaimer: string;
  importantNotice: string;
  intentPreviewTitle: string;
  govCentral: string;
  govState: string;
  offlineApplyLabel: string;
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
  restartingCollection: string;
  goingBackPrefix: string;
  confirmClarify: string;
  speechRecogLabel: string;
  speechRecogSupported: (code: string) => string;
  speechRecogUnsupportedShort: string;
  voiceAvailableLabel: (voiceName: string) => string;
  languageSwitchedNotice: (langName: string) => string;
  languageNames: Record<Lang, string>;
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    appName: 'Schemify',
    tagline: 'Discover government welfare schemes by voice',
    privacyBadge: 'Private session — no data stored',
    startVoice: 'Start Voice Conversation',
    startVoiceHint: 'Tap once to enable two-way voice. You can also type anytime.',
    typingMode: 'Typing mode',
    voiceMode: 'Voice mode',
    greeting: 'Welcome to Schemify!',
    intro:
      'I can help you discover government welfare schemes that may suit your needs. Let’s talk — just answer a few simple questions.',
    askIntent:
      'What kind of government help are you looking for? You can say: farmer assistance, education, women and child welfare, employment, housing, health, financial assistance, or other.',
    askName: 'What is your name? You can skip this if you prefer.',
    askAge: 'What is your age?',
    askState: 'Which state and district do you live in? For example, Tamil Nadu, Madurai.',
    askOccupation:
      'What is your occupation? For example, farmer, student, daily-wage worker, homemaker.',
    askIncome:
      'What is your approximate annual household income in rupees? You can give a rough estimate.',
    askLand: 'Do you own any cultivable land? Please say yes or no.',
    askLandAcres: 'Roughly how many acres of land do you own?',
    askConfirm:
      'Are these details correct? Shall I use them to find potentially relevant schemes? Please say yes or no.',
    yes: 'Yes',
    no: 'No',
    correct: 'Correct, find schemes',
    skip: 'Skip',
    repeat: 'Replay AI voice',
    back: 'Back',
    mute: 'Mute audio',
    unmute: 'Unmute audio',
    stopSpeaking: 'Stop speaking',
    stopListening: 'Stop mic',
    startListening: 'Start mic',
    endConversation: 'End conversation',
    clearData: 'Clear my data',
    send: 'Send',
    typePlaceholder: 'Type your answer here…',
    listening: 'Listening to your voice…',
    speaking: 'AI is speaking…',
    replaying: 'Replaying AI voice…',
    speechFinished: 'Finished speaking — tap mic or Replay',
    speechStopped: 'Voice stopped',
    voiceUnavailableShort: 'Voice unavailable — text & mic active',
    userSpeaking: 'Hearing your voice…',
    processingAnswer: 'Processing your answer…',
    idle: 'Ready — tap the mic to speak or type below',
    thinking: 'Thinking…',
    voiceUnsupported:
      'Your browser does not support voice recognition. You can continue using the text input below.',
    micDenied:
      'Microphone access was denied. Please allow microphone permission in your browser settings, or use the text input below.',
    micError: 'Could not access the microphone. Please try again or type your answer.',
    micNotFound:
      'No microphone was detected on this device. Please connect a microphone or use the text input below.',
    noVoiceTa:
      'A Tamil speaking voice is not available on this device. Tamil text will still be shown; you can enable a Tamil voice in your device’s language settings.',
    noVoiceEn:
      'No English speaking voice is available on this device. Text will still be shown.',
    noVoiceForLang: (langName) =>
      `A ${langName} speaking voice is not installed on this browser/device. Text will still be displayed in ${langName}, and you can continue with voice input or typing.`,
    noVoiceCloudMissing: (langName) =>
      `No ${langName} TTS voice was found in this browser/device, and server cloud speech keys (AZURE_SPEECH_KEY + AZURE_SPEECH_REGION or GOOGLE_SPEECH_API_KEY) are not configured in .env. ${langName} text and speech recognition remain active.`,
    cloudVoiceLabel: (provider, locale) => `Cloud voice: ${provider.toUpperCase()} (${locale})`,
    langNotSupportedRecog: (langName) =>
      `Speech recognition for ${langName} is not supported by this browser. You can type your answer below.`,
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
    replayMessageAria: 'Replay AI voice message',
    backToResults: 'Back to results',
    officialSource: 'Official source',
    verification: 'Verification status',
    needsVerification: 'Needs verification — confirm with the official department',
    verified: 'Verified with official source',
    lastVerified: 'Last verified',
    disclaimer:
      'Schemify is an independent information and guidance prototype. It is not a government website or government authority. Scheme information should be verified with the official department. Final eligibility and approval are determined by the relevant government authority.',
    importantNotice: 'Important notice',
    intentPreviewTitle: 'I can help with these areas',
    govCentral: 'Central',
    govState: 'State',
    offlineApplyLabel: 'Offline application',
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
    autoListenHint: 'Tap the microphone button when you are ready to answer, or type below. Tap Stop speaking anytime to interrupt.',
    changeLanguageWarning: 'Switching language will restart the conversation. Continue?',
    proceed: 'Proceed',
    cancel: 'Cancel',
    confirmClear: 'Clear all conversation and profile data? This cannot be undone.',
    audioMuted: 'Audio is muted — tap Unmute to hear AI voice.',
    listeningError: 'I didn’t catch that. Please try again or type your answer.',
    transcriptEmpty: 'I didn’t hear anything. Please tap Start mic and speak clearly, or type below.',
    restartingCollection: 'Okay, let’s start again.',
    goingBackPrefix: 'Going back: ',
    confirmClarify: 'Please say or type Yes to view matching schemes, or No to start over.',
    speechRecogLabel: 'Speech Recognition',
    speechRecogSupported: (code) => `Ready (${code})`,
    speechRecogUnsupportedShort: 'Not supported in this browser',
    voiceAvailableLabel: (voiceName) => `Voice: ${voiceName}`,
    languageSwitchedNotice: (langName) => `Language switched to ${langName}.`,
    languageNames: {
      ta: 'Tamil',
      en: 'English',
      ml: 'Malayalam',
      hi: 'Hindi',
      te: 'Telugu',
    },
  },
  ta: {
    appName: 'Schemify',
    tagline: 'குரல் மூலம் அரசு நலத்திட்டங்களைக் கண்டறிய',
    privacyBadge: 'தனியார் அமர்வு — தரவு சேமிக்கப்படவில்லை',
    startVoice: 'குரல் உரையாடலைத் தொடங்கவும்',
    startVoiceHint: 'இருவழி குரலை இயக்க ஒரு முறை தட்டவும். எப்போது வேண்டுமானாலும் தட்டச்சு செய்யலாம்.',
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
    askIncome:
      'உங்கள் ஆண்டு குடும்ப வருமானம் ஏறக்குறைய எவ்வளவு ரூபாய்? தோராயமாகச் சொல்லலாம்.',
    askLand: 'உங்களுக்கு விவசாய நிலம் உண்டா? ஆம் அல்லது இல்லை எனச் சொல்லுங்கள்.',
    askLandAcres: 'ஏறக்குறைய எவ்வளவு ஏக்கர் நிலம் உங்களுக்கு உண்டு?',
    askConfirm:
      'நீங்கள் வழங்கிய விவரங்கள் சரியா? இவற்றின் அடிப்படையில் திட்டங்களைத் தேடலாமா? ஆம் அல்லது இல்லை எனச் சொல்லுங்கள்.',
    yes: 'ஆம்',
    no: 'இல்லை',
    correct: 'சரி, திட்டங்களைத் தேடு',
    skip: 'தவிர்',
    repeat: 'AI குரலை மீண்டும் கேள்',
    back: 'பின்செல்',
    mute: 'ஒலியை முடக்கு',
    unmute: 'ஒலியை இயக்கு',
    stopSpeaking: 'பேசுவதை நிறுத்து',
    stopListening: 'மைக்கை நிறுத்து',
    startListening: 'மைக்கை இயக்கு',
    endConversation: 'உரையாடலை முடி',
    clearData: 'என் தரவை அழி',
    send: 'அனுப்பு',
    typePlaceholder: 'உங்கள் பதிலை இங்கே தட்டச்சு செய்யவும்…',
    listening: 'AI கேட்கிறது…',
    speaking: 'AI பேசுகிறது…',
    replaying: 'AI குரலை மீண்டும் ஒலிக்கிறேன்…',
    speechFinished: 'பேசி முடிந்தது — மைக் அல்லது மீண்டும் கேள் தட்டவும்',
    speechStopped: 'குரல் நிறுத்தப்பட்டது',
    voiceUnavailableShort: 'தமிழ் குரல் இல்லை — உரை & மைக் செயலில்',
    userSpeaking: 'நீங்கள் பேசுகிறீர்கள்…',
    processingAnswer: 'உங்கள் பதிலைச் செயலாக்குகிறேன்…',
    idle: 'தயார் — பேச மைக்கைத் தட்டவும் அல்லது கீழே தட்டச்சு செய்யவும்',
    thinking: 'சிந்திக்கிறேன்…',
    voiceUnsupported:
      'உங்கள் உலாவி குரல் அங்கீகரிப்பை ஆதரிக்கவில்லை. கீழே உள்ள தட்டச்சு பெட்டியைப் பயன்படுத்தலாம்.',
    micDenied:
      'மைக்ரோஃபோன் அணுகல் மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதி வழங்கவும், அல்லது கீழே தட்டச்சு செய்யவும்.',
    micError: 'மைக்ரோஃபோனை அணுக முடியவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
    micNotFound:
      'இந்தச் சாதனத்தில் மைக்ரோஃபோன் கண்டறியப்படவில்லை. மைக்ரோஃபோனை இணைக்கவும் அல்லது கீழே தட்டச்சு செய்யவும்.',
    noVoiceTa:
      'இந்தச் சாதனத்தில் தமிழ் குரல் கிடைக்கவில்லை. தமிழ் உரை இன்னும் காட்டப்படும்; சாதன மொழி அமைப்பில் தமிழ் குரலை இயக்கலாம்.',
    noVoiceEn:
      'இந்தச் சாதனத்தில் ஆங்கில குரல் கிடைக்கவில்லை. உரை இன்னும் காட்டப்படும்.',
    noVoiceForLang: (langName) =>
      `இந்த உலாவி/சாதனத்தில் ${langName} பேசும் குரல் நிறுவப்படவில்லை. ${langName} உரை காட்டப்படும்; குரல் உள்ளீடு அல்லது தட்டச்சு மூலம் தொடரலாம்.`,
    noVoiceCloudMissing: (langName) =>
      `இந்த உலாவி/சாதனத்தில் ${langName} குரல் இல்லை, மேலும் .env-இல் cloud TTS சாவிகள் (AZURE_SPEECH_KEY + AZURE_SPEECH_REGION அல்லது GOOGLE_SPEECH_API_KEY) அமைக்கப்படவில்லை. ${langName} உரையும் குரல் உள்ளீடும் தொடர்ந்து செயல்படும்.`,
    cloudVoiceLabel: (provider, locale) => `கிளவுட் குரல்: ${provider.toUpperCase()} (${locale})`,
    langNotSupportedRecog: (langName) =>
      `${langName} மொழிக்கான குரல் அங்கீகரிப்பை இந்த உலாவி ஆதரிக்கவில்லை. கீழே தட்டச்சு செய்யவும்.`,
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
    replayMessageAria: 'AI குரல் செய்தியை மீண்டும் கேள்',
    backToResults: 'திட்டப் பட்டியலுக்குத் திரும்பு',
    officialSource: 'அதிகாரப்பூர்வ மூலம்',
    verification: 'சரிபார்ப்பு நிலை',
    needsVerification: 'சரிபார்க்கப்பட வேண்டும் — அதிகாரப்பூர்வ துறையிடம் உறுதிப்படுத்தவும்',
    verified: 'அதிகாரப்பூர்வ மூலத்தில் சரிபார்க்கப்பட்டது',
    lastVerified: 'கடைசியாக சரிபார்த்த தேதி',
    disclaimer:
      'Schemify ஒரு சுயாதீன தகவல் மற்றும் வழிகாட்டுதல் மாதிரி. இது அரசு இணையதளமோ அதிகாரமோ அல்ல. திட்ட தகவலை அதிகாரப்பூர்வ துறையிடம் சரிபார்க்கவும். இறுதி தகுதி மற்றும் ஒப்புதல் சம்பந்தப்பட்ட அரசு அதிகாரியால் மட்டுமே தீர்மானிக்கப்படும்.',
    importantNotice: 'முக்கிய அறிவிப்பு',
    intentPreviewTitle: 'நான் இந்தத் துறைகளில் உதவுகிறேன்',
    govCentral: 'மத்திய',
    govState: 'மாநிலம்',
    offlineApplyLabel: 'நேரடி விண்ணப்பம்',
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
    autoListenHint: 'பதிலளிக்கத் தயாராக இருக்கும்போது மைக் பட்டனைத் தட்டவும், அல்லது கீழே தட்டச்சு செய்யவும். இடையில் நிறுத்த "பேசுவதை நிறுத்து" தட்டவும்.',
    changeLanguageWarning: 'மொழி மாற்றினால் உரையாடல் மீண்டும் தொடங்கும். தொடரவா?',
    proceed: 'தொடர்',
    cancel: 'ரத்து',
    confirmClear: 'அனைத்து உரையாடல் மற்றும் சுயவிவர தரவை அழிக்கவா? இதை மீட்டெடுக்க முடியாது.',
    audioMuted: 'ஒலி முடக்கப்பட்டுள்ளது — கேட்க "ஒலியை இயக்கு" என்பதைத் தட்டவும்.',
    listeningError: 'சரியாகக் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
    transcriptEmpty: 'எதையும் கேட்கவில்லை. மைக்கைத் தட்டி தெளிவாகப் பேசவும் அல்லது கீழே தட்டச்சு செய்யவும்.',
    restartingCollection: 'சரி, மீண்டும் தொடங்குவோம்.',
    goingBackPrefix: 'முந்தைய கேள்விக்குச் செல்கிறோம்: ',
    confirmClarify: 'திட்டங்களைக் காண "ஆம்" என்றும், மீண்டும் தொடங்க "இல்லை" என்றும் சொல்லவும் அல்லது தட்டச்சு செய்யவும்.',
    speechRecogLabel: 'குரல் அங்கீகரிப்பு',
    speechRecogSupported: (code) => `தயார் (${code})`,
    speechRecogUnsupportedShort: 'இந்த உலாவியில் ஆதரவில்லை',
    voiceAvailableLabel: (voiceName) => `குரல்: ${voiceName}`,
    languageSwitchedNotice: (langName) => `மொழி ${langName} ஆக மாற்றப்பட்டது.`,
    languageNames: {
      ta: 'தமிழ்',
      en: 'ஆங்கிலம்',
      ml: 'மலையாளம்',
      hi: 'இந்தி',
      te: 'தெலுங்கு',
    },
  },
  ml: {
    appName: 'Schemify',
    tagline: 'ശബ്ദത്തിലൂടെ സർക്കാർ ക്ഷേമപദ്ധതികൾ കണ്ടെത്തൂ',
    privacyBadge: 'സ്വകാര്യ സെഷൻ — വിവരങ്ങൾ സംരക്ഷിക്കില്ല',
    startVoice: 'ശബ്ദ സംഭാഷണം ആരംഭിക്കുക',
    startVoiceHint: 'ഇരുവഴി ശബ്ദ സംഭാഷണത്തിന് ഒരു തവണ ടാപ്പ് ചെയ്യുക. എപ്പോൾ വേണമെങ്കിലും ടൈപ്പ് ചെയ്യാം.',
    typingMode: 'ടൈപ്പിംഗ് മോഡ്',
    voiceMode: 'വോയ്‌സ് മോഡ്',
    greeting: 'നമസ്കാരം! Schemify-ലേക്ക് സ്വാഗതം.',
    intro:
      'നിങ്ങൾക്ക് അനുയോജ്യമായ സർക്കാർ ക്ഷേമപദ്ധതികൾ കണ്ടെത്താൻ ഞാൻ സഹായിക്കാം. ലളിതമായ ചില ചോദ്യങ്ങൾക്ക് ഉത്തരം നൽകൂ.',
    askIntent:
      'ഏത് തരത്തിലുള്ള സർക്കാർ സഹായമാണ് നിങ്ങൾക്ക് വേണ്ടത്? കർഷക സഹായം, വിദ്യാഭ്യാസം, വനിതാ-ശിശു ക്ഷേമം, തൊഴിൽ, ഭവന നിർമ്മാണം, ആരോഗ്യം, സാമ്പത്തിക സഹായം, അല്ലെങ്കിൽ മറ്റ് പദ്ധതികൾ എന്ന് പറയാം.',
    askName: 'നിങ്ങളുടെ പേര് എന്താണ്? വേണമെങ്കിൽ ഒഴിവാക്കാം.',
    askAge: 'നിങ്ങളുടെ പ്രായം എത്രയാണ്?',
    askState: 'നിങ്ങൾ ഏത് സംസ്ഥാനത്തും ജില്ലയിലുമാണ് താമസിക്കുന്നത്? ഉദാ: കേരളം, കൊച്ചി.',
    askOccupation: 'നിങ്ങളുടെ തൊഴിൽ എന്താണ്? ഉദാ: കർഷകൻ, വിദ്യാർത്ഥി, ദിവസവേതനക്കാരൻ, വീട്ടമ്മ.',
    askIncome: 'നിങ്ങളുടെ കുടുംബത്തിന്റെ ഏകദേശ വാർഷിക വരുമാനം എത്ര രൂപയാണ്? ഏകദേശ കണക്ക് പറയാം.',
    askLand: 'നിങ്ങൾക്ക് കൃഷിഭൂമി സ്വന്തമായുണ്ടോ? അതെ അല്ലെങ്കിൽ ഇല്ല എന്ന് പറയുക.',
    askLandAcres: 'ഏകദേശം എത്ര ഏക്കർ ഭൂമിയാണ് നിങ്ങൾക്കുള്ളത്?',
    askConfirm:
      'ഈ വിവരങ്ങൾ ശരിയാണോ? അനുയോജ്യമായ പദ്ധതികൾ കണ്ടെത്താൻ ഇവ ഉപയോഗിക്കട്ടെ? അതെ അല്ലെങ്കിൽ ഇല്ല എന്ന് പറയുക.',
    yes: 'അതെ',
    no: 'ഇല്ല',
    correct: 'ശരി, പദ്ധതികൾ കണ്ടെത്തുക',
    skip: 'ഒഴിവാക്കുക',
    repeat: 'AI ശബ്ദം വീണ്ടും കേൾക്കുക',
    back: 'പിന്നിലേക്ക്',
    mute: 'ശബ്ദം നിശ്ശബ്ദമാക്കുക',
    unmute: 'ശബ്ദം ഓണാക്കുക',
    stopSpeaking: 'സംസാരം നിർത്തുക',
    stopListening: 'മൈക്ക് നിർത്തുക',
    startListening: 'മൈക്ക് തുടങ്ങുക',
    endConversation: 'സംഭാഷണം അവസാനിപ്പിക്കുക',
    clearData: 'വിവരങ്ങൾ മായ്ക്കുക',
    send: 'അയയ്ക്കുക',
    typePlaceholder: 'നിങ്ങളുടെ ഉത്തരം ഇവിടെ ടൈപ്പ് ചെയ്യുക…',
    listening: 'നിങ്ങളുടെ ശബ്ദം കേൾക്കുന്നു…',
    speaking: 'AI സംസാരിക്കുന്നു…',
    replaying: 'AI ശബ്ദം വീണ്ടും പ്ലേ ചെയ്യുന്നു…',
    speechFinished: 'സംസാരം പൂർത്തിയായി — മൈക്ക് അല്ലെങ്കിൽ വീണ്ടും കേൾക്കുക ടാപ്പ് ചെയ്യുക',
    speechStopped: 'ശബ്ദം നിർത്തി',
    voiceUnavailableShort: 'വോയ്‌സ് ലഭ്യമല്ല — ടെക്സ്റ്റും മൈക്കും സജീവം',
    userSpeaking: 'നിങ്ങൾ സംസാരിക്കുന്നു…',
    processingAnswer: 'ഉത്തരം പരിശോധിക്കുന്നു…',
    idle: 'തയ്യാർ — സംസാരിക്കാൻ മൈക്ക് ടാപ്പ് ചെയ്യുക അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യുക',
    thinking: 'ആലോചിക്കുന്നു…',
    voiceUnsupported:
      'നിങ്ങളുടെ ബ്രൗസർ ശബ്ദ തിരിച്ചറിയൽ പിന്തുണയ്ക്കുന്നില്ല. താഴെയുള്ള ടെക്സ്റ്റ് ബോക്സ് ഉപയോഗിച്ച് തുടരാം.',
    micDenied:
      'മൈക്രോഫോൺ അനുമതി നിഷേധിച്ചു. ബ്രൗസർ ക്രമീകരണത്തിൽ മൈക്രോഫോൺ അനുമതി നൽകുക അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യുക.',
    micError: 'മൈക്രോഫോൺ ആക്സസ് ചെയ്യാൻ കഴിഞ്ഞില്ല. വീണ്ടും ശ്രമിക്കുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.',
    micNotFound:
      'ഈ ഉപകരണത്തിൽ മൈക്രോഫോൺ കണ്ടെത്തിയില്ല. മൈക്രോഫോൺ കണക്ട് ചെയ്യുക അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യുക.',
    noVoiceTa: 'ഈ ഉപകരണത്തിൽ തമിഴ് ശബ്ദം ലഭ്യമല്ല. തമിഴ് ടെക്സ്റ്റ് കാണിക്കും.',
    noVoiceEn: 'ഈ ഉപകരണത്തിൽ ഇംഗ്ലീഷ് ശബ്ദം ലഭ്യമല്ല. ടെക്സ്റ്റ് കാണിക്കും.',
    noVoiceForLang: (langName) =>
      `ഈ ബ്രൗസറിൽ/ഉപകരണത്തിൽ ${langName} സംസാര ശബ്ദം ലഭ്യമല്ല. ${langName} ടെക്സ്റ്റ് കാണിക്കും; ശബ്ദ ഇൻപുട്ട് അല്ലെങ്കിൽ ടൈപ്പിംഗ് ഉപയോഗിച്ച് തുടരാം.`,
    noVoiceCloudMissing: (langName) =>
      `ഈ ബ്രൗസറിൽ/ഉപകരണത്തിൽ ${langName} TTS ശബ്ദമില്ല, .env-ൽ cloud TTS കീകളും (AZURE_SPEECH_KEY + AZURE_SPEECH_REGION അല്ലെങ്കിൽ GOOGLE_SPEECH_API_KEY) ക്രമീകരിച്ചിട്ടില്ല. ${langName} ടെക്സ്റ്റും വോയ്‌സ് ഇൻപുട്ടും തുടരും.`,
    cloudVoiceLabel: (provider, locale) => `ക്ലൗഡ് ശബ്ദം: ${provider.toUpperCase()} (${locale})`,
    langNotSupportedRecog: (langName) =>
      `${langName} ശബ്ദ തിരിച്ചറിയൽ ഈ ബ്രൗസറിൽ പിന്തുണയ്ക്കുന്നില്ല. താഴെ ടൈപ്പ് ചെയ്ത് ഉത്തരം നൽകാം.`,
    noResults: 'നിങ്ങളുടെ വിവരങ്ങൾക്ക് അനുയോജ്യമായ പദ്ധതികളൊന്നും കണ്ടെത്തിയില്ല.',
    noResultsHint:
      'ഉത്തരങ്ങൾ മാറ്റി ശ്രമിക്കുക — പ്രത്യേകിച്ച് വരുമാനം, പ്രായം, സംസ്ഥാനം, അല്ലെങ്കിൽ ആവശ്യമായ സഹായം.',
    resultsTitle: 'അനുയോജ്യമായ പദ്ധതികൾ',
    benefits: 'ആനുകൂല്യങ്ങൾ',
    eligibility: 'യോഗ്യതാ മാനദണ്ഡങ്ങൾ',
    documents: 'ആവശ്യമായ രേഖകൾ',
    apply: 'അപേക്ഷിക്കേണ്ട വിധം',
    readMore: 'കൂടുതൽ വായിക്കുക',
    listen: 'വിവരണം കേൾക്കുക',
    replayMessageAria: 'AI ശബ്ദ സന്ദേശം വീണ്ടും കേൾക്കുക',
    backToResults: 'പദ്ധതി പട്ടികയിലേക്ക് മടങ്ങുക',
    officialSource: 'ഔദ്യോഗിക സ്രോതസ്സ്',
    verification: 'പരിശോധനാ നില',
    needsVerification: 'പരിശോധന ആവശ്യമാണ് — ഔദ്യോഗിക വകുപ്പുമായി ഉറപ്പുവരുത്തുക',
    verified: 'ഔദ്യോഗിക സ്രോതസ്സിൽ പരിശോധിച്ചത്',
    lastVerified: 'അവസാനം പരിശോധിച്ചത്',
    disclaimer:
      'Schemify ഒരു സ്വതന്ത്ര വിവര-മാർഗ്ഗനിർദ്ദേശ മാതൃകയാണ്. ഇത് ഒരു സർക്കാർ വെബ്സൈറ്റോ അധികാര കേന്ദ്രമോ അല്ല. പദ്ധതി വിവരങ്ങൾ ഔദ്യോഗിക വകുപ്പുമായി ഉറപ്പുവരുത്തുക. അന്തിമ യോഗ്യതയും അനുമതിയും ബന്ധപ്പെട്ട സർക്കാർ അധികാരികളാണ് തീരുമാനിക്കുന്നത്.',
    importantNotice: 'പ്രധാന അറിയിപ്പ്',
    intentPreviewTitle: 'ഈ മേഖലകളിൽ ഞാൻ സഹായിക്കാം',
    govCentral: 'കേന്ദ്രം',
    govState: 'സംസ്ഥാനം',
    offlineApplyLabel: 'നേരിട്ടുള്ള അപേക്ഷ',
    profileSummary: 'നിങ്ങളുടെ വിവരങ്ങളുടെ സംഗ്രഹം:',
    name: 'പേര്',
    age: 'പ്രായം',
    state: 'സംസ്ഥാനം / ജില്ല',
    occupation: 'തൊഴിൽ',
    income: 'വാർഷിക കുടുംബ വരുമാനം',
    land: 'കൃഷിഭൂമി',
    yesShort: 'അതെ',
    noShort: 'ഇല്ല',
    notProvided: 'നൽകിയിട്ടില്ല',
    restart: 'വീണ്ടും തുടങ്ങുക',
    changeLanguage: 'ഭാഷ മാറ്റുക',
    progress: 'പ്രൊഫൈൽ പൂർത്തീകരണം',
    step: 'ഘട്ടം',
    intentOptions: {
      farmer: 'കർഷക സഹായം',
      education: 'വിദ്യാഭ്യാസവും സ്കോളർഷിപ്പും',
      women: 'വനിതാ-ശിശു ക്ഷേമം',
      employment: 'തൊഴിലും നൈപുണ്യ വികസനവും',
      housing: 'ഭവന നിർമ്മാണം',
      health: 'ആരോഗ്യവും സാമൂഹിക സുരക്ഷയും',
      financial: 'സാമ്പത്തിക സഹായം',
      other: 'മറ്റ് സർക്കാർ ആനുകൂല്യങ്ങൾ',
    },
    matchReason: 'ഇത് നിർദ്ദേശിക്കാൻ കാരണം',
    potentialEligibilityNote:
      'നിങ്ങൾ നൽകിയ വിവരങ്ങളുടെ അടിസ്ഥാനത്തിൽ ഈ പദ്ധതി അനുയോജ്യമാകാം. അന്തിമ യോഗ്യത ഔദ്യോഗിക വകുപ്പാണ് തീരുമാനിക്കുക.',
    matchedSchemesCount: (n) => `${n} അനുയോജ്യമായ പദ്ധതി${n === 1 ? '' : 'കൾ'} കണ്ടെത്തി`,
    autoListenHint: 'ഉത്തരം പറയാൻ തയ്യാറാകുമ്പോൾ മൈക്ക് ബട്ടൺ ടാപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യുക. നിർത്താൻ "സംസാരം നിർത്തുക" ടാപ്പ് ചെയ്യുക.',
    changeLanguageWarning: 'ഭാഷ മാറ്റിയാൽ സംഭാഷണം വീണ്ടും തുടങ്ങും. തുടരണോ?',
    proceed: 'തുടരുക',
    cancel: 'റദ്ദാക്കുക',
    confirmClear: 'എല്ലാ സംഭാഷണ വിവരങ്ങളും മായ്ക്കണോ? ഇത് തിരികെ കൊണ്ടുവരാനാകില്ല.',
    audioMuted: 'ശബ്ദം നിശ്ശബ്ദമാണ് — കേൾക്കാൻ "ശബ്ദം ഓണാക്കുക" ടാപ്പ് ചെയ്യുക.',
    listeningError: 'വ്യക്തമായി കേട്ടില്ല. വീണ്ടും ശ്രമിക്കുക അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യുക.',
    transcriptEmpty: 'ഒന്നും കേട്ടില്ല. മൈക്ക് ടാപ്പ് ചെയ്ത് വ്യക്തമായി സംസാരിക്കുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.',
    restartingCollection: 'ശരി, വീണ്ടും തുടങ്ങാം.',
    goingBackPrefix: 'മുമ്പത്തെ ചോദ്യത്തിലേക്ക് മടങ്ങുന്നു: ',
    confirmClarify: 'പദ്ധതികൾ കാണാൻ "അതെ" എന്നും വീണ്ടും തുടങ്ങാൻ "ഇല്ല" എന്നും പറയുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക.',
    speechRecogLabel: 'ശബ്ദ തിരിച്ചറിയൽ',
    speechRecogSupported: (code) => `തയ്യാർ (${code})`,
    speechRecogUnsupportedShort: 'ഈ ബ്രൗസറിൽ പിന്തുണയില്ല',
    voiceAvailableLabel: (voiceName) => `ശബ്ദം: ${voiceName}`,
    languageSwitchedNotice: (langName) => `ഭാഷ ${langName} ആക്കി മാറ്റി.`,
    languageNames: {
      ta: 'തമിഴ്',
      en: 'ഇംഗ്ലീഷ്',
      ml: 'മലയാളം',
      hi: 'ഹിന്ദി',
      te: 'തെലുങ്ക്',
    },
  },
  hi: {
    appName: 'Schemify',
    tagline: 'आवाज़ से सरकारी कल्याण योजनाएँ खोजें',
    privacyBadge: 'निजी सत्र — कोई डेटा सहेजा नहीं जाता',
    startVoice: 'वॉइस बातचीत शुरू करें',
    startVoiceHint: 'दो-तरफ़ा आवाज़ चालू करने के लिए एक बार टैप करें। आप कभी भी टाइप भी कर सकते हैं।',
    typingMode: 'टाइपिंग मोड',
    voiceMode: 'वॉइस मोड',
    greeting: 'नमस्ते! Schemify में आपका स्वागत है।',
    intro:
      'मैं आपकी ज़रूरत के अनुसार सरकारी कल्याण योजनाएँ खोजने में मदद कर सकता हूँ। आइए बात करें — बस कुछ आसान सवालों के जवाब दें।',
    askIntent:
      'आपको किस तरह की सरकारी मदद चाहिए? आप कह सकते हैं: किसान सहायता, शिक्षा, महिला और बाल कल्याण, रोज़गार, आवास, स्वास्थ्य, वित्तीय सहायता, या अन्य योजनाएँ।',
    askName: 'आपका नाम क्या है? चाहें तो इसे छोड़ सकते हैं।',
    askAge: 'आपकी उम्र क्या है?',
    askState: 'आप किस राज्य और ज़िले में रहते हैं? उदाहरण: तमिलनाडु, मदुरै या उत्तर प्रदेश, लखनऊ।',
    askOccupation: 'आपका व्यवसाय क्या है? उदाहरण: किसान, छात्र, दैनिक मज़दूर, गृहिणी।',
    askIncome: 'आपके परिवार की अनुमानित वार्षिक आय कितने रुपये है? आप अंदाज़ा बता सकते हैं।',
    askLand: 'क्या आपके पास खेती योग्य ज़मीन है? कृपया हाँ या नहीं बोलें।',
    askLandAcres: 'आपके पास लगभग कितने एकड़ ज़मीन है?',
    askConfirm:
      'क्या ये विवरण सही हैं? क्या मैं इनके आधार पर उपयुक्त योजनाएँ खोजूँ? कृपया हाँ या नहीं बोलें।',
    yes: 'हाँ',
    no: 'नहीं',
    correct: 'सही है, योजनाएँ खोजें',
    skip: 'छोड़ें',
    repeat: 'AI आवाज़ दोबारा सुनें',
    back: 'पीछे',
    mute: 'आवाज़ बंद करें',
    unmute: 'आवाज़ चालू करें',
    stopSpeaking: 'बोलना रोकें',
    stopListening: 'माइक रोकें',
    startListening: 'माइक शुरू करें',
    endConversation: 'बातचीत समाप्त करें',
    clearData: 'मेरा डेटा मिटाएँ',
    send: 'भेजें',
    typePlaceholder: 'अपना उत्तर यहाँ टाइप करें…',
    listening: 'आपकी आवाज़ सुन रहा हूँ…',
    speaking: 'AI बोल रहा है…',
    replaying: 'AI आवाज़ दोबारा चला रहा हूँ…',
    speechFinished: 'बोलना पूरा हुआ — माइक दबाएँ या दोबारा सुनें',
    speechStopped: 'आवाज़ रोकी गई',
    voiceUnavailableShort: 'आवाज़ उपलब्ध नहीं — टेक्स्ट व माइक सक्रिय',
    userSpeaking: 'आप बोल रहे हैं…',
    processingAnswer: 'आपके उत्तर की जांच हो रही है…',
    idle: 'तैयार — बोलने के लिए माइक दबाएँ या नीचे टाइप करें',
    thinking: 'सोच रहा हूँ…',
    voiceUnsupported:
      'आपका ब्राउज़र वॉइस पहचान का समर्थन नहीं करता। आप नीचे दिए गए टेक्स्ट बॉक्स में टाइप कर सकते हैं।',
    micDenied:
      'माइक्रोफ़ोन की अनुमति अस्वीकार की गई। कृपया ब्राउज़र सेटिंग में माइक्रोफ़ोन की अनुमति दें, या नीचे टाइप करें।',
    micError: 'माइक्रोफ़ोन तक पहुँच नहीं हो सकी। कृपया फिर प्रयास करें या उत्तर टाइप करें।',
    micNotFound:
      'इस डिवाइस पर कोई माइक्रोफ़ोन नहीं मिला। कृपया माइक्रोफ़ोन जोड़ें या नीचे टाइप करें।',
    noVoiceTa: 'इस डिवाइस पर तमिल आवाज़ उपलब्ध नहीं है। तमिल टेक्स्ट फिर भी दिखेगा।',
    noVoiceEn: 'इस डिवाइस पर अंग्रेज़ी आवाज़ उपलब्ध नहीं है। टेक्स्ट फिर भी दिखेगा।',
    noVoiceForLang: (langName) =>
      `इस ब्राउज़र/डिवाइस पर ${langName} बोलने की आवाज़ उपलब्ध नहीं है। ${langName} टेक्स्ट दिखाया जाएगा और आप बोलकर या टाइप करके जारी रख सकते हैं।`,
    noVoiceCloudMissing: (langName) =>
      `इस ब्राउज़र/डिवाइस पर ${langName} TTS आवाज़ उपलब्ध नहीं है और .env में cloud TTS कुंजियाँ (AZURE_SPEECH_KEY + AZURE_SPEECH_REGION या GOOGLE_SPEECH_API_KEY) सेट नहीं हैं। ${langName} टेक्स्ट और वॉइस पहचान सक्रिय हैं।`,
    cloudVoiceLabel: (provider, locale) => `क्लाउड आवाज़: ${provider.toUpperCase()} (${locale})`,
    langNotSupportedRecog: (langName) =>
      `इस ब्राउज़र में ${langName} के लिए वॉइस पहचान समर्थित नहीं है। कृपया नीचे अपना उत्तर टाइप करें।`,
    noResults: 'आपके विवरण के अनुसार कोई उपयुक्त योजना नहीं मिली।',
    noResultsHint:
      'अपने उत्तर बदलकर देखें — विशेषकर आय, उम्र, राज्य या सहायता का प्रकार।',
    resultsTitle: 'संभावित उपयुक्त योजनाएँ',
    benefits: 'लाभ',
    eligibility: 'पात्रता मानदंड',
    documents: 'आवश्यक दस्तावेज़',
    apply: 'आवेदन कैसे करें',
    readMore: 'और पढ़ें',
    listen: 'विवरण सुनें',
    replayMessageAria: 'AI का वॉइस संदेश दोबारा सुनें',
    backToResults: 'परिणामों पर वापस जाएँ',
    officialSource: 'आधिकारिक स्रोत',
    verification: 'सत्यापन स्थिति',
    needsVerification: 'सत्यापन आवश्यक — आधिकारिक विभाग से पुष्टि करें',
    verified: 'आधिकारिक स्रोत से सत्यापित',
    lastVerified: 'अंतिम सत्यापन',
    disclaimer:
      'Schemify एक स्वतंत्र जानकारी और मार्गदर्शन प्रोटोटाइप है। यह कोई सरकारी वेबसाइट या प्राधिकरण नहीं है। योजना की जानकारी आधिकारिक विभाग से सत्यापित करें। अंतिम पात्रता और स्वीकृति संबंधित सरकारी विभाग द्वारा तय की जाती है।',
    importantNotice: 'महत्वपूर्ण सूचना',
    intentPreviewTitle: 'मैं इन क्षेत्रों में मदद कर सकता हूँ',
    govCentral: 'केंद्र',
    govState: 'राज्य',
    offlineApplyLabel: 'ऑफ़लाइन आवेदन',
    profileSummary: 'आपके विवरण का सारांश:',
    name: 'नाम',
    age: 'उम्र',
    state: 'राज्य / ज़िला',
    occupation: 'व्यवसाय',
    income: 'वार्षिक पारिवारिक आय',
    land: 'खेती योग्य ज़मीन',
    yesShort: 'हाँ',
    noShort: 'नहीं',
    notProvided: 'प्रदान नहीं किया गया',
    restart: 'फिर से शुरू करें',
    changeLanguage: 'भाषा बदलें',
    progress: 'प्रोफ़ाइल पूर्णता',
    step: 'चरण',
    intentOptions: {
      farmer: 'किसान सहायता',
      education: 'शिक्षा और छात्रवृत्ति',
      women: 'महिला एवं बाल कल्याण',
      employment: 'रोज़गार और कौशल विकास',
      housing: 'आवास',
      health: 'स्वास्थ्य एवं सामाजिक सुरक्षा',
      financial: 'वित्तीय सहायता',
      other: 'अन्य सरकारी लाभ',
    },
    matchReason: 'यह क्यों दिखाया गया',
    potentialEligibilityNote:
      'दी गई जानकारी के आधार पर यह योजना आपके लिए उपयुक्त हो सकती है। अंतिम पात्रता आधिकारिक विभाग द्वारा तय की जाती है।',
    matchedSchemesCount: (n) => `${n} संभावित उपयुक्त योजना${n === 1 ? '' : 'एँ'} मिलीं`,
    autoListenHint: 'उत्तर देने के लिए तैयार होने पर माइक बटन दबाएँ, या नीचे टाइप करें। बीच में रोकने के लिए "बोलना रोकें" दबाएँ।',
    changeLanguageWarning: 'भाषा बदलने से बातचीत फिर से शुरू होगी। क्या जारी रखें?',
    proceed: 'आगे बढ़ें',
    cancel: 'रद्द करें',
    confirmClear: 'क्या सभी बातचीत और प्रोफ़ाइल डेटा मिटा दें? इसे वापस नहीं लाया जा सकता।',
    audioMuted: 'आवाज़ बंद है — सुनने के लिए "आवाज़ चालू करें" दबाएँ।',
    listeningError: 'ठीक से सुनाई नहीं दिया। कृपया फिर बोलें या नीचे टाइप करें।',
    transcriptEmpty: 'कुछ सुनाई नहीं दिया। कृपया माइक दबाकर स्पष्ट बोलें या नीचे टाइप करें।',
    restartingCollection: 'ठीक है, आइए फिर से शुरू करें।',
    goingBackPrefix: 'पिछले सवाल पर जा रहे हैं: ',
    confirmClarify: 'योजनाएँ देखने के लिए "हाँ" और फिर से शुरू करने के लिए "नहीं" बोलें या टाइप करें।',
    speechRecogLabel: 'वॉइस पहचान',
    speechRecogSupported: (code) => `तैयार (${code})`,
    speechRecogUnsupportedShort: 'इस ब्राउज़र में समर्थित नहीं',
    voiceAvailableLabel: (voiceName) => `आवाज़: ${voiceName}`,
    languageSwitchedNotice: (langName) => `भाषा बदलकर ${langName} कर दी गई है।`,
    languageNames: {
      ta: 'तमिल',
      en: 'अंग्रेज़ी',
      ml: 'मलयालम',
      hi: 'हिन्दी',
      te: 'तेलुगु',
    },
  },
  te: {
    appName: 'Schemify',
    tagline: 'వాయిస్ ద్వారా ప్రభుత్వ సంక్షేమ పథకాలను కనుగొనండి',
    privacyBadge: 'ప్రైవేట్ సెషన్ — డేటా సేవ్ చేయబడదు',
    startVoice: 'వాయిస్ సంభాషణ ప్రారంభించండి',
    startVoiceHint: 'రెండు-వైపులా వాయిస్ కోసం ఒకసారి నొక్కండి. మీరు ఎప్పుడైనా టైప్ కూడా చేయవచ్చు.',
    typingMode: 'టైపింగ్ మోడ్',
    voiceMode: 'వాయిస్ మోడ్',
    greeting: 'నమస్కారం! Schemify కి స్వాగతం.',
    intro:
      'మీ అవసరాలకు తగిన ప్రభుత్వ సంక్షేమ పథకాలను కనుగొనడంలో నేను సహాయపడతాను. కొన్ని సులభమైన ప్రశ్నలకు సమాధానం ఇవ్వండి.',
    askIntent:
      'మీకు ఏ రకమైన ప్రభుత్వ సహాయం కావాలి? మీరు ఇలా చెప్పవచ్చు: రైతు సహాయం, విద్య, మహిళా మరియు శిశు సంక్షేమం, ఉపాధి, గృహ నిర్మాణం, ఆరోగ్యం, ఆర్థిక సహాయం, లేదా ఇతర పథకాలు.',
    askName: 'మీ పేరు ఏమిటి? కావాలంటే దీనిని వదిలేయవచ్చు.',
    askAge: 'మీ వయస్సు ఎంత?',
    askState: 'మీరు ఏ రాష్ట్రం మరియు జిల్లాలో నివసిస్తున్నారు? ఉదా: ఆంధ్రప్రదేశ్, గుంటూరు లేదా తెలంగాణ, హైదరాబాద్.',
    askOccupation: 'మీ వృత్తి ఏమిటి? ఉదా: రైతు, విద్యార్థి, రోజువారీ కూలీ, గృహిణి.',
    askIncome: 'మీ కుటుంబ వార్షిక ఆదాయం సుమారు ఎన్ని రూపాయలు? అంచనాగా చెప్పవచ్చు.',
    askLand: 'మీకు సాగు భూమి ఉందా? అవును లేదా కాదు అని చెప్పండి.',
    askLandAcres: 'మీకు సుమారు ఎన్ని ఎకరాల భూమి ఉంది?',
    askConfirm:
      'ఈ వివరాలు సరైనవేనా? వీటి ఆధారంగా తగిన పథకాలను వెతకమంటారా? అవును లేదా కాదు అని చెప్పండి.',
    yes: 'అవును',
    no: 'కాదు',
    correct: 'సరైనదే, పథకాలు వెతకండి',
    skip: 'వదిలేయండి',
    repeat: 'AI వాయిస్ మళ్ళీ వినండి',
    back: 'వెనుకకు',
    mute: 'వాయిస్ మ్యూట్ చేయండి',
    unmute: 'వాయిస్ ఆన్ చేయండి',
    stopSpeaking: 'మాట్లాడటం ఆపండి',
    stopListening: 'మైక్ ఆపండి',
    startListening: 'మైక్ ప్రారంభించండి',
    endConversation: 'సంభాషణ ముగించండి',
    clearData: 'నా డేటా క్లియర్ చేయండి',
    send: 'పంపండి',
    typePlaceholder: 'మీ సమాధానం ఇక్కడ టైప్ చేయండి…',
    listening: 'మీ గొంతు వింటోంది…',
    speaking: 'AI మాట్లాడుతోంది…',
    replaying: 'AI వాయిస్ మళ్ళీ ప్లే చేస్తోంది…',
    speechFinished: 'మాట్లాడటం పూర్తయింది — మైక్ లేదా మళ్ళీ వినండి నొక్కండి',
    speechStopped: 'వాయిస్ ఆపబడింది',
    voiceUnavailableShort: 'వాయిస్ అందుబాటులో లేదు — టెక్స్ట్ & మైక్ సిద్ధం',
    userSpeaking: 'మీరు మాట్లాడుతున్నారు…',
    processingAnswer: 'మీ సమాధానాన్ని ప్రాసెస్ చేస్తున్నాను…',
    idle: 'సిద్ధం — మాట్లాడటానికి మైక్ నొక్కండి లేదా క్రింద టైప్ చేయండి',
    thinking: 'ఆలోచిస్తున్నాను…',
    voiceUnsupported:
      'మీ బ్రౌజర్ వాయిస్ గుర్తింపుకు మద్దతు ఇవ్వదు. మీరు క్రింద ఉన్న టెక్స్ట్ బాక్స్ ద్వారా కొనసాగవచ్చు.',
    micDenied:
      'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి బ్రౌజర్ సెట్టింగ్‌లలో అనుమతి ఇవ్వండి లేదా క్రింద టైప్ చేయండి.',
    micError: 'మైక్రోఫోన్‌ను యాక్సెస్ చేయలేకపోయాము. దయచేసి మళ్ళీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    micNotFound:
      'ఈ పరికరంలో మైక్రోఫోన్ కనుగొనబడలేదు. దయచేసి మైక్రోఫోన్ కనెక్ట్ చేయండి లేదా క్రింద టైప్ చేయండి.',
    noVoiceTa: 'ఈ పరికరంలో తమిళ వాయిస్ అందుబాటులో లేదు. తమిళ టెక్స్ట్ చూపబడుతుంది.',
    noVoiceEn: 'ఈ పరికరంలో ఇంగ్లీష్ వాయిస్ అందుబాటులో లేదు. టెక్స్ట్ చూపబడుతుంది.',
    noVoiceForLang: (langName) =>
      `ఈ బ్రౌజర్/పరికరంలో ${langName} మాట్లాడే వాయిస్ అందుబాటులో లేదు. ${langName} టెక్స్ట్ చూపబడుతుంది; మీరు వాయిస్ ఇన్‌పుట్ లేదా టైపింగ్ ద్వారా కొనసాగవచ్చు.`,
    noVoiceCloudMissing: (langName) =>
      `ఈ బ్రౌజర్/పరికరంలో ${langName} TTS వాయిస్ లేదు మరియు .env లో cloud TTS కీలు (AZURE_SPEECH_KEY + AZURE_SPEECH_REGION లేదా GOOGLE_SPEECH_API_KEY) సెట్ చేయబడలేదు. ${langName} టెక్స్ట్ మరియు వాయిస్ గుర్తింపు పనిచేస్తాయి.`,
    cloudVoiceLabel: (provider, locale) => `క్లౌడ్ వాయిస్: ${provider.toUpperCase()} (${locale})`,
    langNotSupportedRecog: (langName) =>
      `ఈ బ్రౌజర్‌లో ${langName} వాయిస్ గుర్తింపుకు మద్దతు లేదు. దయచేసి క్రింద మీ సమాధానం టైప్ చేయండి.`,
    noResults: 'మీ వివరాలకు తగిన పథకాలు ఏవీ కనుగొనబడలేదు.',
    noResultsHint:
      'సమాధానాలను మార్చి ప్రయత్నించండి — ముఖ్యంగా ఆదాయం, వయస్సు, రాష్ట్రం లేదా సహాయ రకం.',
    resultsTitle: 'సరిపోయే అవకాశం ఉన్న పథకాలు',
    benefits: 'ప్రయోజనాలు',
    eligibility: 'అర్హత ప్రమాణాలు',
    documents: 'అవసరమైన పత్రాలు',
    apply: 'దరఖాస్తు చేసే విధానం',
    readMore: 'మరింత చదవండి',
    listen: 'వివరణ వినండి',
    replayMessageAria: 'AI వాయిస్ సందేశాన్ని మళ్ళీ వినండి',
    backToResults: 'ఫలితాలకు తిరిగి వెళ్ళండి',
    officialSource: 'అధికారిక మూలం',
    verification: 'ధృవీకరణ స్థితి',
    needsVerification: 'ధృవీకరణ అవసరం — అధికారిక శాఖతో నిర్ధారించుకోండి',
    verified: 'అధికారిక మూలం ద్వారా ధృవీకరించబడింది',
    lastVerified: 'చివరిగా ధృవీకరించిన తేదీ',
    disclaimer:
      'Schemify ఒక స్వతంత్ర సమాచార మరియు మార్గదర్శక నమూనా. ఇది ప్రభుత్వ వెబ్‌సైట్ లేదా అధికారం కాదు. పథకం సమాచారాన్ని అధికారిక శాఖతో ధృవీకరించండి. తుది అర్హత మరియు ఆమోదం సంబంధిత ప్రభుత్వ అధికారులచే నిర్ణయించబడుతుంది.',
    importantNotice: 'ముఖ్య గమనిక',
    intentPreviewTitle: 'ఈ విభాగాలలో నేను సహాయపడగలను',
    govCentral: 'కేంద్రం',
    govState: 'రాష్ట్రం',
    offlineApplyLabel: 'ఆఫ్‌లైన్ దరఖాస్తు',
    profileSummary: 'మీ వివరాల సారాంశం:',
    name: 'పేరు',
    age: 'వయస్సు',
    state: 'రాష్ట్రం / జిల్లా',
    occupation: 'వృత్తి',
    income: 'వార్షిక కుటుంబ ఆదాయం',
    land: 'సాగు భూమి',
    yesShort: 'అవును',
    noShort: 'కాదు',
    notProvided: 'అందించబడలేదు',
    restart: 'మళ్ళీ ప్రారంభించండి',
    changeLanguage: 'భాష మార్చండి',
    progress: 'ప్రొఫైల్ పూర్తి',
    step: 'దశ',
    intentOptions: {
      farmer: 'రైతు సహాయం',
      education: 'విద్య మరియు స్కాలర్‌షిప్‌లు',
      women: 'మహిళా & శిశు సంక్షేమం',
      employment: 'ఉపాధి & నైపుణ్య అభివృద్ధి',
      housing: 'గృహ నిర్మాణం',
      health: 'ఆరోగ్యం & సామాజిక భద్రత',
      financial: 'ఆర్థిక సహాయం',
      other: 'ఇతర ప్రభుత్వ ప్రయోజనాలు',
    },
    matchReason: 'ఇది ఎందుకు కనిపించింది',
    potentialEligibilityNote:
      'మీరు అందించిన సమాచారం ఆధారంగా ఈ పథకం మీకు సరిపోవచ్చు. తుది అర్హతను అధికారిక శాఖ నిర్ణయిస్తుంది.',
    matchedSchemesCount: (n) => `${n} సరిపోయే అవకాశం ఉన్న పథక${n === 1 ? 'ం' : 'ాలు'} కనుగొనబడ్డాయి`,
    autoListenHint: 'సమాధానం చెప్పడానికి సిద్ధంగా ఉన్నప్పుడు మైక్ బటన్ నొక్కండి, లేదా క్రింద టైప్ చేయండి. మధ్యలో ఆపడానికి "మాట్లాడటం ఆపండి" నొక్కండి.',
    changeLanguageWarning: 'భాష మారిస్తే సంభాషణ మళ్ళీ ప్రారంభమవుతుంది. కొనసాగించాలా?',
    proceed: 'కొనసాగించు',
    cancel: 'రద్దు చేయండి',
    confirmClear: 'అన్ని సంభాషణ మరియు ప్రొఫైల్ వివరాలను క్లియర్ చేయాలా? దీనిని వెనక్కి తీసుకురాలేరు.',
    audioMuted: 'ఆడియో మ్యూట్‌లో ఉంది — వినడానికి "వాయిస్ ఆన్ చేయండి" నొక్కండి.',
    listeningError: 'సరిగ్గా వినిపించలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి లేదా క్రింద టైప్ చేయండి.',
    transcriptEmpty: 'ఏమీ వినిపించలేదు. దయచేసి మైక్ నొక్కి స్పష్టంగా మాట్లాడండి లేదా క్రింద టైప్ చేయండి.',
    restartingCollection: 'సరే, మళ్ళీ ప్రారంభిద్దాం.',
    goingBackPrefix: 'మునుపటి ప్రశ్నకు వెళ్తున్నాము: ',
    confirmClarify: 'పథకాలను చూడటానికి "అవును" అని, మళ్ళీ ప్రారంభించడానికి "కాదు" అని చెప్పండి లేదా టైప్ చేయండి.',
    speechRecogLabel: 'వాయిస్ గుర్తింపు',
    speechRecogSupported: (code) => `సిద్ధం (${code})`,
    speechRecogUnsupportedShort: 'ఈ బ్రౌజర్‌లో మద్దతు లేదు',
    voiceAvailableLabel: (voiceName) => `వాయిస్: ${voiceName}`,
    languageSwitchedNotice: (langName) => `భాష ${langName} కి మార్చబడింది.`,
    languageNames: {
      ta: 'తమిళం',
      en: 'ఇంగ్లీష్',
      ml: 'మలయాళం',
      hi: 'హిందీ',
      te: 'తెలుగు',
    },
  },
};
