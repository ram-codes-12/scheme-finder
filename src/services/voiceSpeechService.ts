import { LanguageCode } from '../types';

// Speech Recognition Types for Browser Compatibility
export interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}

export type VoiceState = 'idle' | 'requesting' | 'listening' | 'processing' | 'error';

export interface VoiceServiceCallbacks {
  onStateChange: (state: VoiceState) => void;
  onTranscript: (transcript: string, isFinal: boolean) => void;
  onError: (errorMessage: string, isPermissionError?: boolean) => void;
  onEnd: () => void;
}

const LANGUAGE_SPEECH_MAP: Record<LanguageCode, { stt: string; tts: string; fallbackTts: string }> = {
  en: { stt: 'en-IN', tts: 'en-IN', fallbackTts: 'en-US' },
  hi: { stt: 'hi-IN', tts: 'hi-IN', fallbackTts: 'hi' },
  mr: { stt: 'mr-IN', tts: 'mr-IN', fallbackTts: 'mr' },
  gu: { stt: 'gu-IN', tts: 'gu-IN', fallbackTts: 'gu' },
  bn: { stt: 'bn-IN', tts: 'bn-IN', fallbackTts: 'bn' },
  ta: { stt: 'ta-IN', tts: 'ta-IN', fallbackTts: 'ta' },
  te: { stt: 'te-IN', tts: 'te-IN', fallbackTts: 'te' },
  kn: { stt: 'kn-IN', tts: 'kn-IN', fallbackTts: 'kn' }
};

class VoiceSpeechManager {
  private recognition: any = null;
  private isListening: boolean = false;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private currentSpeakingId: string | null = null;

  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  public isSpeechSynthesisSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  public async startListening(
    language: LanguageCode,
    callbacks: VoiceServiceCallbacks
  ): Promise<boolean> {
    if (!this.isSpeechRecognitionSupported()) {
      callbacks.onError('Voice recognition is not supported in this browser. Please use Chrome/Edge or type your query.');
      callbacks.onStateChange('error');
      return false;
    }

    // Stop any ongoing speech or recognition
    this.stopListening();
    this.stopSpeaking();

    try {
      callbacks.onStateChange('requesting');

      // Check / request mic permission explicitly
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          // Stop stream tracks immediately so speech recognition can use the hardware
          stream.getTracks().forEach(track => track.stop());
        } catch (permErr: any) {
          console.warn('Microphone permission request rejected:', permErr);
          callbacks.onError(
            'Microphone access was denied. Please allow microphone permissions in your browser address bar to use voice input.',
            true
          );
          callbacks.onStateChange('error');
          return false;
        }
      }

      const SpeechRecognitionConstructor =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      const recognition = new SpeechRecognitionConstructor();
      this.recognition = recognition;

      const langConfig = LANGUAGE_SPEECH_MAP[language] || LANGUAGE_SPEECH_MAP.en;
      recognition.lang = langConfig.stt;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        this.isListening = true;
        callbacks.onStateChange('listening');
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          const transcriptPiece = result[0]?.transcript || '';
          if (result.isFinal) {
            finalTranscript += transcriptPiece;
          } else {
            interimTranscript += transcriptPiece;
          }
        }

        if (finalTranscript) {
          callbacks.onTranscript(finalTranscript.trim(), true);
          callbacks.onStateChange('processing');
        } else if (interimTranscript) {
          callbacks.onTranscript(interimTranscript.trim(), false);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error event:', event.error);
        this.isListening = false;
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          callbacks.onError('Microphone permission denied. Please allow mic access in your browser settings.', true);
        } else if (event.error === 'no-speech') {
          callbacks.onError('No speech detected. Please speak clearly into the microphone.');
        } else if (event.error === 'network') {
          callbacks.onError('Voice network recognition timed out. Please try again or type below.');
        } else {
          callbacks.onError(`Voice input notice: ${event.error || 'Please speak again.'}`);
        }
        callbacks.onStateChange('error');
      };

      recognition.onend = () => {
        this.isListening = false;
        callbacks.onEnd();
      };

      recognition.start();
      return true;
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      callbacks.onError('Unable to start microphone. Please try again.');
      callbacks.onStateChange('error');
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (e) {
        // ignore
      }
      this.recognition = null;
    }
    this.isListening = false;
  }

  public speak(
    text: string,
    language: LanguageCode,
    messageId: string,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void
  ): boolean {
    if (!this.isSpeechSynthesisSupported()) return false;

    // Toggle off if already speaking this message
    if (this.currentSpeakingId === messageId) {
      this.stopSpeaking();
      return false;
    }

    this.stopSpeaking();

    try {
      // Clean markdown tags, bold symbols, emojis for natural speech
      const cleaned = text
        .replace(/[*_#`[\]()]/g, ' ')
        .replace(/[•🥇🥈🥉✅❌📋💰📄📌⚠️]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (!cleaned) return false;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      this.activeUtterance = utterance;
      this.currentSpeakingId = messageId;

      const langConfig = LANGUAGE_SPEECH_MAP[language] || LANGUAGE_SPEECH_MAP.en;
      utterance.lang = langConfig.tts;
      utterance.rate = 0.95; // Slightly measured rate for clear comprehension
      utterance.pitch = 1.0;

      // Select matching voice if available
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const matchedVoice = voices.find(v => 
          v.lang.toLowerCase().replace('_', '-') === langConfig.tts.toLowerCase() ||
          v.lang.toLowerCase().startsWith(language)
        );
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
      }

      utterance.onstart = () => {
        if (onStart) onStart();
      };

      utterance.onend = () => {
        this.currentSpeakingId = null;
        this.activeUtterance = null;
        if (onEnd) onEnd();
      };

      utterance.onerror = (err) => {
        console.warn('Speech synthesis error:', err);
        this.currentSpeakingId = null;
        this.activeUtterance = null;
        if (onError) onError(err);
      };

      window.speechSynthesis.speak(utterance);
      return true;
    } catch (err) {
      console.error('Speech synthesis failure:', err);
      this.currentSpeakingId = null;
      return false;
    }
  }

  public stopSpeaking(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.currentSpeakingId = null;
    this.activeUtterance = null;
  }

  public getCurrentSpeakingId(): string | null {
    return this.currentSpeakingId;
  }
}

export const voiceSpeechService = new VoiceSpeechManager();
