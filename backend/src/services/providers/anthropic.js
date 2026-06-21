const config = require('../../config');

const MODELS = [
  { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', provider: 'anthropic' },
  { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', provider: 'anthropic' },
];

function isAvailable() {
  return Boolean(config.providers.anthropic.apiKey);
}

function getModels() {
  return isAvailable() ? MODELS : [];
}

async function chat({ model, messages, stream }) {
  const { apiKey, baseUrl } = config.providers.anthropic;
  if (!apiKey) throw new Error('کلید API آنتروپیک تنظیم نشده است');

  const systemMsg = messages.find((m) => m.role === 'system');
  const chatMessages = messages.filter((m) => m.role !== 'system');

  const response = await fetch(`${baseUrl}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: systemMsg?.content,
      messages: chatMessages.map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
      stream,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Anthropic error ${response.status}: ${err}`);
  }

  return response;
}

module.exports = { isAvailable, getModels, chat };
