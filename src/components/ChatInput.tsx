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
  placeholder = 'Digite sua mensagem...'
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
      className="p-3 bg-white border-t border-[#DCEDEE] flex items-center gap-2 select-none"
    >
      <input
        type="text"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        className="flex-1 bg-[#F7FAFA] border border-[#CBE2E4] rounded-full px-5 py-2.5 text-xs text-[#0F2A2E] placeholder-[#64748B] focus:outline-none focus:border-[#0E7490] focus:bg-white transition disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || !texto.trim()}
        className="w-10 h-10 rounded-full bg-[#0E7490] hover:bg-[#0B5F76] active:scale-95 text-white flex items-center justify-center transition disabled:opacity-35 disabled:cursor-not-allowed shrink-0 shadow-md shadow-sky-900/15 cursor-pointer"
        title="Enviar mensagem"
      >
        <Send className="w-4 h-4 ml-0.5" />
      </button>
    </form>
  );
};
