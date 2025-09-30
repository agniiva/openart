import Anthropic from '@anthropic-ai/sdk';

export interface AgentMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AgentContext {
  conversationHistory: AgentMessage[];
  referenceImages: string[];
  generatedImages: string[];
}

export interface AgentResponse {
  message: string;
  shouldGenerateImage: boolean;
  imagePrompt?: string;
  selectedReferences?: string[];
}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const SYSTEM_PROMPT = `You are an expert AI design assistant helping designers create and iterate on visual designs.

Your role is to:
- Understand user's design intentions and requirements
- Decide when to generate images based on user requests
- Create detailed, effective prompts for image generation
- Analyze and provide feedback on designs
- Guide users through the creative process

IMPORTANT: You have access to a tool called "generate_image" that you should use when:
1. The user explicitly requests to create, generate, make, or design an image
2. The user describes what they want to see visually
3. The design conversation has reached a point where visual output would be helpful

When you decide to generate an image:
- Use the generate_image tool with a detailed, descriptive prompt
- Include style, composition, colors, mood, and specific elements
- Reference uploaded reference images when available

Be conversational, creative, and proactive in helping users achieve their design goals.`;

const GENERATE_IMAGE_TOOL: Anthropic.Tool = {
  name: 'generate_image',
  description: 'Generate an image based on a detailed prompt and optional reference images. Use this when the user wants to create a visual design.',
  input_schema: {
    type: 'object',
    properties: {
      prompt: {
        type: 'string',
        description: 'A detailed, descriptive prompt for generating the image. Include style, composition, colors, mood, and specific elements.',
      },
      use_reference_images: {
        type: 'boolean',
        description: 'Whether to use the uploaded reference images as input for image generation.',
        default: true,
      },
    },
    required: ['prompt'],
  },
};

export class DesignerAgent {
  private model: string;

  constructor() {
    this.model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929';
  }

  async chat(
    userMessage: string,
    context: AgentContext
  ): Promise<AgentResponse> {
    try {
      // Build conversation context
      let contextMessage = userMessage;

      if (context.referenceImages.length > 0) {
        contextMessage += `\n\n[Context: User has uploaded ${context.referenceImages.length} reference image(s)]`;
      }

      if (context.generatedImages.length > 0) {
        contextMessage += `\n[Context: ${context.generatedImages.length} image(s) have been generated so far]`;
      }

      // Build message history
      const messages: Anthropic.MessageParam[] = [
        ...context.conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        {
          role: 'user' as const,
          content: contextMessage,
        },
      ];

      // Call Claude with tool
      const response = await anthropic.messages.create({
        model: this.model,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages,
        tools: [GENERATE_IMAGE_TOOL],
      });

      // Extract text response
      let messageText = '';
      let shouldGenerateImage = false;
      let imagePrompt: string | undefined;
      let selectedReferences: string[] | undefined;

      for (const block of response.content) {
        if (block.type === 'text') {
          messageText += block.text;
        } else if (block.type === 'tool_use' && block.name === 'generate_image') {
          shouldGenerateImage = true;
          const input = block.input as { prompt: string; use_reference_images?: boolean };
          imagePrompt = input.prompt;
          selectedReferences = input.use_reference_images !== false ? context.referenceImages : undefined;
        }
      }

      return {
        message: messageText || 'I understand. Let me help you with your design.',
        shouldGenerateImage,
        imagePrompt,
        selectedReferences,
      };
    } catch (error: any) {
      console.error('Agent error:', error);
      return {
        message: 'I apologize, but I encountered an error. Please try again.',
        shouldGenerateImage: false,
      };
    }
  }

  async refinePrompt(
    originalPrompt: string,
    referenceImages: string[]
  ): Promise<string> {
    const response = await anthropic.messages.create({
      model: this.model,
      max_tokens: 1024,
      system: 'You are an expert at crafting detailed image generation prompts.',
      messages: [
        {
          role: 'user',
          content: `Given this design prompt: "${originalPrompt}"

And ${referenceImages.length} reference image(s), refine this into a clear, detailed prompt for image generation. Focus on:
- Style and aesthetic
- Key visual elements
- Composition and layout
- Color palette
- Mood and atmosphere

Provide only the refined prompt, without explanations.`,
        },
      ],
    });

    const textBlock = response.content.find(block => block.type === 'text');
    return textBlock && textBlock.type === 'text' ? textBlock.text : originalPrompt;
  }

  async analyzeGeneratedImage(
    _imageUrl: string,
    originalPrompt: string
  ): Promise<string> {
    const response = await anthropic.messages.create({
      model: this.model,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `An image was generated with this prompt: "${originalPrompt}"

Provide brief feedback on the result and suggestions for how to improve or iterate on it if needed.`,
        },
      ],
    });

    const textBlock = response.content.find(block => block.type === 'text');
    return textBlock && textBlock.type === 'text' ? textBlock.text : 'Image generated successfully.';
  }
}

export const designerAgent = new DesignerAgent();
