import React from 'react';

interface QuickRepliesProps {
  opcoes: string[];
  onSelect: (opcao: string) => void;
  disabled?: boolean;
}

export const QuickReplies: React.FC<QuickRepliesProps> = ({ opcoes, onSelect, disabled }) => {
  if (!opcoes || opcoes.length === 0) return null;

  return (
    <div className="w-full px-3 py-2 bg-[#0b0f14]/90 backdrop-blur-sm border-t border-white/5">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {opcoes.map((opcao, index) => (
          <button
            key={`${opcao}-${index}`}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(opcao)}
            className="shrink-0 px-3 py-1 text-xs font-medium rounded-full bg-[#002f26] border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600 hover:text-white active:scale-95 transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
          >
            {opcao}
          </button>
        ))}
      </div>
    </div>
  );
};
