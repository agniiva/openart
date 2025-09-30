# AI Designer Agent

An AI-powered design tool that combines a chat interface with an interactive canvas, built specifically for designers. Create and iterate on designs using AI-generated images with the Nano Banana API and Claude Sonnet 4.5.

## Features

- **Chat Interface**: Conversational AI design assistant powered by Claude Sonnet 4.5 with tool calling
- **Interactive Canvas**: Freely moveable canvas with drawing capabilities using Fabric.js
- **Reference Image Upload**: Upload images directly in chat or via the sidebar
- **AI Image Generation**: Generate images using the Nano Banana API (Replicate)
- **Cloudinary Storage**: All images (reference and generated) are stored in Cloudinary
- **Intelligent Decision Making**: AI agent autonomously decides when to generate images using Claude's tool calling
- **Design Iteration**: Ask questions, get suggestions, and refine your designs

## Setup

### 1. Install Dependencies

Navigate to the project directory:

```bash
cd designer-agent
npm install
```

### 2. Configure Environment Variables

Open the `.env.local` file and add your API keys:

```env
# Replicate API Token for Nano Banana image generation
REPLICATE_API_TOKEN=your_replicate_api_token_here

# Anthropic API Key for Claude Sonnet 4.5
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Cloudinary configuration for image storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Where to get API keys:**
- **Replicate API Token**: Sign up at [replicate.com](https://replicate.com) and get your API token from the account settings
- **Anthropic API Key**: Get your API key from [console.anthropic.com](https://console.anthropic.com)
- **Cloudinary Credentials**: Sign up at [cloudinary.com](https://cloudinary.com) and get your credentials from the dashboard

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

### 1. Upload Reference Images
You have two ways to upload images:
- **Chat Interface**: Click the "📎 Upload Image" button in the chat to upload reference images
- **Sidebar**: Click or drag images into the upload area in the left sidebar
- Upload multiple reference images to guide the AI

### 2. Chat with the AI Assistant
- Describe what you want to create in the chat box
- Ask questions about design decisions
- Request specific modifications or iterations
- The AI agent will understand your intent and decide when to generate images

### 3. Generate Images
- Simply describe what you want: "Create a modern logo with blue tones"
- The AI agent autonomously decides when to generate images based on your conversation
- No need to use specific keywords - the agent understands context
- Generated images are automatically uploaded to Cloudinary and appear on the canvas

### 4. Work on the Canvas
- **Select Mode**: Click objects to move, resize, or rotate them
- **Drawing Mode**: Click the drawing button to sketch directly on the canvas
- **Color & Width**: Adjust brush color and width when in drawing mode
- **Clear**: Remove all objects from the canvas
- **Export**: Download your canvas as a PNG image

## Example Workflow

1. Upload a logo as a reference image
2. Type: "Create a marketing banner with this logo, make it modern and minimalist"
3. The AI assistant will understand your request and generate an image
4. The generated image appears on the canvas
5. Move, resize, or draw annotations on the image
6. Request iterations: "Make it more colorful" or "Add a geometric pattern"

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Canvas**: Fabric.js v6 for interactive canvas manipulation
- **AI Agent**: Claude Sonnet 4.5 via Anthropic SDK with tool calling
- **Image Generation**: Nano Banana (Replicate API)
- **Image Storage**: Cloudinary for cloud-based image hosting

## Project Structure

```
designer-agent/
├── app/
│   ├── api/
│   │   ├── chat/          # Chat API endpoint
│   │   ├── generate/      # Image generation endpoint
│   │   └── upload/        # File upload endpoint
│   └── page.tsx           # Main application page
├── components/
│   ├── chat/              # Chat interface
│   ├── canvas/            # Interactive canvas
│   └── upload/            # Image upload component
├── lib/
│   ├── agent/             # AI agent with tool calling
│   ├── cloudinary.ts      # Cloudinary storage utilities
│   └── nanoBanana.ts      # Nano Banana API integration
└── types/
    └── index.ts           # TypeScript type definitions

```

## Troubleshooting

### Images not generating
- Check that all API keys (Replicate, Anthropic, Cloudinary) are correctly set in `.env.local`
- Ensure you have uploaded at least one reference image
- Verify Cloudinary credentials are valid
- Check the browser console and server logs for errors

### Canvas not responsive
- Try refreshing the page
- Check browser console for JavaScript errors
- Ensure Fabric.js v6 is properly loaded

### Upload not working
- Check file size (should be reasonable image size)
- Ensure supported formats: PNG, JPG, WebP
- Verify Cloudinary credentials and quota
- Check browser console for upload errors

### Agent not deciding to generate images
- Be specific in your requests: "Create...", "Generate...", "Design..."
- Include details about what you want to see
- Make sure reference images are uploaded
- Verify your Anthropic API key is set correctly

## License

MIT
