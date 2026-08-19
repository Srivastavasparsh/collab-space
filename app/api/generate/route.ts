import { streamText } from 'ai'
import { google } from '@ai-sdk/google'

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json()

        const result = await streamText({
            // FIX: Upgraded to 2.5 Flash since 1.5 Flash is retired
            model: google('gemini-2.5-flash'),
            prompt: `You are a helpful AI writing assistant embedded in a document editor. 
      Please improve, expand, or rewrite the following text: ${prompt}`,
        })

        return result.toTextStreamResponse()

    } catch (error) {
        console.error('AI Generation Error:', error)
        return new Response('Internal Server Error', { status: 500 })
    }
}