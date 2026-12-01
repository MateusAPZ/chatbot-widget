import React, { useState, useEffect, useRef } from 'react';
import { ChatHeader } from './ChatHeader';
import { ChatMessage } from './ChatMessage';
import { QuickReplies } from './QuickReplies';
import { ChatInput } from './ChatInput';
import { MensagemChat, RespostaBot } from '../types';
import {
  getApiBaseUrl,
  createApiClient,
  getSessaoVisitante,
  resetarSessaoVisitante,
  getNomeVisitanteSalvo,
  salvarNomeVisitante,
  widgetApi
} from '../api';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

interface ChatWidgetProps {
  titulo?: string;
  subtitulo?: string;
  placeholder?: string;
  fluxoIdEspecifico?: number | null;
  onFechar?: () => void;
  isEmbedWidget?: boolean;
}

function obterHoraAtual(): string {
  const agora = new Date();
  return `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({
  titulo = 'Bot de atendimento',
  subtitulo = 'online',
  placeholder = 'Digite como se fosse o cliente...',
  fluxoIdEspecifico = null,
  onFechar,
  isEmbedWidget = false
}) => {
  const [mensagens, setMensagens] = useState<MensagemChat[]>([]);
  const [opcoes, setOpcoes] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [digitando, setDigitando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [fluxoAtivoId, setFluxoAtivoId] = useState<number | null>(fluxoIdEspecifico);
  const [emAtendimentoHumano, setEmAtendimentoHumano] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ultimoIdHistoricoRef = useRef<number>(0);
  const apiBaseUrl = getApiBaseUrl();
  const apiClient = useRef(createApiClient(apiBaseUrl)).current;

  // Rola suavemente para a última mensagem
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [mensagens, digitando]);

  // Exibe respostas do bot com intervalo natural de digitação
  const exibirRespostasBot = async (mensagensTexto: string[]) => {
    if (!mensagensTexto || mensagensTexto.length === 0) return;

    for (let i = 0; i < mensagensTexto.length; i++) {
      const texto = mensagensTexto[i];
      setDigitando(true);

      // Delay natural proporcional ao tamanho do texto (mínimo 400ms, máximo 1000ms)
      const tempoEspera = Math.min(1000, Math.max(400, texto.length * 12));
      await new Promise(r => setTimeout(r, tempoEspera));

      setDigitando(false);
      setMensagens(prev => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          remetente: 'bot',
          texto,
          hora: obterHoraAtual()
        }
      ]);
    }
  };

  // Inicializa o atendimento (sempre canal='site', reaproveitando nome do sessionStorage)
  const inicializarChat = async (forcarNovoAtendimento = false) => {
    setCarregando(true);
    setErro(null);
    setEmAtendimentoHumano(false);

    const sessionId = forcarNovoAtendimento
      ? resetarSessaoVisitante(false)
      : getSessaoVisitante();

    const nomeSalvo = getNomeVisitanteSalvo();

    if (forcarNovoAtendimento) {
      setMensagens([]);
      setOpcoes([]);
    }

    try {
      // 1. Resolve o ID do fluxo do canal Site
      let idFluxo = fluxoIdEspecifico || fluxoAtivoId;
      if (!idFluxo) {
        const info = await widgetApi.obterFluxoAtivo(apiClient);
        idFluxo = info.fluxoId;
        setFluxoAtivoId(idFluxo);
      }

      // 2. Inicia o atendimento enviando canal='site' e o nome salvo no sessionStorage (se houver)
      const resposta: RespostaBot = await widgetApi.iniciarAtendimento(
        apiClient,
        sessionId,
        idFluxo,
        nomeSalvo
      );

      if (resposta.sucesso) {
        if (resposta.nomeVisitante) {
          salvarNomeVisitante(resposta.nomeVisitante);
        }
        setEmAtendimentoHumano(Boolean(resposta.emAtendimentoHumano));
        setCarregando(false);
        await exibirRespostasBot(resposta.mensagens);
        setOpcoes(resposta.finalizado || resposta.aguardandoNome ? [] : (resposta.opcoes || []));
      } else {
        setErro(resposta.erro || 'Não foi possível carregar o fluxo de atendimento.');
        setCarregando(false);
      }
    } catch (err: any) {
      console.error('Falha ao conectar com Chatbot Studio:', err);
      const msgErro =
        err.response?.data?.erro ||
        err.message ||
        'Não foi possível conectar com o servidor do Chatbot Studio.';
      setErro(msgErro);
      setCarregando(false);
    }
  };

  useEffect(() => {
    inicializarChat(false);
  }, []);

  // Polling de mensagens do funcionário quando em atendimento humano
  useEffect(() => {
    if (!emAtendimentoHumano) return;
    const sessionId = getSessaoVisitante();
    const interval = setInterval(async () => {
      try {
        const hist = await widgetApi.obterHistorico(apiClient, sessionId);
        if (hist.sucesso && Array.isArray(hist.mensagens)) {
          const novasFuncionario = hist.mensagens.filter(
            m => m.remetente === 'funcionario' && m.id > ultimoIdHistoricoRef.current
          );
          if (novasFuncionario.length > 0) {
            ultimoIdHistoricoRef.current = novasFuncionario[novasFuncionario.length - 1].id;
            setMensagens(prev => [
              ...prev,
              ...novasFuncionario.map(m => ({
                id: `func-${m.id}`,
                remetente: 'bot' as const,
                texto: m.conteudo,
                hora: m.data
              }))
            ]);
          }
          if (hist.emAtendimentoHumano === false) {
            setEmAtendimentoHumano(false);
          }
        }
      } catch {
        // Silencioso
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [emAtendimentoHumano, apiClient]);

  // Enviar mensagem
  const handleEnviar = async (textoDigitado: string) => {
    const texto = textoDigitado.trim();
    if (!texto || enviando) return;

    const sessionId = getSessaoVisitante();
    const nomeSalvo = getNomeVisitanteSalvo();

    // Adiciona a mensagem do usuário imediatamente na tela
    setMensagens(prev => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        remetente: 'usuario',
        texto,
        hora: obterHoraAtual()
      }
    ]);
    setOpcoes([]); // Limpa as opções anteriores durante o envio
    setEnviando(true);

    try {
      const resposta = await widgetApi.enviarMensagem(apiClient, sessionId, texto, nomeSalvo);

      if (resposta.nomeVisitante) {
        salvarNomeVisitante(resposta.nomeVisitante);
      }
      if (resposta.emAtendimentoHumano !== undefined) {
        setEmAtendimentoHumano(Boolean(resposta.emAtendimentoHumano));
      }

      if (resposta.sucesso) {
        await exibirRespostasBot(resposta.mensagens);
        setOpcoes(resposta.finalizado || resposta.aguardandoNome ? [] : (resposta.opcoes || []));
      } else {
        await exibirRespostasBot(
          resposta.mensagens?.length
            ? resposta.mensagens
            : ['Desculpe, ocorreu uma instabilidade ao processar sua resposta.']
        );
        setOpcoes(resposta.aguardandoNome ? [] : (resposta.opcoes || []));
      }
    } catch (err: any) {
      console.error('Erro ao enviar mensagem:', err);
      setMensagens(prev => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          remetente: 'bot',
          texto: '⚠️ Falha de comunicação com o servidor. Verifique sua conexão e tente novamente.',
          hora: obterHoraAtual()
        }
      ]);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0b0f14] overflow-hidden text-gray-100 select-none">
      {/* Cabeçalho */}
      <ChatHeader
        titulo={titulo}
        subtitulo={subtitulo}
        onReiniciar={() => inicializarChat(true)}
        onFechar={onFechar}
        isEmbedWidget={isEmbedWidget}
      />

      {/* Área Central de Mensagens */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-wallpaper min-h-0">
        {carregando ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs">Iniciando atendimento...</p>
          </div>
        ) : erro ? (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center text-gray-400 space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-400/80" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-200">Não foi possível iniciar o chat</p>
              <p className="text-xs text-gray-500 max-w-xs">{erro}</p>
            </div>
            <button
              type="button"
              onClick={() => inicializarChat(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-[#0b0f14] font-medium text-xs rounded-xl transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            {mensagens.map(msg => (
              <ChatMessage key={msg.id} mensagem={msg} />
            ))}

            {/* Indicador de Digitação do Robô */}
            {digitando && (
              <div className="flex justify-start animate-message-in">
                <div className="bg-[#1c2433] border border-white/5 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5 shadow-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 typing-dot" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 typing-dot" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 typing-dot" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Pílulas de Resposta Rápida (Opções do Menu) */}
      {!carregando && !erro && (
        <QuickReplies
          opcoes={opcoes}
          onSelect={handleEnviar}
          disabled={enviando || digitando}
        />
      )}

      {/* Barra Inferior de Entrada */}
      <ChatInput
        onEnviar={handleEnviar}
        disabled={carregando || Boolean(erro) || enviando}
        placeholder={placeholder}
      />
    </div>
  );
};
