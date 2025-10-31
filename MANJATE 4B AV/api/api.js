// backend/api.js - SERVERLESS FUNCTION (Vercel/Netlify)
const fetch = require('node-fetch');

module.exports = async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { service, messages, apiKey } = req.body;

    let apiUrl, headers, body;

    if (service === 'deepseek') {
      apiUrl = 'https://api.deepseek.com/v1/chat/completions';
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey || process.env.DEEPSEEK_API_KEY}`
      };
      body = {
        model: "deepseek-chat",
        messages: messages,
        temperature: 0.1,
        max_tokens: 1000,
        stream: false
      };
    }
    else if (service === 'openai') {
      apiUrl = 'https://api.openai.com/v1/chat/completions';
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey || process.env.OPENAI_API_KEY}`
      };
      body = {
        model: "gpt-4o-mini",
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000
      };
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body)
    });

    const data = await response.json();
    res.status(200).json(data);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Adicionar ao ManjateSystem
class ManjateSystem {
    // ... código anterior ...

    async sendRealMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message) return;

        // Add user message
        this.addMessage(message, 'user');
        input.value = '';
        this.showTyping();

        try {
            // Tentar API real primeiro
            const response = await this.callAIAPI(message);
            this.hideTyping();
            this.addMessage(response, 'bot');
            
        } catch (error) {
            // Fallback para sistema local
            this.hideTyping();
            const fallbackResponse = this.generateResponse(message);
            this.addMessage(`⚠️ **Modo Local** (API offline)\\n\\n${fallbackResponse}`, 'bot');
        }
    }

    async callAIAPI(userMessage) {
        const API_URL = 'https://seu-backend.vercel.app/api'; // Substituir pela sua URL

        const messages = [
            {
                role: "system",
                content: `🔥 MANJATE 4B AV - Assistente Educativo Híbrido

REGRAS:
- Respostas curtas e diretas (máx 150 palavras)
- Foco em educação, tecnologia e produtividade
- Tom: direto, confiante, levemente sarcástico
- Sempre incluir emojis estratégicos
- Formatar em markdown móvel
- Se não souber: "Não tenho dados atualizados sobre isso"
- Linguagem: Português (PT-BR)`
            },
            {
                role: "user", 
                content: userMessage
            }
        ];

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                service: 'deepseek', // ou 'openai'
                messages: messages
            })
        });

        if (!response.ok) throw new Error('API offline');

        const data = await response.json();
        return data.choices[0].message.content;
    }

    // Atualizar o event listener do chat
    updateChatSystem() {
        document.getElementById('sendMessage').addEventListener('click', () => this.sendRealMessage());
        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendRealMessage();
            }
        });
    }
}
