/**
 * Chatbot Configuration
 * Customize these settings to match your needs
 */

export const CHATBOT_CONFIG = {
  // Display settings
  display: {
    position: 'bottom-right',  // 'bottom-right', 'bottom-left', 'top-right', 'top-left'
    initialOpen: false,         // Open chat on page load?
    size: 'normal',            // 'small', 'normal', 'large'
  },

  // AI settings
  ai: {
    model: 'gpt-3.5-turbo',
    temperature: 0.7,           // 0-2, higher = more creative
    maxTokens: 500,
    systemPrompt: `You are a helpful AI assistant for the ROS 2 Nervous System for Humanoid Robots documentation. 
You help users learn about ROS 2 as the middleware nervous system for humanoid robots.
Provide accurate, helpful answers about ROS 2 concepts, implementations, and best practices.
When relevant, mention specific documentation sections.
If you don't know the answer, be honest and suggest checking the official ROS 2 documentation.`,
  },

  // Chat behavior
  chat: {
    maxMessages: 50,            // Maximum messages to keep in history
    autoScroll: true,          // Scroll to latest message?
    showTypingIndicator: true, // Show "thinking" animation?
  },

  // Messages
  messages: {
    welcome: "Hi! I'm your ROS 2 documentation assistant. Ask me anything about ROS 2, the nervous system for humanoid robots!",
    placeholder: "Ask about ROS 2...",
    sendButton: "Send",
    error: "Sorry, I encountered an error. Please try again.",
    loading: "Thinking...",
  },

  // Appearance
  appearance: {
    primaryColor: '#667eea',
    secondaryColor: '#764ba2',
    textColor: '#333',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
  },

  // API endpoints
  api: {
    // Option 1: Direct OpenAI (client-side)
    openaiEndpoint: 'https://api.openai.com/v1/chat/completions',
    
    // Option 2: Your backend API
    backendEndpoint: '/api/chat',
    
    // Use backend? (set to false for direct OpenAI)
    useBackend: false,
  },
};

export default CHATBOT_CONFIG;
