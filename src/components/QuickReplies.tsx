import React from 'react';

interface QuickRepliesProps {
  opcoes: string[];
  onSelect: (opcao: string) => void;
  disabled?: boolean;
}

export const QuickReplies: React.FC<QuickRepliesProps> = ({ opcoes, onSelect, disabled }) => {
  if (!opcoes || opcoes.length === 0) return null;

  return (
    <div className="w-full px-3 py-2 bg-white/95 backdrop-blur-sm border-t border-[#DCEDEE]">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {opcoes.map((opcao, index) => (
          <button
            key={`${opcao}-${index}`}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(opcao)}
            className="shrink-0 px-3 py-1 text-xs font-medium rounded-full bg-[#E0F2FE] border border-[#BAE6FD] text-[#0E7490] hover:bg-[#0E7490] hover:text-white hover:border-[#0E7490] active:scale-95 transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
          >
            {opcao}
          </button>
        ))}
      </div>
    </div>
  );
};
