import type { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  speechLocale: string;
  ttsLocale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', speechLocale: 'ta-IN', ttsLocale: 'ta-IN' },
  { code: 'tanglish', label: 'Tanglish', nativeLabel: 'Tanglish', speechLocale: 'en-IN', ttsLocale: 'en-IN' },
  { code: 'en', label: 'English', nativeLabel: 'English', speechLocale: 'en-IN', ttsLocale: 'en-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLocale: 'hi-IN', ttsLocale: 'hi-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', speechLocale: 'te-IN', ttsLocale: 'te-IN' },
];

export const PRIMARY_GREETING = 'வணக்கம்! எங்கே போகணும்? சொல்லுங்க, வழி காட்டுறேன்.';

export const UI_COPY: Record<
  LanguageCode,
  {
    subtitle: string;
    tapToSpeak: string;
    listening: string;
    processing: string;
    speaking: string;
    useLocation: string;
    orTypePlaceholder: string;
    findRoute: string;
    confirmQuestion: string;
    confirmBtn: string;
    editBtn: string;
    fromLabel: string;
    toLabel: string;
    arrivalLabel: string;
    flexibleArrival: string;
    demoBanner: string;
    startVoiceGuidance: string;
    repeatBtn: string;
    nextStepBtn: string;
    pauseBtn: string;
    resumeBtn: string;
    stopBtn: string;
    followUpTitle: string;
    followUpPlaceholder: string;
    planAnother: string;
  }
> = {
  ta: {
    subtitle: 'பேசுங்கள் — அருகிலுள்ள பேருந்து நிறுத்தம், வழித்தடம் மற்றும் நடை வழிகாட்டலைப் பெறுங்கள்.',
    tapToSpeak: 'பேசத் தட்டவும்',
    listening: 'கேட்டுக்கொண்டிருக்கிறேன்...',
    processing: 'உங்கள் பயணத்தை ஆராய்கிறேன்...',
    speaking: 'வழி சொல்கிறேன்...',
    useLocation: 'தற்போதைய இடத்தைப் பயன்படுத்து',
    orTypePlaceholder: 'உதாரணம்: சத்தியமங்கலம் இருந்து BIT போகணும்...',
    findRoute: 'வழியைக் காட்டு',
    confirmQuestion: 'இந்தப் பயணம் சரியா?',
    confirmBtn: 'உறுதி செய்',
    editBtn: 'திருத்து',
    fromLabel: 'புறப்படும் இடம்',
    toLabel: 'சேரும் இடம்',
    arrivalLabel: 'சேரும் நேரம்',
    flexibleArrival: 'அடுத்த கிடைக்கும் பேருந்து',
    demoBanner: 'DEMO DATA ONLY — மாதிரி பேருந்து வழித்தடங்கள் மற்றும் நேரங்கள். நேரடி பேருந்து நேரம் இல்லை.',
    startVoiceGuidance: 'குரல் வழிகாட்டலைத் தொடங்கு',
    repeatBtn: 'மீண்டும் சொல்',
    nextStepBtn: 'அடுத்த படி',
    pauseBtn: 'இடைநிறுத்து',
    resumeBtn: 'தொடர்',
    stopBtn: 'நிறுத்து',
    followUpTitle: 'இந்த வழித்தடத்தைப் பற்றி கேளுங்கள்',
    followUpPlaceholder: 'எ.கா: எவ்வளவு நேரம் ஆகும்? / பஸ் மிஸ் ஆனா என்ன பண்றது?',
    planAnother: 'புதிய பயணம்',
  },
  tanglish: {
    subtitle: 'Ungaluku enga poganum nu sollunga — bus stop, boarding, transfer ellam voice la solren.',
    tapToSpeak: 'Speak panna tap pannunga',
    listening: 'Ketkiren... Sollunga',
    processing: 'Route check panren...',
    speaking: 'Directions solren...',
    useLocation: 'Current Location Use Pannunga',
    orTypePlaceholder: 'Type pannunga: Sathyamangalam la irundhu BIT ku 9 AM kulla poganum',
    findRoute: 'Route Kaanbi',
    confirmQuestion: 'Is this journey correct? (Indha payanam sariya?)',
    confirmBtn: 'Confirm',
    editBtn: 'Edit',
    fromLabel: 'From',
    toLabel: 'To',
    arrivalLabel: 'Arrival',
    flexibleArrival: 'Next available demo bus',
    demoBanner: 'DEMO DATA ONLY — Illustrative stops & sample timings. Not live TNSTC bus tracking.',
    startVoiceGuidance: 'Start Voice Directions',
    repeatBtn: 'Repeat',
    nextStepBtn: 'Next step',
    pauseBtn: 'Pause',
    resumeBtn: 'Resume',
    stopBtn: 'Stop',
    followUpTitle: 'Ask about this route',
    followUpPlaceholder: 'Ask: "How long will it take?" or "Bus miss aana enna panradhu?"',
    planAnother: 'New Journey',
  },
  en: {
    subtitle: 'Speak naturally to get bus stops, boarding guidance, transfers, and walking directions.',
    tapToSpeak: 'Tap to Speak',
    listening: 'Listening...',
    processing: 'Understanding your journey...',
    speaking: 'Speaking directions...',
    useLocation: 'Use Current Location',
    orTypePlaceholder: 'Or type: Sathyamangalam to BIT before 9 AM',
    findRoute: 'Find Route',
    confirmQuestion: 'Is this journey correct?',
    confirmBtn: 'Confirm',
    editBtn: 'Edit',
    fromLabel: 'From',
    toLabel: 'To',
    arrivalLabel: 'Arrival',
    flexibleArrival: 'Next available demo bus',
    demoBanner: 'DEMO DATA ONLY — Illustrative local routes & sample windows. Not live bus tracking.',
    startVoiceGuidance: 'Speak Directions',
    repeatBtn: 'Repeat',
    nextStepBtn: 'Next step',
    pauseBtn: 'Pause',
    resumeBtn: 'Resume',
    stopBtn: 'Stop',
    followUpTitle: 'Ask a follow-up question',
    followUpPlaceholder: 'Ask: "How long will it take?" or "Where should I get down?"',
    planAnother: 'New Journey',
  },
  hi: {
    subtitle: 'बोलकर अपने बस स्टॉप, बोर्डिंग निर्देश और पैदल मार्ग की जानकारी पाएं।',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listening: 'सुन रहा हूँ...',
    processing: 'आपकी यात्रा समझ रहा हूँ...',
    speaking: 'दिशा-निर्देश बोल रहा हूँ...',
    useLocation: 'वर्तमान स्थान उपयोग करें',
    orTypePlaceholder: 'लिखें: सत्यमंगलम से BIT 9 बजे से पहले जाना है',
    findRoute: 'मार्ग खोजें',
    confirmQuestion: 'क्या यह यात्रा सही है?',
    confirmBtn: 'पुष्टि करें',
    editBtn: 'बदलें',
    fromLabel: 'कहाँ से',
    toLabel: 'कहाँ तक',
    arrivalLabel: 'पहुँचने का समय',
    flexibleArrival: 'अगली उपलब्ध डेमो बस',
    demoBanner: 'केवल डेमो डेटा — यह उदाहरण रूट और समय हैं, लाइव बस ट्रैकिंग नहीं।',
    startVoiceGuidance: 'आवाज़ में दिशा सुनें',
    repeatBtn: 'दोहराएं',
    nextStepBtn: 'अगला कदम',
    pauseBtn: 'रोकें',
    resumeBtn: 'जारी रखें',
    stopBtn: 'बंद करें',
    followUpTitle: 'इस मार्ग के बारे में पूछें',
    followUpPlaceholder: 'पूछें: कितना समय लगेगा? / बस छूट जाए तो क्या करें?',
    planAnother: 'नई यात्रा',
  },
  te: {
    subtitle: 'మాట్లాడి మీ బస్ స్టాప్, బోర్డింగ్ సూచనలు మరియు నడక మార్గాన్ని తెలుసుకోండి.',
    tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
    listening: 'వింటున్నాను...',
    processing: 'మీ ప్రయాణాన్ని పరిశీలిస్తున్నాను...',
    speaking: 'సూచనలు చెబుతున్నాను...',
    useLocation: 'ప్రస్తుత స్థానం ఉపయోగించండి',
    orTypePlaceholder: 'టైప్ చేయండి: సత్యమంగళం నుండి BIT కి 9 AM లోపు వెళ్ళాలి',
    findRoute: 'మార్గం చూపించు',
    confirmQuestion: 'ఈ ప్రయాణం సరైనదేనా?',
    confirmBtn: 'నిర్ధారించు',
    editBtn: 'మార్చు',
    fromLabel: 'ఎక్కడి నుండి',
    toLabel: 'ఎక్కడికి',
    arrivalLabel: 'చేరాల్సిన సమయం',
    flexibleArrival: 'తదుపరి డెమో బస్సు',
    demoBanner: 'డెమో డేటా మాత్రమే — ఇవి నమూనా మార్గాలు మరియు సమయాలు; లైవ్ బస్సు ట్రాకింగ్ కాదు.',
    startVoiceGuidance: 'వాయిస్ సూచనలు ప్రారంభించు',
    repeatBtn: 'మళ్లీ చెప్పు',
    nextStepBtn: 'తదుపరి దశ',
    pauseBtn: 'ఆపు',
    resumeBtn: 'కొనసాగించు',
    stopBtn: 'నిలిపివేయి',
    followUpTitle: 'ఈ మార్గం గురించి అడగండి',
    followUpPlaceholder: 'అడగండి: ఎంత సమయం పడుతుంది? / ఎక్కడ దిగాలి?',
    planAnother: 'కొత్త ప్రయాణం',
  },
};

export const SAMPLE_UTTERANCES: Array<{ label: string; text: string; language: LanguageCode }> = [
  {
    label: 'Tanglish (BIT before 9 AM)',
    text: 'Sathyamangalam la irundhu BIT ku 9 AM kulla poganum.',
    language: 'tanglish',
  },
  {
    label: 'Short alias (Sathy → BIT)',
    text: 'Sathy la irundhu BIT ku poganum.',
    language: 'tanglish',
  },
  {
    label: 'Tamil (Ambiguous College)',
    text: 'நான் சத்தியமங்கலத்திலிருந்து கல்லூரிக்கு போகணும்.',
    language: 'ta',
  },
  {
    label: 'English (Ambiguous Hospital)',
    text: 'I need to reach the hospital before 10 AM.',
    language: 'en',
  },
];
