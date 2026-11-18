import React from 'react';
import { ChatWidget } from './components/ChatWidget';

export const App: React.FC = () => {
  const params = new URLSearchParams(window.location.search);
  const isEmbed = params.get('embed') === 'true' || params.get('iframe') === 'true' || params.get('full') === 'true';
  const paramFluxoId = params.get('fluxoId') || params.get('flowId');
  const fluxoId = paramFluxoId ? parseInt(paramFluxoId, 10) : null;
  const customTitle = params.get('title') || params.get('titulo') || undefined;

  // Se estiver embutido (iframe ou tela cheia)
  if (isEmbed) {
    return (
      <div className="w-full h-full min-h-screen bg-[#0b0f14] overflow-hidden">
        <ChatWidget
          titulo={customTitle}
          fluxoIdEspecifico={fluxoId}
          isEmbedWidget={true}
        />
      </div>
    );
  }

  // Visualização autônoma responsiva (Card moderno centralizado em desktop, tela inteira no celular)
  return (
    <div className="min-h-screen w-full bg-[#070a0e] flex items-center justify-center p-0 sm:p-4 md:p-6 overflow-hidden">
      {/* Background glow sutil */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Janela do Chat */}
      <div className="relative w-full h-screen sm:h-[680px] sm:max-h-[92vh] sm:max-w-[420px] sm:rounded-3xl border-0 sm:border border-white/10 shadow-2xl overflow-hidden flex flex-col bg-[#0b0f14]">
        <ChatWidget
          titulo={customTitle}
          fluxoIdEspecifico={fluxoId}
          isEmbedWidget={false}
        />
      </div>
    </div>
  );
};

export default App;
