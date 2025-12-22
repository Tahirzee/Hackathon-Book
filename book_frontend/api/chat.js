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

// Load documentation content for RAG (walk the docs folder)
let documentationContent = '';

function loadDocumentation() {
  try {
    // API file is in book_frontend/api; docs live at book_frontend/docs
    const docsPath = path.join(__dirname, '..', 'docs');

    const walk = (dir) => {
      let results = [];
      try {
        const entries = readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            results = results.concat(walk(full));
          } else if (entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.mdx'))) {
            results.push(full);
          }
        }
      } catch (err) {
        // If reading fails, return empty list
        console.error('Error walking docs dir:', err.message);
      }
      return results;
    };

    const files = walk(docsPath);
    let content = '';
    for (const filePath of files) {
      try {
        const fileContent = readFileSync(filePath, 'utf-8');
        const rel = path.relative(docsPath, filePath);
        content += `\n\n[${rel}]\n${fileContent}`;
      } catch (err) {
        console.error(`Error reading ${filePath}:`, err.message);
      }
      if (content.length > 8000) break; // early limit
    }

    return content.substring(0, 8000);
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
