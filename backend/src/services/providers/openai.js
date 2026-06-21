const config = require('../../config');

const MODELS = [
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai' },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'openai' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai' },
];

function isAvailable() {
  return Boolean(config.providers.openai.apiKey);
}

function getModels() {
  return isAvailable() ? MODELS : [];
}

async function chat({ model, messages, stream }) {
  const { apiKey, baseUrl } = config.providers.openai;
  if (!apiKey) throw new Error('کلید API اوپن‌ای‌آی تنظیم نشده است');

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, stream }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI error ${response.status}: ${err}`);
  }

  return response;
}

module.exports = { isAvailable, getModels, chat };
