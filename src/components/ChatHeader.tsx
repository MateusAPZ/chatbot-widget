import React from 'react';
import { Bot, RotateCcw, X } from 'lucide-react';

interface ChatHeaderProps {
  titulo?: string;
  subtitulo?: string;
  onReiniciar?: () => void;
  onFechar?: () => void;
  isEmbedWidget?: boolean;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  titulo = 'Bot de atendimento',
  subtitulo = 'online',
  onReiniciar,
  onFechar,
  isEmbedWidget = false
}) => {
  return (
    <header className="h-14 shrink-0 bg-white border-b border-[#DCEDEE] px-4 flex items-center justify-between select-none z-10 shadow-sm">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-[#0E7490] shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-[#0F2A2E] truncate leading-tight">
            {titulo}
          </h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-[#0E9384] animate-pulse shrink-0" />
            <span className="text-[11px] font-medium text-[#0E9384]">
              {subtitulo}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {onReiniciar && (
          <button
            type="button"
            onClick={onReiniciar}
            title="Reiniciar atendimento"
            className="w-8 h-8 rounded-lg text-[#475569] hover:text-[#0E7490] hover:bg-[#E0F2FE]/60 flex items-center justify-center transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}

        {isEmbedWidget && onFechar && (
          <button
            type="button"
            onClick={onFechar}
            title="Fechar chat"
            className="w-8 h-8 rounded-lg text-[#475569] hover:text-[#0F2A2E] hover:bg-[#E0F2FE]/60 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
