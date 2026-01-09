
import { GoogleGenAI, Type } from "@google/genai";
import { Song } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchSongs = async (query: string): Promise<Song[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Search for songs or artists related to "${query}". Return a list of 10 real songs from around the world. Ensure variety and accuracy. Format as JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            artist: { type: Type.STRING },
            album: { type: Type.STRING },
            year: { type: Type.STRING },
            duration: { type: Type.STRING },
            thumbnail: { type: Type.STRING, description: "Use https://picsum.photos/seed/{id}/200/200" },
            youtubeId: { type: Type.STRING },
          },
          required: ["id", "title", "artist", "album", "year", "duration", "thumbnail"],
        },
      },
    },
  });

  try {
    const results = JSON.parse(response.text);
    return results.map((s: any) => ({
      ...s,
      youtubeMusicUrl: s.youtubeId ? `https://music.youtube.com/watch?v=${s.youtubeId}` : `https://music.youtube.com/search?q=${encodeURIComponent(s.title + ' ' + s.artist)}`
    }));
  } catch (e) {
    console.error("Failed to parse search results", e);
    return [];
  }
};

export const getRecommendations = async (song: Song): Promise<Song[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Recommend 10 songs similar to "${song.title}" by "${song.artist}". Return a JSON list of real songs.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            artist: { type: Type.STRING },
            album: { type: Type.STRING },
            year: { type: Type.STRING },
            thumbnail: { type: Type.STRING, description: "Use https://picsum.photos/seed/{id}/100/100" },
            youtubeId: { type: Type.STRING },
          },
          required: ["id", "title", "artist", "album", "year", "thumbnail"],
        },
      },
    },
  });

  try {
    const results = JSON.parse(response.text);
    return results.map((s: any) => ({
      ...s,
      youtubeMusicUrl: s.youtubeId ? `https://music.youtube.com/watch?v=${s.youtubeId}` : `https://music.youtube.com/search?q=${encodeURIComponent(s.title + ' ' + s.artist)}`
    }));
  } catch (e) {
    console.error("Failed to parse recommendations", e);
    return [];
  }
};
