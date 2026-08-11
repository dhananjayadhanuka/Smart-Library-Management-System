import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { getApps, initializeApp } from 'firebase-admin/app';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Initialize Firebase Admin
if (!getApps().length) {
  try {
    initializeApp();
    console.log('Firebase Admin initialized');
  } catch (e) {
    console.error('Failed to initialize Firebase Admin:', e);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());


  // API Routes
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { prompt, context } = req.body;
      
      const systemInstruction = "You are an AI Library Assistant. You help students find books, understand library policies, and give summaries of books. Keep your answers concise and helpful.";
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Context: ${context || 'None'}\n\nUser: ${prompt}`,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });
      
      res.json({ text: response.text });
    } catch (error) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: 'Failed to generate AI response' });
    }
  });

  app.post('/api/ai/recommend', async (req, res) => {
    try {
      const { userHistory, categories, query } = req.body;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Based on the user's borrowing history: ${userHistory || 'None'} and favorite categories: ${categories || 'None'}, recommend 3 books for this query: "${query}". Provide the response as a JSON array of objects with "title", "author", and "reason" keys.`,
        config: {
          responseMimeType: 'application/json',
        }
      });
      
      res.json(JSON.parse(response.text || '[]'));
    } catch (error) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: 'Failed to generate recommendations' });
    }
  });

  app.post('/api/ai/summarize', async (req, res) => {
    try {
      const { description } = req.body;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Provide a short 2-3 sentence summary of this book's topic, difficulty, and target audience based on this description: ${description}`,
      });
      
      res.json({ summary: response.text });
    } catch (error) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: 'Failed to generate summary' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
