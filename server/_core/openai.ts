import { ENV } from "./env";
import type { Message } from "./llm";

export type OpenAIResponseFormat = { type: "json_object" } | { type: "text" };

export interface OpenAIInvokeParams {
  messages: Message[];
  model: "gpt-4o" | "gpt-4-turbo";
  response_format?: OpenAIResponseFormat;
  temperature?: number;
  max_tokens?: number;
}

export interface OpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: "assistant";
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * Direct OpenAI API client for GPT-4 Vision and GPT-4 models.
 * Bypasses the Forge LLM wrapper to use real OpenAI APIs.
 */
export async function invokeOpenAI(params: OpenAIInvokeParams): Promise<OpenAIResponse> {
  if (!ENV.openaiApiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  // Normalize messages to OpenAI format
  const normalizedMessages = params.messages.map((msg) => {
    const content = Array.isArray(msg.content) ? msg.content : [msg.content];
    const normalizedContent = content.map((c) => {
      if (typeof c === "string") {
        return { type: "text" as const, text: c };
      }
      return c;
    });

    return {
      role: msg.role,
      content: normalizedContent.length === 1 && normalizedContent[0].type === "text"
        ? normalizedContent[0].text
        : normalizedContent,
    };
  });

  const payload: Record<string, unknown> = {
    model: params.model,
    messages: normalizedMessages,
    temperature: params.temperature ?? 0.7,
    max_tokens: params.max_tokens ?? 2048,
  };

  if (params.response_format) {
    payload.response_format = params.response_format;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ENV.openaiApiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API failed: ${response.status} ${response.statusText} – ${errorText}`);
  }

  return (await response.json()) as OpenAIResponse;
}
