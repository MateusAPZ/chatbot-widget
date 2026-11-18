# 🤖 Chatbot Widget

Aplicação pública, independente e ultraleve criada para permitir que **qualquer terceiro incorpore o chat de atendimento em seu próprio site**, consumindo automaticamente o fluxo ativo do **Chatbot Studio**.

---

## ✨ Características

- **100% Focada no Usuário Final**: Não possui login, painel administrativo, simulador nem telas internas. Apenas o chat público.
- **Visual Fiel e Elegante**: Tema escuro moderno com balões de conversa, avatar do bot, indicador "online", pílulas de opções rápidas e campo de envio com atalho Enter.
- **Detecção Automática do Fluxo Ativo**: Conecta na API pública do Chatbot Studio e inicia imediatamente o atendimento no fluxo padrão configurado.
- **Identificador de Sessão Persistente**: Salva o histórico de atendimento do visitante na sessão do navegador.
- **Dois Modos de Embutir para Terceiros**:
  1. **Bolha Flutuante (Script)**: Um botão redondo verde no canto inferior direito que abre e fecha o chat suavemente.
  2. **Iframe Direto**: Para incorporar o chat fixo dentro do layout da página do cliente.

---

## 🚀 Como Rodar Localmente

```bash
# 1. Acesse a pasta do projeto
cd chatbot-widget

# 2. Instale as dependências (já instaladas)
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

O widget estará acessível em: `http://localhost:3000`

---

## 🌐 Como um Terceiro Embute no Site Dele

### Opção 1: Botão Flutuante (Recomendado)

Basta adicionar uma única linha antes do fechamento da tag `</body>` em qualquer site (HTML, WordPress, React, PHP, etc.):

```html
<!-- Chatbot Widget Flutuante -->
<script 
  src="https://seu-widget.vercel.app/widget.js" 
  data-api="https://chatbot-studio.onrender.com"
></script>
```

Parâmetros opcionais no `<script>`:
- `data-api`: URL da API do seu Chatbot Studio (ex: `https://seu-servidor.onrender.com` ou `http://localhost:5277`).
- `data-position`: Lado da tela onde a bolha flutuará (`right` ou `left`, padrão é `right`).
- `data-flow-id`: (Opcional) Força um fluxo específico pelo ID numérico.
- `data-title`: (Opcional) Título personalizado no cabeçalho do bot.

---

### Opção 2: Iframe Embutido no Conteúdo

Se o cliente quiser o chat dentro de uma coluna ou página de contato:

```html
<iframe
  src="https://seu-widget.vercel.app/?embed=true&apiUrl=https://chatbot-studio.onrender.com"
  width="100%"
  height="620"
  frameborder="0"
  style="max-width: 420px; border-radius: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);"
></iframe>
```

---

## ⚙️ Variáveis de Ambiente e Configuração

Crie um arquivo `.env` (ou configure no painel da Vercel / Render):

```env
# URL base da API do Chatbot Studio
VITE_API_URL=https://chatbot-studio.onrender.com
```

### Parâmetros na URL

O widget aceita parâmetros flexíveis diretamente na barra de endereços:

| Parâmetro | Descrição | Exemplo |
| :--- | :--- | :--- |
| `embed=true` | Remove margens externas para rodar em tela cheia no iframe | `/?embed=true` |
| `apiUrl=...` | Define a URL da API do Chatbot Studio dinamicamente | `/?apiUrl=https://meu-chatbot.onrender.com` |
| `fluxoId=...` | Força um fluxo específico em vez de usar o padrão | `/?fluxoId=2` |
| `title=...` | Altera o título exibido no topo | `/?title=Central%20de%20Ajuda` |

---

## 🛠️ Tecnologias Utilizadas

- **Vite 8**
- **React 19**
- **TypeScript**
- **Tailwind CSS 3**
- **Lucide Icons**
- **Axios**
