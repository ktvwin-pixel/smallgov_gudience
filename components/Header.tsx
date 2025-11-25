import React from 'react';
import { Building2, RefreshCw } from 'lucide-react';

interface HeaderProps {
    govUrl: string;
    onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ govUrl, onReset }) => {
  return (
    <header className="flex-none bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg">
            <Building2 className="w-5 h-5 text-white" />
        </div>
        <div>
            <h1 className="text-lg font-bold text-slate-800 leading-tight">민원응대 마스터</h1>
            <p className="text-xs text-blue-600 font-medium truncate max-w-[200px] sm:max-w-xs">
                {govUrl}
            </p>
        </div>
      </div>
      <button 
        onClick={onReset}
        className="text-xs font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 px-3 py-2 rounded-md transition-colors flex items-center gap-1.5"
        title="설정 초기화"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">지자체 변경</span>
      </button>
    </header>
  );
};
