import { useState, useEffect, useRef } from 'react';

// 將所有語音辨識相關的型別定義集中在此檔案
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }

  const SpeechRecognition: {
    prototype: SpeechRecognition;
    new(): SpeechRecognition;
  };

  interface SpeechRecognition extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    onstart: () => void;
    onend: () => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onresult: (event: SpeechRecognitionEvent) => void;
    start: () => void;
    stop: () => void;
  }

  interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
  }

  interface SpeechRecognitionEvent extends Event {
    readonly results: SpeechRecognitionResultList;
  }

  interface SpeechRecognitionResultList {
    readonly [index: number]: SpeechRecognitionResult;
    readonly length: number;
  }

  interface SpeechRecognitionResult {
    readonly [index: number]: SpeechRecognitionAlternative;
    readonly length: number;
    readonly isFinal: boolean;
  }

  interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
  }
}

// 自訂 Hook
export const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('點擊說話');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMessage('瀏覽器不支援語音辨識');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-TW';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setStatusMessage('正在聆聽...');
      setTranscript('...');
    };

    recognition.onend = () => {
      setIsListening(false);
      setStatusMessage('點擊說話');
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      let errorMessage = '發生錯誤';
      if (event.error === 'no-speech') errorMessage = '沒有偵測到語音，請再試一次。';
      else if (event.error === 'audio-capture') errorMessage = '無法取得麥風，請確認權限。';
      else if (event.error === 'not-allowed') errorMessage = '已拒絕麥克風權限。';
      setTranscript(errorMessage);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const currentTranscript = event.results[0][0].transcript;
      setTranscript(`「${currentTranscript}」`);
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = () => {
    if (isListening || !recognitionRef.current) return;
    recognitionRef.current.start();
  };

  return { isListening, transcript, statusMessage, startListening };
};
