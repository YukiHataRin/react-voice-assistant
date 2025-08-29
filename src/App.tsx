import Header from './components/Header.tsx';
import Touchpad from './components/Touchpad.tsx';
import SuggestionCard from './components/SuggestionCard.tsx';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.ts';

const App = () => {
  // 從自訂 Hook 中取得所有需要的狀態和函式
  const { isListening, isGenerating, transcript, statusMessage, startListening } = useSpeechRecognition();

  return (
    <div className="flex flex-col min-h-screen bg-background text-text-primary font-sans">
      <Header />
      <div className="relative flex-grow">
        <main className="w-full h-full flex flex-col items-center justify-center p-4">
          <div className="flex flex-col items-center justify-center">
            <h1 className="text-4xl font-bold text-center mb-8">
              {statusMessage}
            </h1>
            <Touchpad isListening={isListening || isGenerating} onClick={startListening} />
            <div className="w-full px-4 mt-8 min-h-[3rem]">
              <p className="text-text-secondary text-2xl font-medium text-center min-h-[2.5rem]">
                {transcript}
              </p>
            </div>
          </div>
        </main>

        {/* <aside className="absolute right-8 top-1/2 -translate-y-1/2 flex-col gap-4 hidden md:flex">
          <h3 className="text-xl font-bold">試著說...</h3>
          <SuggestionCard text="「明天天氣如何？」" />
          <SuggestionCard text="「這週會下雨嗎？」" />
          <SuggestionCard text="「紐約天氣如何？」" />
          <SuggestionCard text="「設定提醒帶傘。」" />
        </aside> */}
      </div>
    </div>
  );
};

export default App;
