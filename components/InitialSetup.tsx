import React, { useState } from 'react';
import { Building2, ArrowRight, ShieldCheck } from 'lucide-react';

interface InitialSetupProps {
  onComplete: (url: string) => void;
}

export const InitialSetup: React.FC<InitialSetupProps> = ({ onComplete }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('지자체 홈페이지 주소를 입력해주세요.');
      return;
    }
    // Simple URL validation
    if (!url.includes('.') || url.length < 5) {
        setError('올바른 URL 형식을 입력해주세요.');
        return;
    }
    
    let formattedUrl = url;
    if (!url.startsWith('http')) {
        formattedUrl = `https://${url}`;
    }

    onComplete(formattedUrl);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">
          지자체 민원응대 마스터
        </h1>
        <p className="text-center text-slate-500 mb-8 text-sm">
          소속 지자체 정보를 기반으로 정확한 민원 답변을 생성합니다.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-slate-700 mb-1">
              지자체 홈페이지 주소 (URL)
            </label>
            <input
              type="text"
              id="url"
              placeholder="예: https://www.seoul.go.kr"
              value={url}
              onChange={(e) => {
                  setUrl(e.target.value);
                  setError('');
              }}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-800 placeholder:text-slate-400"
            />
            {error && <p className="text-red-500 text-xs mt-1 ml-1">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform active:scale-[0.98]"
          >
            시작하기
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 text-center">주요 기능</h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>법령/조례 기반</div>
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>최신 공고 검색</div>
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-purple-400"></div>답변 초안 작성</div>
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-orange-400"></div>친절한 톤앤매너</div>
            </div>
        </div>
      </div>
    </div>
  );
};
