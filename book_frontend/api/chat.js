/**
 * RAG Chatbot API Handler
 * This handles AI-powered responses using OpenAI's API with RAG (Retrieval-Augmented Generation)
 */

import { readFileSync, readdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize OpenAI
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Load documentation content for RAG
let documentationContent = '';

function loadDocumentation() {
  try {
    const docsPath = path.join(__dirname, '../../docs');
    const files = readdirSync(docsPath, { recursive: true });
    
    let content = '';
    files.forEach((file) => {
      if (file.endsWith('.md') || file.endsWith('.mdx')) {
        try {
          const filePath = path.join(docsPath, file);
          const fileContent = readFileSync(filePath, 'utf-8');
          content += `\n\n[${file}]\n${fileContent}`;
        } catch (err) {
          console.error(`Error reading ${file}:`, err.message);
        }
      }
    });
    
    return content.substring(0, 8000); // Limit context size
  } catch (err) {
    console.error('Error loading documentation:', err.message);
    return 'Documentation not available.';
  }
}

// Cache documentation
documentationContent = loadDocumentation();

export async function handleChatRequest(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Invalid message' });
    }

    // Build conversation messages
    const systemPrompt = `You are a helpful AI assistant for the ROS 2 Nervous System for Humanoid Robots documentation. 
You help users learn about ROS 2 as the middleware nervous system for humanoid robots.
Use the provided documentation context to answer questions accurately.
If you don't know the answer, be honest and suggest the user check the documentation or ask a more specific question.

Documentation Context:
${documentationContent}`;

    const messages = [
      {
        role: 'system',
        content: systemPrompt,
      },
      ...conversationHistory
        .filter((msg) => msg.sender === 'user' || msg.sender === 'bot')
        .map((msg) => ({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text,
        })),
      {
        role: 'user',
        content: message,
      },
    ];

    // Call OpenAI API
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const reply = response.choices[0].message.content;

    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Chat API Error:', error);
    return res.status(500).json({ 
      error: error.message || 'Failed to process chat request' 
    });
  }
}

export default handleChatRequest;
