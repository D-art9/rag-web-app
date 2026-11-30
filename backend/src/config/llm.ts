import * as dotenv from 'dotenv';
import path from 'path';
import { LLMConfig } from '../types/index';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const llmConfig: LLMConfig = {
    // llama-3.3-70b-versatile was retired on Groq; override with LLM_MODEL if needed.
    model: process.env.LLM_MODEL || 'openai/gpt-oss-120b',
    apiKey: process.env.LLM_API_KEY || '',
    temperature: 0.7,
    // gpt-oss models spend part of the budget on reasoning tokens, so allow more room.
    maxTokens: Number(process.env.LLM_MAX_TOKENS) || 1500,
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
};

export default llmConfig;