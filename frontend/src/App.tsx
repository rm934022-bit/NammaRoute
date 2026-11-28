import { useEffect, useState } from 'react';
import { ConfirmJourneyCard } from './components/ConfirmJourneyCard';
import { FollowUpPanel } from './components/FollowUpPanel';
import { Header } from './components/Header';
import { RouteResultsView } from './components/RouteResultsView';
import { TranscriptReviewCard } from './components/TranscriptReviewCard';
import { WelcomeView } from './components/WelcomeView';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { PRIMARY_GREETING, UI_COPY } from './i18n/translations';
import {
  fetchNearestStop,
  fetchRoutes,
  fetchStops,
  parseJourney,
  sendFollowUp,
} from './services/api';
import type {
  ChatTurn,
  LanguageCode,
  ParsedJourney,
  Place,
  RouteRecommendation,
} from './types';

type FlowStep = 'welcome' | 'review' | 'confirm' | 'routes';

const DEFAULT_QUICK_REPLIES = [
  'How long will it take?',
  'Bus miss aana enna panradhu?',
  'Tamil la sollunga.',
  'Where should I get down?',
];

export function App() {
  const [language, setLanguage] = useState<LanguageCode>('tanglish');
  const [step, setStep] = useState<FlowStep>('welcome');
  const [places, setPlaces] = useState<Place[]>([]);

  const [textInput, setTextInput] = useState('');
  const [transcript, setTranscript] = useState('');
  const [speechConfidence, setSpeechConfidence] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [detectedOrigin, setDetectedOrigin] = useState<Place | null>(null);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const [parsed, setParsed] = useState<ParsedJourney | null>(null);
  const [confirmedOrigin, setConfirmedOrigin] = useState<Place | null>(null);
  const [confirmedDest, setConfirmedDest] = useState<Place | null>(null);
  const [confirmedArrival, setConfirmedArrival] = useState<string | null>(null);
  const [confirmedArrivalMins, setConfirmedArrivalMins] = useState<number | null>(null);

  const [routes, setRoutes] = useState<RouteRecommendation[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [loadingRoutes, setLoadingRoutes] = useState(false);

  const [chatTurns, setChatTurns] = useState<ChatTurn[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>(DEFAULT_QUICK_REPLIES);
  const [isAskingFollowUp, setIsAskingFollowUp] = useState(false);
  const [listeningTarget, setListeningTarget] = useState<'main' | 'followup'>('main');

  const stt = useSpeechRecognition();
  const tts = useSpeechSynthesis();

  useEffect(() => {
    fetchStops()
      .then((res) => setPlaces(res.places))
      .catch(() => {
        // Handled gracefully if backend restarts momentarily
      });
  }, []);

  const runParse = async (
    rawText: string,
    langOverride?: LanguageCode,
    confidence: number | null = null,
    fallbackOrigin?: Place | null,
  ) => {
    const activeLang = langOverride ?? language;
    if (langOverride) setLanguage(langOverride);

    setTranscript(rawText);
    setSpeechConfidence(confidence);
    setIsProcessing(true);
    setApiError(null);

    try {
      const result = await parseJourney({
        transcript: rawText,
        language: activeLang,
        fallbackOriginId: (fallbackOrigin ?? detectedOrigin)?.id ?? null,
        speechConfidence: confidence,
      });
      setParsed(result);

      if (result.needsClarification) {
        setStep('review');
        const promptText = result.clarificationPrompt?.[activeLang] ?? result.clarificationPrompt?.en;
        if (promptText) {
          tts.speakText(promptText, activeLang);
        }
      } else if (result.origin && result.destination) {
        setConfirmedOrigin(result.origin);
        setConfirmedDest(result.destination);
        setConfirmedArrival(result.arrivalTime);
        setConfirmedArrivalMins(result.arrivalMinutesFromMidnight);
        setStep('confirm');
      } else {
        setStep('review');
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Could not process journey.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMainMicToggle = () => {
    tts.stopSpeech();
    if (stt.isListening) {
      stt.stopListening();
      return;
    }
    setListeningTarget('main');
    stt.startListening(language, (finalText, conf) => {
      void runParse(finalText, undefined, conf);
    });
  };

  const handleUseLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationNote('Geolocation is not supported in this browser. Using Sathyamangalam Bus Stand as demo starting stop.');
      const sathy = places.find((p) => p.id === 'sathyamangalam') ?? null;
      setDetectedOrigin(sathy);
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetchNearestStop(pos.coords.latitude, pos.coords.longitude);
          setDetectedOrigin(res.place);
          setLocationNote(res.demoNote);
        } catch {
          setLocationNote('Could not map coordinates to a demo stop. Please mention your starting stop.');
        } finally {
          setLocationLoading(false);
        }
      },
      () => {
        setLocationLoading(false);
        setLocationNote(
          'Location permission was denied. You can simply say or type your starting bus stop (e.g. "Sathyamangalam la irundhu...").',
        );
      },
      { timeout: 6000 },
    );
  };

  const handleSelectCandidate = (place: Place, role: 'origin' | 'destination') => {
    if (!parsed) return;
    const nextOrigin = role === 'origin' ? place : parsed.origin;
    const nextDest = role === 'destination' ? place : parsed.destination;

    if (nextOrigin && nextDest && nextOrigin.id !== nextDest.id) {
      setConfirmedOrigin(nextOrigin);
      setConfirmedDest(nextDest);
      setConfirmedArrival(parsed.arrivalTime);
      setConfirmedArrivalMins(parsed.arrivalMinutesFromMidnight);
      setStep('confirm');
      return;
    }

    // If still missing the other half, ask for the remaining piece
    const updated: ParsedJourney = {
      ...parsed,
      origin: nextOrigin,
      destination: nextDest,
      clarificationReason: nextOrigin ? 'missing_destination' : 'missing_origin',
      originCandidates: nextOrigin ? [] : places.filter((p) => p.id !== nextDest?.id),
      destinationCandidates: nextDest ? [] : places.filter((p) => p.id !== nextOrigin?.id),
      clarificationPrompt: {
        ta: nextOrigin
          ? `${nextOrigin.canonicalName}-இலிருந்து எங்கே செல்ல வேண்டும்?`
          : 'நீங்கள் எங்கிருந்து புறப்படுகிறீர்கள்?',
        tanglish: nextOrigin
          ? `${nextOrigin.canonicalName} la irundhu enga poganum?`
          : 'Neenga enga irundhu kilambureenga?',
        en: nextOrigin
          ? `Where are you travelling to from ${nextOrigin.canonicalName}?`
          : 'Where are you starting from?',
        hi: nextOrigin
          ? `${nextOrigin.canonicalName} से आपको कहाँ जाना है?`
          : 'आप कहाँ से यात्रा शुरू कर रहे हैं?',
        te: nextOrigin
          ? `${nextOrigin.canonicalName} నుండి మీరు ఎక్కడికి వెళ్లాలి?`
          : 'మీరు ఎక్కడి నుండి బయలుదేరుతున్నారు?',
      },
    };
    setParsed(updated);
  };

  const handleConfirmJourney = async () => {
    if (!confirmedOrigin || !confirmedDest) return;
    setLoadingRoutes(true);
    setApiError(null);
    try {
      const res = await fetchRoutes({
        originId: confirmedOrigin.id,
        destinationId: confirmedDest.id,
        arrivalMinutesFromMidnight: confirmedArrivalMins,
        language,
      });
      setRoutes(res.routes);
      const firstRoute = res.routes[0];
      if (firstRoute) {
        setSelectedRouteId(firstRoute.id);
        setChatTurns([]);
        setQuickReplies(DEFAULT_QUICK_REPLIES);
        setStep('routes');
        const stepTexts = firstRoute.steps.map((s) => s.instruction[language]);
        tts.startGuidance(stepTexts, language, 0);
      } else {
        setSelectedRouteId('');
        setStep('routes');
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to load demo routes.');
    } finally {
      setLoadingRoutes(false);
    }
  };

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? null;

  const handleAskFollowUp = async (question: string) => {
    if (!selectedRoute) return;
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      language,
    };
    setChatTurns((prev) => [...prev, userTurn]);
    setIsAskingFollowUp(true);

    try {
      const res = await sendFollowUp({
        question,
        language,
        route: selectedRoute,
      });
      if (res.switchedLanguage) {
        setLanguage(res.language);
      }
      const assistantTurn: ChatTurn = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: res.answer,
        language: res.language,
      };
      setChatTurns((prev) => [...prev, assistantTurn]);
      setQuickReplies(res.suggestedQuickReplies);
      tts.speakText(res.speakText, res.language);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Could not answer follow-up question.');
    } finally {
      setIsAskingFollowUp(false);
    }
  };

  const handleFollowUpMic = () => {
    tts.stopSpeech();
    if (stt.isListening) {
      stt.stopListening();
      return;
    }
    setListeningTarget('followup');
    stt.startListening(language, (finalText) => {
      void handleAskFollowUp(finalText);
    });
  };

  const handleResetHome = () => {
    tts.stopSpeech();
    stt.stopListening();
    stt.clearError();
    setStep('welcome');
    setParsed(null);
    setRoutes([]);
    setChatTurns([]);
    setApiError(null);
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    if (tts.isSpeaking) {
      tts.stopSpeech();
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] pb-12">
      <Header
        language={language}
        onSelectLanguage={handleLanguageChange}
        onResetHome={handleResetHome}
        showReset={step !== 'welcome'}
        resetLabel={UI_COPY[language].planAnother}
      />

      <main className="mx-auto max-w-3xl space-y-5 px-4 pt-6">
        {apiError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
          >
            {apiError}
          </div>
        )}

        {step === 'welcome' && (
          <WelcomeView
            language={language}
            isListening={stt.isListening && listeningTarget === 'main'}
            isProcessing={isProcessing}
            isSpeaking={tts.isSpeaking}
            micSupported={stt.isSupported}
            permissionDenied={stt.permissionDenied}
            speechError={stt.errorMessage}
            interimTranscript={stt.interimTranscript}
            textInput={textInput}
            onTextInputChange={setTextInput}
            onMicToggle={handleMainMicToggle}
            onSubmitText={(txt, langOverride) => void runParse(txt, langOverride, null)}
            onUseLocation={handleUseLocation}
            locationLoading={locationLoading}
            detectedOrigin={detectedOrigin}
            locationNote={locationNote}
            onSpeakGreeting={() => tts.speakText(PRIMARY_GREETING, 'ta')}
          />
        )}

        {(step === 'review' || step === 'confirm') && (
          <TranscriptReviewCard
            language={language}
            transcript={transcript}
            onTranscriptChange={setTranscript}
            parsed={parsed}
            isListening={stt.isListening && listeningTarget === 'main'}
            isProcessing={isProcessing}
            onReRecord={handleMainMicToggle}
            onReparse={() => void runParse(transcript, undefined, speechConfidence)}
            onSelectCandidate={handleSelectCandidate}
          />
        )}

        {step === 'confirm' && confirmedOrigin && confirmedDest && (
          <ConfirmJourneyCard
            language={language}
            origin={confirmedOrigin}
            destination={confirmedDest}
            arrivalTime={confirmedArrival}
            places={places}
            isLoadingRoutes={loadingRoutes}
            onConfirm={() => void handleConfirmJourney()}
            onUpdateFields={(newOrigin, newDest, newArrival) => {
              setConfirmedOrigin(newOrigin);
              setConfirmedDest(newDest);
              setConfirmedArrival(newArrival);
              setConfirmedArrivalMins(null);
            }}
            onEditTranscript={() => setStep('review')}
          />
        )}

        {step === 'routes' && (
          <>
            <RouteResultsView
              language={language}
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={(route) => {
                setSelectedRouteId(route.id);
                tts.stopSpeech();
              }}
              ttsSupported={tts.ttsSupported}
              isSpeaking={tts.isSpeaking}
              isPaused={tts.isPaused}
              activeStepIndex={tts.activeStepIndex}
              voiceWarning={tts.voiceWarning}
              voiceMode={tts.voiceMode}
              onStartVoiceGuidance={(route) =>
                tts.startGuidance(
                  route.steps.map((s) => s.instruction[language]),
                  language,
                  0,
                )
              }
              onRepeat={tts.repeatCurrent}
              onNextStep={tts.nextStep}
              onPause={tts.pauseSpeech}
              onResume={tts.resumeSpeech}
              onStop={tts.stopSpeech}
            />

            {selectedRoute && (
              <FollowUpPanel
                language={language}
                turns={chatTurns}
                quickReplies={quickReplies}
                isAsking={isAskingFollowUp}
                isListening={stt.isListening && listeningTarget === 'followup'}
                micSupported={stt.isSupported && !stt.permissionDenied}
                onAskQuestion={(q) => void handleAskFollowUp(q)}
                onMicAsk={handleFollowUpMic}
                onSpeakAnswer={(txt, lang) => tts.speakText(txt, lang)}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
