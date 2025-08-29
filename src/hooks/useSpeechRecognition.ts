import { useState, useEffect, useRef } from 'react';

// (此處省略了型別定義，以保持簡潔)
declare global {
  interface Window { SpeechRecognition: typeof SpeechRecognition; webkitSpeechRecognition: typeof SpeechRecognition; }
  const SpeechRecognition: { prototype: SpeechRecognition; new(): SpeechRecognition; };
  interface SpeechRecognition extends EventTarget { lang: string; continuous: boolean; interimResults: boolean; onstart: () => void; onend: () => void; onerror: (event: SpeechRecognitionErrorEvent) => void; onresult: (event: SpeechRecognitionEvent) => void; start: () => void; stop: () => void; }
  interface SpeechRecognitionErrorEvent extends Event { readonly error: string; }
  interface SpeechRecognitionEvent extends Event { readonly results: SpeechRecognitionResultList; }
  interface SpeechRecognitionResultList { readonly [index: number]: SpeechRecognitionResult; readonly length: number; }
  interface SpeechRecognitionResult { readonly [index: number]: SpeechRecognitionAlternative; readonly length: number; readonly isFinal: boolean; }
  interface SpeechRecognitionAlternative { readonly transcript: string; readonly confidence: number; }
}

const API_URL = import.meta.env.VITE_API_URL;
const MODEL_NAME = "cwchang/llama3-taide-lx-8b-chat-alpha1:latest";

export const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('點擊說話');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const [ttsQueue, setTtsQueue] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const sentenceBufferRef = useRef<string>('');
  const isGeneratingRef = useRef(isGenerating);
  isGeneratingRef.current = isGenerating;

  // --- 處理 TTS 播放佇列 ---
  useEffect(() => {
    if (ttsQueue.length > 0 && !isSpeaking) {
      const sentenceToSpeak = ttsQueue[0];
      
      if (sentenceToSpeak.trim().length === 0) {
        setTtsQueue(prev => prev.slice(1));
        return;
      }

      // ✨ 更新: 在播放前，將當前句子更新到畫面上
      setTranscript(sentenceToSpeak);

      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(sentenceToSpeak);
      utterance.lang = 'zh-TW';
      utterance.rate = 1.1;

      utterance.onend = () => {
        setIsSpeaking(false);
        setTtsQueue(prev => prev.slice(1)); 
      };
      
      utterance.onerror = (event) => {
        console.error("TTS 播放錯誤:", event);
        setIsSpeaking(false);
        setTtsQueue(prev => prev.slice(1));
      };

      window.speechSynthesis.speak(utterance);
    }
  }, [ttsQueue, isSpeaking]);


  const fetchModelResponse = async (prompt: string) => {
    setIsGenerating(true);
    setTranscript(''); // 清空上一輪的句子
    sentenceBufferRef.current = '';
    setStatusMessage('模型思考中...');

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model: MODEL_NAME }),
      });

      if (!response.ok || !response.body) throw new Error(`伺服器錯誤: ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let firstChunkReceived = false;
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          if (sentenceBufferRef.current.trim()) {
            const remainingSentence = sentenceBufferRef.current.trim();
            setTtsQueue(prev => [...prev, remainingSentence]);
          }
          break;
        }
        
        buffer += decoder.decode(value, { stream: true });
        
        const messages = buffer.split('\n\n');
        buffer = messages.pop() || '';

        for (const msg of messages) {
          if (!firstChunkReceived) {
            firstChunkReceived = true;
            setStatusMessage('回應中...');
          }
          
          const lines = msg.split('\n');
          for (const line of lines) {
            if (line.startsWith('data:')) {
              const jsonStr = line.substring(5).trim();
              if (!jsonStr) continue;

              try {
                let data = JSON.parse(jsonStr);
                
                if (typeof data.chunk === 'string' && data.chunk.includes('\\u')) {
                    try {
                        const innerData = JSON.parse(`"${data.chunk}"`);
                        data.chunk = innerData;
                    } catch (e) { /* Do nothing */ }
                }

                if (data.chunk) {
                  sentenceBufferRef.current += data.chunk;
                }
              } catch (error) {
                console.error('無法解析的 JSON:', jsonStr);
              }
            }
          }
        }
        
        const sentenceEndings = /[。？！，]/g;
        let match;
        while ((match = sentenceEndings.exec(sentenceBufferRef.current)) !== null) {
          const sentence = sentenceBufferRef.current.substring(0, match.index + 1);
          sentenceBufferRef.current = sentenceBufferRef.current.substring(match.index + 1);
          
          const trimmedSentence = sentence.trim();
          if (trimmedSentence) {
            // ✨ 更新: 只將句子加入 TTS 佇列，由 useEffect 負責更新畫面
            setTtsQueue(prev => [...prev, trimmedSentence]);
          }
        }
      }
    } catch (error) {
      console.error("API 連線錯誤:", error);
      setTranscript("抱歉，連線至模型時發生錯誤。");
    } finally {
      setIsGenerating(false);
      setStatusMessage('點擊說話');
    }
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMessage('瀏覽器不支援語-辨識');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-TW';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('');
      setStatusMessage('正在聆聽...');
    };

    recognition.onend = () => {
      setIsListening(false);
      // 使用 ref 來取得最新的 isGenerating 狀態，避免 stale closure
      if (!isGeneratingRef.current) {
        setStatusMessage('點擊說話');
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      let errorMessage = '發生錯誤';
      if (event.error === 'no-speech') errorMessage = '沒有偵測到語音，請再試一次。';
      else if (event.error === 'audio-capture') errorMessage = '無法取得麥風，請確認權限。';
      else if (event.error === 'not-allowed') errorMessage = '已拒絕麥克風權限。';
      setTranscript(errorMessage);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const userPrompt = event.results[0][0].transcript;
      fetchModelResponse(userPrompt);
    };

    recognitionRef.current = recognition;

    // 這個 cleanup function 只會在 component unmount 時執行
    return () => {
      window.speechSynthesis.cancel();
    }
  }, []); // <-- 移除 isGenerating 依賴，只在 mount 時執行一次

  const startListening = () => {
    if (isListening || isGenerating || !recognitionRef.current) return;
    window.speechSynthesis.cancel();
    setTtsQueue([]);
    recognitionRef.current.start();
  };

  return { isListening, isGenerating, transcript, statusMessage, startListening };
};
