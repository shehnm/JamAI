require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT, 10) || 4000,
  defaultModel: process.env.DEFAULT_MODEL || 'gpt-4o-mini',
  providers: {
    openai: {
      apiKey: process.env.OPENAI_API_KEY,
      baseUrl: 'https://api.openai.com/v1',
    },
    anthropic: {
      apiKey: process.env.ANTHROPIC_API_KEY,
      baseUrl: 'https://api.anthropic.com/v1',
    },
  },
};
