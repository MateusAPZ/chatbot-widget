export interface MensagemChat {
  id: string;
  remetente: 'bot' | 'usuario';
  texto: string;
  hora: string;
}

export interface RespostaBot {
  sucesso: boolean;
  mensagens: string[];
  opcoes: string[];
  noId?: number | null;
  noAtualId?: number | null;
  protocolo?: string;
  finalizado?: boolean;
  entradaInvalida?: boolean;
  emAtendimentoHumano?: boolean;
  aguardandoNome?: boolean;
  nomeVisitante?: string | null;
  canal?: string;
  sessionId?: string;
  erro?: string;
}

export interface FluxoResumo {
  id: number;
  nome: string;
  canal?: 'whatsapp' | 'site';
  status: boolean;
  ehPadrao: boolean;
}

export interface WidgetConfig {
  apiUrl: string;
  fluxoId?: number | null;
  titulo?: string;
  subtitulo?: string;
  placeholder?: string;
}
