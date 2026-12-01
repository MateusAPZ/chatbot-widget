import React from 'react';
import { MensagemChat } from '../types';

interface ChatMessageProps {
  mensagem: MensagemChat;
}

// Formata texto simples com suporte a *negrito*, _itálico_ e quebras de linha
function formatarTextoMarkdown(texto: string, isBot: boolean): React.ReactNode {
  const linhas = texto.split('\n');

  return linhas.map((linha, linhaIdx) => {
    const partes: React.ReactNode[] = [];
    const regex = /(\*[^*]+\*|_[^_]+_)/g;
    let ultimoIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(linha)) !== null) {
      if (match.index > ultimoIndex) {
        partes.push(linha.substring(ultimoIndex, match.index));
      }

      const token = match[0];
      if (token.startsWith('*') && token.endsWith('*')) {
        partes.push(
          <strong
            key={`${linhaIdx}-${match.index}`}
            className={`font-semibold ${isBot ? 'text-[#0F2A2E]' : 'text-white'}`}
          >
            {token.slice(1, -1)}
          </strong>
        );
      } else if (token.startsWith('_') && token.endsWith('_')) {
        partes.push(
          <em
            key={`${linhaIdx}-${match.index}`}
            className={`italic ${isBot ? 'text-[#475569]' : 'text-[#E0F2FE]'}`}
          >
            {token.slice(1, -1)}
          </em>
        );
      }

      ultimoIndex = regex.lastIndex;
    }

    if (ultimoIndex < linha.length) {
      partes.push(linha.substring(ultimoIndex));
    }

    return (
      <React.Fragment key={linhaIdx}>
        {partes.length > 0 ? partes : <>&nbsp;</>}
        {linhaIdx < linhas.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ mensagem }) => {
  const isBot = mensagem.remetente === 'bot';

  return (
    <div className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'} animate-message-in`}>
      <div
        className={`relative max-w-[88%] sm:max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isBot
            ? 'bg-white text-[#1E293B] rounded-tl-sm border border-[#DCEDEE] shadow-sm'
            : 'bg-[#0E7490] text-white rounded-tr-sm shadow-sm'
        }`}
      >
        <div className="break-words select-text font-normal">
          {formatarTextoMarkdown(mensagem.texto, isBot)}
        </div>
        <div
          className={`text-[10px] mt-1 text-right select-none ${
            isBot ? 'text-[#64748B]' : 'text-[#E0F2FE]'
          }`}
        >
          {mensagem.hora}
        </div>
      </div>
    </div>
  );
};
