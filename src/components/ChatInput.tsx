import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
  onEnviar: (texto: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onEnviar,
  disabled = false,
  placeholder = 'Digite como se fosse o cliente...'
}) => {
  const [texto, setTexto] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const textoLimpo = texto.trim();
    if (!textoLimpo || disabled) return;

    onEnviar(textoLimpo);
    setTexto('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 bg-[#0b0f14] border-t border-white/5 flex items-center gap-2 select-none"
    >
      <input
        type="text"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        className="flex-1 bg-[#0f141c] border border-white/10 rounded-full px-5 py-2.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || !texto.trim()}
        className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-[#0b0f14] flex items-center justify-center transition disabled:opacity-30 disabled:cursor-not-allowed shrink-0 shadow-lg shadow-emerald-500/20 cursor-pointer"
        title="Enviar mensagem"
      >
        <Send className="w-4 h-4 ml-0.5" />
      </button>
    </form>
  );
};
