import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function polishResumeText(text: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are a world-class career coach. Rewrite the following resume bullet point or section to be more impactful, professional, and achievement-oriented. Keep it concise.
    
    Text: "${text}"
    
    Return ONLY the polished text.`,
  });

  return response.text;
}

export async function matchJD(resumeText: string, jdText: string, jdImage?: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing.");
  }

  const parts: any[] = [
    {
      text: `You are a world-class career coach and HR expert. Your task is to match a user's resume with a Job Description (JD).
      
      Resume Content:
      "${resumeText}"
      
      Job Description (Text):
      "${jdText}"
      
      If an image of the JD is provided, use it to supplement the text description.
      
      Please provide the following in JSON format:
      1. keywords: An array of key skills or requirements extracted from the JD (e.g., ["Python", "Communication Skills", "Project Management"]).
      2. score: A comprehensive score (0-100) based on:
         - Past experience relevance.
         - Education match.
         - Presence of key skills.
         - Work experience years match.
      3. suggestions: A list of AI-driven optimization suggestions for the resume. 
         - Each suggestion MUST be an object with:
           - "title": A short, impactful title for the suggestion.
           - "description": The detailed optimization advice.
           - "example": A high-quality example text (范文) that the user can directly use or adapt, based on the suggestion.
         - Use structured language.
         - Apply appropriate frameworks like "STAR" or "McKinsey SCQR" based on the content.
         - Be specific and actionable.
      
      Return ONLY the JSON object.`
    }
  ];

  if (jdImage) {
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: jdImage.split(',')[1]
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts },
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function processVoiceInput(transcribedText: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are a world-class resume writer. The user has provided a messy, verbal description of their background. 
    Your task is to:
    1. Transcribe and clean up the text (fix grammar, remove filler words).
    2. Extract and structure the information into professional resume categories:
       - Personal Info (if any)
       - Summary/Introduction
       - Work Experience (Company, Role, Dates, Bullet points)
       - Education
       - Skills
    3. Optimize each entry to be professional and achievement-oriented.
    
    IMPORTANT: The output must be in the same language as the input. If the input is in Chinese, the output JSON values must be in Chinese.
    
    Input Text: "${transcribedText}"
    
    Return the result in JSON format with the following structure:
    {
      "summary": "Professional summary...",
      "experience": [
        { "company": "...", "role": "...", "period": "...", "description": ["...", "..."] }
      ],
      "education": [
        { "school": "...", "degree": "...", "period": "..." }
      ],
      "skills": ["...", "..."],
      "raw_cleaned": "Cleaned up version of the original text"
    }
    
    Return ONLY the JSON object.`,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function investigateCompany(companyName: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `调查企业 "${companyName}"。
    请提供以下信息的详细分析，以帮助求职者了解该公司：
    1. 创始人与法人信息。
    2. 旧业务与新业务形式（业务转型或现状）。
    3. 盈利情况（提供近几年的大致数据或趋势，用于图表展示）。
    4. 公司战略发展方向。
    5. 企业文化与员工评价（从求职者角度）。
    6. 融资情况或上市状态。
    7. 近期重大新闻。

    请以 JSON 格式返回，结构如下：
    {
      "basicInfo": { "founders": "string", "legalRep": "string", "established": "string" },
      "business": { "old": "string", "new": "string", "description": "string" },
      "financials": [ { "year": "string", "revenue": number, "profit": number }, ... ],
      "strategy": "string",
      "culture": "string",
      "recentNews": ["string", "string"],
      "jobSeekerTips": ["string", "string"]
    }
    
    所有文本请使用中文。`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text || "{}");
}
