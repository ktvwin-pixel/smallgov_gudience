import React, { useState, useEffect } from 'react';
import { InitialSetup } from './components/InitialSetup';
import { ChatInterface } from './components/ChatInterface';
import { Header } from './components/Header';
import { startChatSession, initializeGemini } from './services/geminiService';

const App: React.FC = () => {
  const [govUrl, setGovUrl] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Initialize Gemini SDK on mount
    initializeGemini();
  }, []);

  const handleSetupComplete = (url: string) => {
    try {
        setGovUrl(url);
        // Initialize the Chat session with system prompts and URL context
        startChatSession(url);
        setIsReady(true);
    } catch (e) {
        console.error("Failed to start session", e);
        alert("API Key 설정 오류 또는 초기화 실패.");
    }
  };

  const handleReset = () => {
    if (confirm("현재 대화 내용이 모두 삭제되고 초기 화면으로 돌아갑니다. 계속하시겠습니까?")) {
        setGovUrl(null);
        setIsReady(false);
        // In a real app, we might want to clear specific session data from service
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50">
      {!isReady ? (
        <InitialSetup onComplete={handleSetupComplete} />
      ) : (
        <>
          <Header govUrl={govUrl || ''} onReset={handleReset} />
          <main className="flex-1 overflow-hidden relative">
            <ChatInterface />
          </main>
        </>
      )}
    </div>
  );
};

export default App;
