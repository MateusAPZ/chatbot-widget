/**
 * Chatbot Widget Embed Script
 * Permite a qualquer terceiro embutir o bot de atendimento facilmente em qualquer site.
 *
 * Exemplo de uso:
 * <script src="https://seu-widget.vercel.app/widget.js" data-api="https://chatbot-studio.onrender.com"></script>
 */
(function () {
  'use strict';

  // Evita duplicidade se o script for incluído duas vezes
  if (window.__CHATBOT_WIDGET_LOADED__) return;
  window.__CHATBOT_WIDGET_LOADED__ = true;

  // Localiza o script atual e extrai parâmetros de configuração
  const scriptTag =
    document.currentScript ||
    document.querySelector('script[src*="widget.js"]');

  const scriptSrc = scriptTag ? scriptTag.src : window.location.href;
  const widgetHost = new URL(scriptSrc, window.location.origin).origin;

  const apiUrl =
    scriptTag?.getAttribute('data-api') ||
    scriptTag?.getAttribute('data-api-url') ||
    '';

  const flowId =
    scriptTag?.getAttribute('data-flow-id') ||
    scriptTag?.getAttribute('data-fluxo-id') ||
    '';

  const title = scriptTag?.getAttribute('data-title') || '';
  const position = scriptTag?.getAttribute('data-position') || 'right'; // 'right' ou 'left'

  // Monta a URL do iframe com os parâmetros
  const iframeParams = new URLSearchParams({ embed: 'true' });
  if (apiUrl) iframeParams.set('apiUrl', apiUrl);
  if (flowId) iframeParams.set('fluxoId', flowId);
  if (title) iframeParams.set('title', title);

  const iframeSrc = `${widgetHost}/?${iframeParams.toString()}`;

  // Cria o container do botão flutuante e do iframe
  const container = document.createElement('div');
  container.id = 'chatbot-widget-container';
  container.style.position = 'fixed';
  container.style.bottom = '20px';
  container.style[position === 'left' ? 'left' : 'right'] = '20px';
  container.style.zIndex = '999999';
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif';

  // Iframe do chat (tema claro / saúde)
  const iframe = document.createElement('iframe');
  iframe.src = iframeSrc;
  iframe.title = 'Chat de Atendimento';
  iframe.style.position = 'absolute';
  iframe.style.bottom = '75px';
  iframe.style[position === 'left' ? 'left' : 'right'] = '0';
  iframe.style.width = '380px';
  iframe.style.height = '600px';
  iframe.style.maxWidth = 'calc(100vw - 32px)';
  iframe.style.maxHeight = 'calc(100vh - 100px)';
  iframe.style.backgroundColor = '#FFFFFF';
  iframe.style.border = '1px solid #CBE2E4';
  iframe.style.borderRadius = '24px';
  iframe.style.boxShadow = '0 20px 40px rgba(15, 42, 46, 0.16), 0 4px 12px rgba(14, 116, 144, 0.10)';
  iframe.style.transition = 'opacity 0.25s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.25s ease';
  iframe.style.opacity = '0';
  iframe.style.visibility = 'hidden';
  iframe.style.pointerEvents = 'none';
  iframe.style.transform = 'scale(0.92) translateY(20px)';
  iframe.style.overflow = 'hidden';

  // Botão flutuante (bolha verde estilo WhatsApp)
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Abrir chat de atendimento');
  button.style.width = '60px';
  button.style.height = '60px';
  button.style.borderRadius = '50%';
  button.style.backgroundColor = '#25D366';
  button.style.color = '#FFFFFF';
  button.style.border = '2px solid #FFFFFF';
  button.style.boxShadow = '0 10px 25px rgba(37, 211, 102, 0.42)';
  button.style.cursor = 'pointer';
  button.style.display = 'flex';
  button.style.alignItems = 'center';
  button.style.justifyContent = 'center';
  button.style.transition = 'all 0.2s ease';
  button.style.outline = 'none';

  // Ícone de robô / chat SVG
  const chatIcon = `
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="18" height="14" x="3" y="7" rx="2"/>
      <circle cx="9" cy="13" r="1" fill="currentColor"/>
      <circle cx="15" cy="13" r="1" fill="currentColor"/>
      <path d="M12 7V3"/>
    </svg>
  `;

  // Ícone de fechar (X) SVG
  const closeIcon = `
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 6L6 18M6 6l12 12"/>
    </svg>
  `;

  button.innerHTML = chatIcon;

  let isOpen = false;

  const toggleChat = function () {
    isOpen = !isOpen;
    if (isOpen) {
      iframe.style.visibility = 'visible';
      iframe.style.opacity = '1';
      iframe.style.pointerEvents = 'auto';
      iframe.style.transform = 'scale(1) translateY(0)';
      button.innerHTML = closeIcon;
      button.style.transform = 'rotate(90deg)';
    } else {
      iframe.style.opacity = '0';
      iframe.style.visibility = 'hidden';
      iframe.style.pointerEvents = 'none';
      iframe.style.transform = 'scale(0.92) translateY(20px)';
      button.innerHTML = chatIcon;
      button.style.transform = 'rotate(0deg)';
    }
  };

  button.addEventListener('click', toggleChat);
  button.addEventListener('mouseenter', function () {
    button.style.transform = isOpen ? 'rotate(90deg) scale(1.05)' : 'scale(1.05)';
  });
  button.addEventListener('mouseleave', function () {
    button.style.transform = isOpen ? 'rotate(90deg) scale(1)' : 'scale(1)';
  });

  // Fecha o chat se o usuário apertar ESC
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) {
      toggleChat();
    }
  });

  // Monta no DOM
  container.appendChild(iframe);
  container.appendChild(button);

  if (document.body) {
    document.body.appendChild(container);
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.appendChild(container);
    });
  }
})();
