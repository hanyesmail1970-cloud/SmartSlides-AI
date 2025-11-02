import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Slide, Presentation, VisualElement } from '../types';

// Fix: Per coding guidelines, initialize GoogleGenAI directly with process.env.API_KEY.
// The API key is assumed to be pre-configured and available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const visualSchema = {
    type: Type.OBJECT,
    properties: {
        type: {
            type: Type.STRING,
            enum: ['image', 'chart', 'statistic'],
            description: "The type of visual element to display."
        },
        description: {
            type: Type.STRING,
            description: "A detailed description for the visual. If type is 'image', this is a prompt for an image generator. If 'chart', it describes the chart. If 'statistic', it's the statistic itself."
        }
    },
    required: ['type', 'description']
};

const slideSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'The main title of the slide. Should be concise.',
    },
    content: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'An array of strings, where each string is a bullet point for the slide content. Keep points brief. Use empty array for title_only or section_header layouts.',
    },
    layout: {
      type: Type.STRING,
      enum: ['title_and_content', 'title_only', 'section_header'],
      description: 'The layout type for the slide. Use section_header for chapter breaks.'
    },
    speakerNotes: {
        type: Type.STRING,
        description: "Speaker notes for the presenter for this specific slide. Should be a short paragraph."
    },
    visual: {
        ...visualSchema,
        description: "An optional visual element to accompany the slide's content. Only include if it adds significant value."
    }
  },
  required: ['title', 'content', 'layout'],
};

const presentationSchema = {
  type: Type.OBJECT,
  properties: {
    slides: {
      type: Type.ARRAY,
      items: slideSchema,
      description: 'The array of 7-10 slide objects that make up the presentation.',
    },
    title: {
        type: Type.STRING,
        description: 'An overall title for the entire presentation.'
    }
  },
  required: ['slides', 'title']
};

const generatePresentation = async (prompt: string): Promise<Presentation> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: presentationSchema,
      temperature: 0.7,
    },
  });

  const rawResponse = response.text;
  const jsonResponse = JSON.parse(rawResponse);

  const slidesWithIds = jsonResponse.slides.map((slide: Omit<Slide, 'id'>) => ({
    ...slide,
    id: crypto.randomUUID(),
  }));

  return { title: jsonResponse.title, slides: slidesWithIds };
}

export const generateSlidesFromPdfText = async (text: string, fileName: string): Promise<Presentation> => {
  const prompt = `Convert the following text extracted from a PDF document named "${fileName}" into a professional presentation.
  The presentation should be a summary and interpretation of the document's key points.
  Structure the content logically with a clear introduction, body, and conclusion. Do not include a "Thank you" or "Q&A" slide.
  For each slide, where appropriate, suggest a relevant visual element (like an image, a key statistic, or a chart description) to enhance the content.
  The provided text is: "${text.substring(0, 10000)}".
  The output must be a JSON object following the specified schema.`;
  return generatePresentation(prompt);
};

export const generateSlidesFromTopic = async (topic: string): Promise<Presentation> => {
    const prompt = `Create a professional presentation about: "${topic}".
    Generate a concise and engaging slide deck with about 7-10 slides. Ensure the content is structured logically with a clear introduction, body, and conclusion. Do not include a "Thank you" or "Q&A" slide.
    For each slide, where appropriate, include a suggestion for a relevant visual element (an image description, a chart idea, or a key statistic) to make the slide more engaging.
    The output must be a JSON object following the specified schema.`;
    return generatePresentation(prompt);
}

export const generateSlidesFromUrl = async (url: string): Promise<Presentation> => {
    const prompt = `Please act as a web crawler. Fetch the main content from the URL: ${url}.
    After fetching, analyze the content and create a professional presentation summarizing its key points.
    The presentation should have 7-10 slides, structured logically with an introduction, body, and conclusion. Do not include a "Thank you" or "Q&A" slide.
    For each slide, where appropriate, suggest a relevant and descriptive visual element (like an image, a key statistic, or a chart description) to enhance the content.
    The output must be a JSON object following the specified schema.`;
    return generatePresentation(prompt);
};

export const generateImageFromPrompt = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: prompt }],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }
    
    throw new Error("Image generation failed or returned no data.");
};