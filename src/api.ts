import axios from 'axios';
import { FluxoResumo, RespostaBot } from './types';

const CHAVE_SESSAO = 'chatbot_widget_session_id';
const CHAVE_NOME = 'chatbot_widget_nome_visitante';

// Detecta a URL base da API do Chatbot Studio
export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramUrl = params.get('apiUrl') || params.get('api');
    if (paramUrl) return paramUrl.replace(/\/+$/, '');

    const win = window as any;
    if (win.CHATBOT_WIDGET_CONFIG?.apiUrl) {
      return win.CHATBOT_WIDGET_CONFIG.apiUrl.replace(/\/+$/, '');
    }
  }

  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return envUrl.replace(/\/+$/, '');

  if (typeof window !== 'undefined' && window.location.port !== '3000' && window.location.port !== '5173') {
    return window.location.origin;
  }

  return 'http://localhost:5277';
}

// Cria cliente Axios configurado
export function createApiClient(baseUrl: string) {
  const url = baseUrl.endsWith('/api') ? baseUrl : `${baseUrl}/api`;
  return axios.create({
    baseURL: url,
    headers: {
      'Content-Type': 'application/json'
    },
    timeout: 20000
  });
}

// Obtém ou gera um session_id anônimo do visitante (no sessionStorage)
export function getSessaoVisitante(): string {
  let id = sessionStorage.getItem(CHAVE_SESSAO);
  if (!id) {
    const random = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    id = `site_${random}`;
    sessionStorage.setItem(CHAVE_SESSAO, id);
  }
  return id;
}

// Reseta a sessão (mantém ou limpa o nome conforme parâmetro)
export function resetarSessaoVisitante(limparNome = false): string {
  const random = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const id = `site_${random}`;
  sessionStorage.setItem(CHAVE_SESSAO, id);
  if (limparNome) {
    sessionStorage.removeItem(CHAVE_NOME);
  }
  return id;
}

// Lê o nome salvo do visitante no sessionStorage
export function getNomeVisitanteSalvo(): string | null {
  try {
    const nome = sessionStorage.getItem(CHAVE_NOME);
    return nome && nome.trim().length >= 2 ? nome.trim() : null;
  } catch {
    return null;
  }
}

// Salva o nome do visitante no sessionStorage
export function salvarNomeVisitante(nome: string): void {
  try {
    if (nome && nome.trim().length >= 2) {
      sessionStorage.setItem(CHAVE_NOME, nome.trim());
    }
  } catch {
    // Ignora se sessionStorage estiver bloqueado
  }
}

// Serviços da API pública do Widget do Site (sempre canal='site')
export const widgetApi = {
  async obterFluxoAtivo(apiClient: ReturnType<typeof createApiClient>): Promise<{ fluxoId: number | null; fluxos: FluxoResumo[] }> {
    try {
      const res = await apiClient.get('/widget/fluxo');
      return {
        fluxoId: res.data.fluxoId || null,
        fluxos: res.data.fluxos || []
      };
    } catch (err: any) {
      console.warn('Não foi possível obter fluxo do canal Site:', err.message);
      return { fluxoId: null, fluxos: [] };
    }
  },

  // Inicia o atendimento no canal 'site', enviando o nome salvo no sessionStorage se já existir
  async iniciarAtendimento(
    apiClient: ReturnType<typeof createApiClient>,
    sessionId: string,
    fluxoId?: number | null,
    nomeVisitante?: string | null
  ): Promise<RespostaBot> {
    const res = await apiClient.post('/widget/iniciar', {
      sessionId,
      canal: 'site',
      token: 'widget-site-publico',
      fluxoId: fluxoId || undefined,
      nomeVisitante: nomeVisitante || undefined
    });
    return res.data;
  },

  // Envia a mensagem do visitante sempre com canal='site'
  async enviarMensagem(
    apiClient: ReturnType<typeof createApiClient>,
    sessionId: string,
    texto: string,
    nomeVisitante?: string | null
  ): Promise<RespostaBot> {
    const res = await apiClient.post('/widget/mensagem', {
      sessionId,
      canal: 'site',
      token: 'widget-site-publico',
      texto,
      nomeVisitante: nomeVisitante || undefined
    });
    return res.data;
  },

  // Busca histórico da sessão do site (para receber respostas de funcionário em tempo real)
  async obterHistorico(
    apiClient: ReturnType<typeof createApiClient>,
    sessionId: string
  ): Promise<{
    sucesso: boolean;
    emAtendimentoHumano?: boolean;
    nomeVisitante?: string | null;
    mensagens: { id: number; direcao: 'entrada' | 'saida'; remetente: string; conteudo: string; data: string }[];
  }> {
    const res = await apiClient.get(`/widget/historico/${encodeURIComponent(sessionId)}`);
    return res.data;
  }
};
