import { GoogleGenerativeAI } from '@google/generative-ai';

// ═══════════════════════════════════════════
// /api/ocr — Extract text from screenshot
// Uses Gemini Vision to read images
// ═══════════════════════════════════════════

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { image, mimeType } = req.body;

  if (!image) {
    return res.status(400).json({ error: 'No image provided' });
  }

  // Find any available API key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'No AI API key configured for OCR' });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const result = await model.generateContent([
      'Extract ALL text visible in this image. Return ONLY the extracted text, nothing else. If it\'s a chat screenshot, preserve the conversation format with speaker names and messages. If no text is found, return "No text found in image."',
      {
        inlineData: {
          data: image,
          mimeType: mimeType || 'image/png',
        },
      },
    ]);

    const text = result.response.text().trim();

    return res.status(200).json({ text });
  } catch (err) {
    console.error('OCR error:', err);
    return res.status(500).json({ error: 'Failed to extract text from image' });
  }
}

export const config = {
  api: {
    bodyParser: { sizeLimit: '5mb' },
  },
};
