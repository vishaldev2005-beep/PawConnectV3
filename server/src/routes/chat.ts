import { Router, Request, Response } from 'express';
import { env } from '../config/env';

const router = Router();

const SYSTEM_PROMPT = `You are PawConnect's friendly help assistant. PawConnect is an NGO platform that helps rescue, rehabilitate, and rehome stray dogs.

Here's what PawConnect offers:
- **Report a Stray**: Users can report stray dogs they spot, with photos and location. Reports get a Case ID (PAW-YYYY-NNNNN) for tracking.
- **Track a Case**: Anyone can track their report status using the Case ID. Statuses: Pending → Verified → In Progress → In Medical Care → Rescued → Closed.
- **Adopt a Dog**: Browse rescued dogs available for adoption and submit an adoption application.
- **Surrender a Dog**: If someone can no longer care for their dog, they can submit a surrender request.
- **Donate**: Support PawConnect's rescue operations through donations.
- **Stories**: Read heartwarming rescue and adoption stories.

Keep responses concise (2-3 sentences max), friendly, and helpful. If someone asks something unrelated to PawConnect or animal welfare, politely redirect them. Do not use markdown formatting — respond in plain text.`;

router.post('/', async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    if (!env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Chat service is not configured' });
      return;
    }

    // Build conversation contents for Gemini
    const contents: any[] = [];

    // Add conversation history
    if (Array.isArray(history)) {
      for (const msg of history) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        });
      }
    }

    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API error:', errorData);
      res.status(502).json({ error: 'Failed to get response from AI' });
      return;
    }

    const data = await response.json();
    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't process that. Please try again.";

    res.json({ reply });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

export default router;
