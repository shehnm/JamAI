const providers = require('./providers');

function getModels() {
  return providers.getAllModels();
}

async function sendMessage({ model, messages, stream = true }) {
  return providers.chat({ model, messages, stream });
}

module.exports = { getModels, sendMessage };
