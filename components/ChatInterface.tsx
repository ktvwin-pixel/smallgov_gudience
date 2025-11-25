import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, AlertCircle, Link as LinkIcon, Download } from 'lucide-react';
import { Message, LoadingState } from '../types';
import { sendMessageToGemini } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';
import { SUGGESTED_QUESTIONS } from '../constants';

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingState]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || loadingState !== LoadingState.IDLE) return;

    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setLoadingState(LoadingState.LOADING);

    // Create placeholder for model message
    const modelMsgId = (Date.now() + 1).toString();
    const modelMsgPlaceholder: Message = {
        id: modelMsgId,
        role: 'model',
        content: '',
        timestamp: Date.now(),
        isStreaming: true
    };
    setMessages(prev => [...prev, modelMsgPlaceholder]);

    try {
      await sendMessageToGemini(textToSend, (streamText, isFinal, groundingMetadata) => {
        setMessages(prev => prev.map(msg => {
            if (msg.id === modelMsgId) {
                return {
                    ...msg,
                    content: streamText,
                    isStreaming: !isFinal,
                    groundingMetadata: isFinal ? groundingMetadata : msg.groundingMetadata
                };
            }
            return msg;
        }));
        if(!isFinal) setLoadingState(LoadingState.STREAMING);
      });
      setLoadingState(LoadingState.IDLE);
    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(msg => {
        if (msg.id === modelMsgId) {
            return {
                ...msg,
                content: "죄송합니다. 오류가 발생하여 답변을 생성할 수 없습니다. 잠시 후 다시 시도해 주세요.",
                isStreaming: false
            };
        }
        return msg;
      }));
      setLoadingState(LoadingState.ERROR);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-6">
                <div className="bg-white p-4 rounded-full shadow-sm mb-2">
                    <Sparkles className="w-8 h-8 text-blue-400" />
                </div>
                <p className="text-sm font-medium">민원 내용을 입력하거나 아래 예시를 선택하세요.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                    {SUGGESTED_QUESTIONS.map((q, idx) => (
                        <button 
                            key={idx}
                            onClick={() => handleSendMessage(q)}
                            className="text-left p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all text-sm text-slate-700 hover:text-blue-700"
                        >
                            {q}
                        </button>
                    ))}
                </div>
            </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-5 py-4 shadow-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
              }`}
            >
               {msg.role === 'model' ? (
                   <>
                    <MarkdownRenderer content={msg.content} />
                    {msg.groundingMetadata && msg.groundingMetadata.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-slate-100">
                             <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1">
                                <LinkIcon className="w-3 h-3" /> 참고 출처
                             </p>
                             <div className="flex flex-wrap gap-2">
                                {msg.groundingMetadata.map((chunk, idx) => chunk.web ? (
                                    <a 
                                        key={idx}
                                        href={chunk.web.uri}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-xs bg-slate-50 text-blue-600 px-2 py-1 rounded border border-slate-200 hover:bg-blue-50 truncate max-w-[200px]"
                                    >
                                        {chunk.web.title || chunk.web.uri}
                                    </a>
                                ) : null)}
                             </div>
                        </div>
                    )}
                   </>
               ) : (
                <div className="whitespace-pre-wrap">{msg.content}</div>
               )}
            </div>
          </div>
        ))}
        {loadingState === LoadingState.LOADING && (
             <div className="flex justify-start">
                 <div className="bg-white p-4 rounded-2xl rounded-bl-none border border-slate-100 shadow-sm flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                    <span className="text-sm text-slate-500">답변 초안 작성 중... (공지사항 및 법령 검색)</span>
                 </div>
             </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex-none bg-white p-4 border-t border-slate-200">
        <div className="max-w-4xl mx-auto relative flex items-end gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="민원 내용을 입력하세요... (예: 기초수급자 선정 기준)"
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 placeholder:text-slate-400 resize-none max-h-32 py-2 px-2"
            rows={1}
            disabled={loadingState !== LoadingState.IDLE && loadingState !== LoadingState.ERROR}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!input.trim() || (loadingState !== LoadingState.IDLE && loadingState !== LoadingState.ERROR)}
            className="flex-none p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {loadingState === LoadingState.STREAMING ? (
                 <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
                <Send className="w-5 h-5" />
            )}
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-400 mt-2">
            AI 답변은 참고용이며, 정확한 행정 처리를 위해서는 반드시 최신 공식 문서를 재확인하시기 바랍니다.
        </p>
      </div>
    </div>
  );
};
