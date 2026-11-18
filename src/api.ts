import axios from 'axios';
import { FluxoResumo, RespostaBot, WidgetConfig } from './types';

// Detecta a URL base da API do Chatbot Studio
export function getApiBaseUrl(): string {
  // 1. Parâmetro na URL da janela (?apiUrl=... ou ?api=...)
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramUrl = params.get('apiUrl') || params.get('api');
    if (paramUrl) return paramUrl.replace(/\/+$/, '');

    // 2. Variável global injetada por script embed
    const win = window as any;
    if (win.CHATBOT_WIDGET_CONFIG?.apiUrl) {
      return win.CHATBOT_WIDGET_CONFIG.apiUrl.replace(/\/+$/, '');
    }
  }

  // 3. Variável de ambiente do Vite
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return envUrl.replace(/\/+$/, '');

  // 4. Se estiver rodando na mesma origem
  if (typeof window !== 'undefined' && window.location.port !== '3000' && window.location.port !== '5173') {
    return window.location.origin;
  }

  // 5. Fallback padrão de desenvolvimento para o backend do Chatbot Studio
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

// Obtém ou gera um identificador único de sessão para o visitante do site
export function getSessaoVisitante(): string {
  const chave = 'chatbot_widget_sessao_id';
  let id = localStorage.getItem(chave);
  if (!id) {
    const random = Math.floor(10000000 + Math.random() * 90000000);
    id = `55249${random}`;
    localStorage.setItem(chave, id);
  }
  return id;
}

// Reseta a sessão gerando um novo número de atendimento
export function resetarSessaoVisitante(): string {
  const chave = 'chatbot_widget_sessao_id';
  const random = Math.floor(10000000 + Math.random() * 90000000);
  const id = `55249${random}`;
  localStorage.setItem(chave, id);
  return id;
}

// Serviços da API pública do Chatbot Studio
export const widgetApi = {
  // Busca o fluxo padrão ativo publicado no Chatbot Studio
  async obterFluxoAtivo(apiClient: ReturnType<typeof createApiClient>): Promise<{ fluxoId: number | null; fluxos: FluxoResumo[] }> {
    try {
      const res = await apiClient.get('/simulador/fluxos');
      const fluxos: FluxoResumo[] = res.data.fluxos || [];
      const fluxoPadrao = res.data.fluxoSelecionado || fluxos.find(f => f.ehPadrao)?.id || (fluxos.length > 0 ? fluxos[0].id : null);
      return { fluxoId: fluxoPadrao, fluxos };
    } catch (err: any) {
      console.warn('Não foi possível obter lista de fluxos ativos:', err.message);
      return { fluxoId: null, fluxos: [] };
    }
  },

  // Inicia o atendimento usando o fluxo ativo
  async iniciarAtendimento(
    apiClient: ReturnType<typeof createApiClient>,
    telefone: string,
    fluxoId?: number | null
  ): Promise<RespostaBot> {
    try {
      const res = await apiClient.post('/simulador/iniciar', {
        telefone,
        fluxoId: fluxoId || undefined
      });
      return res.data;
    } catch (err: any) {
      // Fallback público via webhook simulado da API
      try {
        const fallback = await apiClient.post('/testes/webhook-simulado', {
          telefone,
          texto: 'menu',
          nome: 'Visitante Web'
        });
        if (fallback.data?.respostaBot) {
          return fallback.data.respostaBot;
        }
      } catch (e) {
        // Ignora e repassa o erro original
      }
      throw err;
    }
  },

  // Envia a mensagem do visitante para o fluxo do Chatbot Studio
  async enviarMensagem(
    apiClient: ReturnType<typeof createApiClient>,
    telefone: string,
    texto: string
  ): Promise<RespostaBot> {
    try {
      const res = await apiClient.post('/simulador/mensagem', {
        telefone,
        texto
      });
      return res.data;
    } catch (err: any) {
      // Fallback público via webhook simulado da API
      try {
        const fallback = await apiClient.post('/testes/webhook-simulado', {
          telefone,
          texto,
          nome: 'Visitante Web'
        });
        if (fallback.data?.respostaBot) {
          return fallback.data.respostaBot;
        }
      } catch (e) {
        // Ignora e repassa o erro original
      }
      throw err;
    }
  }
};
