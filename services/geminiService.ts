import { GoogleGenAI, Type } from "@google/genai";
import { SceneBlueprint, AspectRatio, ImageStyle, UploadedMaterial } from "../types";

// Helper to get API client
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Step 1: Analyze the input materials (text + images) and break it down into scenes.
 * This creates the "Record File" (备案) structure.
 */
export const analyzeAndPlanScenes = async (
  materials: UploadedMaterial[],
  manualText: string,
  config: { count: number; style: ImageStyle }
): Promise<SceneBlueprint[]> => {
  const ai = getAiClient();
  
  // Construct the prompt parts
  const parts: any[] = [];

  const systemPrompt = `
    你是一位专业的自媒体视觉导演。
    你的任务是分析提供的所有素材（包含文本、文档和图片），将内容拆解为正好 ${config.count} 个独特的视觉场景。

    对于每个场景：
    1. sourceSegment: 识别它对应的原始素材部分摘要（如果是图片素材，请简述图片内容）。
    2. visualDescription: 创建一个适合 AI 绘画的详细英文提示词 (Prompt)，风格为"${config.style}"。
    3. rationale: 用中文解释为什么选择这个视觉画面来表达该内容（设计理念）。
    
    请综合考虑所有上传的图片和文本信息，确保场景连贯且符合主题。
  `;
  
  parts.push({ text: systemPrompt });

  // Add manual text if exists
  if (manualText.trim()) {
    parts.push({ text: `用户输入的补充文本/脚本:\n"${manualText}"` });
  }

  // Add uploaded materials
  if (materials.length > 0) {
    parts.push({ text: "用户上传的参考素材:" });
    for (const mat of materials) {
      if (mat.type === 'text') {
        parts.push({ text: `[文本文件: ${mat.name}]\n内容:\n${mat.data}` });
      } else if (mat.type === 'image' || mat.type === 'pdf') {
        parts.push({ 
          inlineData: {
            mimeType: mat.mimeType || (mat.type === 'pdf' ? 'application/pdf' : 'image/jpeg'),
            data: mat.data // base64 without prefix
          }
        });
        parts.push({ text: `[${mat.type === 'pdf' ? 'PDF文档' : '图片文件'}: ${mat.name}]` });
      }
    }
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            sourceSegment: { type: Type.STRING, description: "对应的原始内容摘要" },
            visualDescription: { type: Type.STRING, description: "用于生成的英文绘画提示词" },
            rationale: { type: Type.STRING, description: "中文设计理念说明" },
          },
          required: ["id", "sourceSegment", "visualDescription", "rationale"],
        },
      },
    },
  });

  const jsonStr = response.text || "[]";
  try {
    return JSON.parse(jsonStr) as SceneBlueprint[];
  } catch (e) {
    console.error("Failed to parse plan JSON", e);
    throw new Error("Failed to generate a valid scene plan.");
  }
};

/**
 * Step 2: Generate the actual image for a specific scene.
 */
export const generateSceneImage = async (
  prompt: string,
  aspectRatio: AspectRatio
): Promise<string> => {
  const ai = getAiClient();
  
  try {
    // 使用 gemini-2.5-flash-image 模型，该模型更稳定且支持常规图像生成
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          // imageSize is NOT supported in gemini-2.5-flash-image
        },
      },
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image generation failed", error);
    throw error;
  }
};

/**
 * Step 3: Generate a short video based on the image and prompt.
 */
export const generateSceneVideo = async (
  prompt: string,
  imageBase64: string,
  mimeType: string = 'image/png'
): Promise<string> => {
  // Check for Veo specific API key selection if needed (handled in UI usually, but good to be safe)
  // Here we just instantiate the client which uses process.env.API_KEY
  const ai = getAiClient();

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt, // Use the visual description as prompt
      image: {
        imageBytes: imageBase64,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        // Aspect ratio is usually inferred from input image for img2video
      }
    });

    // Polling for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await ai.operations.getVideosOperation({operation: operation});
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) {
      throw new Error("Video generation completed but no URI returned.");
    }

    // Append API Key for download
    return `${videoUri}&key=${process.env.API_KEY}`;
  } catch (error) {
    console.error("Video generation failed", error);
    throw error;
  }
};