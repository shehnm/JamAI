const openai = require('./openai');
const anthropic = require('./anthropic');

const PROVIDERS = { openai, anthropic };

function getAllModels() {
  return Object.values(PROVIDERS).flatMap((p) => p.getModels());
}

function resolveProvider(modelId) {
  for (const provider of Object.values(PROVIDERS)) {
    if (provider.getModels().some((m) => m.id === modelId)) {
      return provider;
    }
  }
  return null;
}

async function chat({ model, messages, stream }) {
  const provider = resolveProvider(model);
  if (!provider) throw new Error(`مدل «${model}» یافت نشد`);
  return provider.chat({ model, messages, stream });
}

module.exports = { getAllModels, resolveProvider, chat };
