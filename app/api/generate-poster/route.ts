import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

type PosterCopy = {
  headline: string;
  subheadline: string;
  points: string[];
  cta: string;
  imagePrompt: string;
};

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { topic, audience, tone, keyMessage } = body;

    if (!topic || !audience || !tone || !keyMessage) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    const textPrompt = `You are a professional marketing poster copywriter and art director.

The user's input may be in Chinese or English. Understand it, but always produce English output only.

Return valid JSON with this exact structure:
{
  "headline": "",
  "subheadline": "",
  "points": ["", "", ""],
  "cta": "",
  "imagePrompt": ""
}

Rules:
- Output must be English only.
- Headline: under 8 words.
- Subheadline: under 22 words.
- Provide exactly 3 bullet points.
- Each bullet point: under 8 words.
- CTA: under 5 words.
- imagePrompt must be in English.
- imagePrompt must describe a clean commercial poster visual background that matches the campaign.
- imagePrompt should avoid putting large readable text into the image.
- Do not include markdown.
- Do not include explanation outside JSON.

User input:
Poster topic: ${topic}
Target audience: ${audience}
Tone: ${tone}
Key message: ${keyMessage}`;

    const textResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: textPrompt,
    });

    const rawText = textResponse.text?.trim();

    if (!rawText) {
      return NextResponse.json(
        { error: "The Gemini text model returned empty output." },
        { status: 500 }
      );
    }

    let posterCopy: PosterCopy;

    try {
      posterCopy = JSON.parse(rawText) as PosterCopy;
    } catch {
      return NextResponse.json(
        {
          error: "Failed to parse Gemini output as JSON.",
          rawText,
        },
        { status: 500 }
      );
    }

    const imagePrompt = `${posterCopy.imagePrompt}. Vertical marketing poster composition, premium layout space, no prominent readable words, visually striking, high quality.`;

    const imageResponse = await ai.models.generateContent({
      model: "gemini-3.1-flash-image-preview",
      contents: imagePrompt,
    });

    const parts = imageResponse.candidates?.[0]?.content?.parts ?? [];

    let base64Image = "";

    for (const part of parts) {
      if (part.inlineData?.data) {
        base64Image = part.inlineData.data;
        break;
      }
    }

    if (!base64Image) {
      return NextResponse.json(
        { error: "Gemini image generation returned no image data." },
        { status: 500 }
      );
    }

    const imageUrl = `data:image/png;base64,${base64Image}`;

    return NextResponse.json({
      headline: posterCopy.headline,
      subheadline: posterCopy.subheadline,
      points: posterCopy.points,
      cta: posterCopy.cta,
      imagePrompt: posterCopy.imagePrompt,
      imageUrl,
    });
  } catch (error: unknown) {
    console.error("Gemini poster generation error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown server error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}