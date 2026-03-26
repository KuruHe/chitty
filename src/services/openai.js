const OpenAI = require('openai');

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is missing. Add it to your .env file before asking Chitty a question.');
  }

  return new OpenAI({ apiKey });
}

function buildSystemPrompt(promptType) {
  const typeNotes = {
    math: 'Solve math problems carefully and show concise reasoning.',
    coding: 'Explain code and bugs clearly, include formatted code blocks when useful.',
    text: 'Answer clearly and directly.'
  };

  return [
    'You are Chitty, an AI screenshot assistant.',
    'The user has shared text extracted from a screenshot.',
    typeNotes[promptType] || typeNotes.text,
    'If the screenshot content is ambiguous, say what assumptions you made.'
  ].join(' ');
}

async function askOpenAi({ extractedText, promptType }) {
  const client = getClient();
  const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

  const response = await client.responses.create({
    model,
    input: [
      {
        role: 'system',
        content: buildSystemPrompt(promptType)
      },
      {
        role: 'user',
        content: `Analyze this screenshot text and help the user:\n\n${extractedText}`
      }
    ]
  });

  return response.output_text || 'No response text was returned by the model.';
}

module.exports = {
  askOpenAi
};
