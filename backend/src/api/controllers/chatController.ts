import { Request, Response } from 'express';
import { ragPipeline } from '../../rag/pipeline';

const MAX_MESSAGE_CHARS = 2000;

export const chatController = {
    /**
     * Handles incoming chat messages by delegating to the RAG pipeline.
     * Preserves existing API contract (request body: { message }, response: { reply }).
     */
    sendMessage: async (req: Request, res: Response) => {
        try {
            const message = typeof req.body?.message === 'string' ? req.body.message.slice(0, MAX_MESSAGE_CHARS) : '';
            // Coerce to string: a JSON object here (e.g. {"$ne": null}) would become a MongoDB operator.
            const videoId = typeof req.body?.videoId === 'string' ? req.body.videoId : undefined;

            if (!message.trim()) {
                return res.status(400).json({ error: 'Message is required' });
            }

            console.log(`[CHAT] Received message: "${message}" for videoId: ${videoId || 'ALL'}`);

            // Delegate to the central RAG pipeline with optional videoId filter
            const result = await ragPipeline.process(message, videoId);

            res.status(200).json({
                answer: result.answer,
                sources: result.sources // Including sources for transparency
            });
        } catch (error: any) {
            console.error('Chat Controller Error:', error);
            res.status(500).json({
                message: 'Error processing chat message'
            });
        }
    },

    /**
     * High-performance SSE controller for flowy chat responses.
     */
    streamMessage: async (req: Request, res: Response) => {
        try {
            const message = typeof req.body?.message === 'string' ? req.body.message.slice(0, MAX_MESSAGE_CHARS) : '';
            // Coerce to string: a JSON object here (e.g. {"$ne": null}) would become a MongoDB operator.
            const videoId = typeof req.body?.videoId === 'string' ? req.body.videoId : undefined;
            if (!message.trim()) return res.status(400).json({ error: 'Message is required' });

            // Set SSE Headers
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            res.flushHeaders(); 

            console.log(`[STRM] Opening flow for: "${message}"`);

            const result = await ragPipeline.processStream(message, videoId, (chunk) => {
                res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
            });

            // Send metadata (sources) and close
            res.write(`data: ${JSON.stringify({ done: true, sources: result.sources })}\n\n`);
            res.end();

        } catch (error: any) {
            console.error('Streaming Controller Error:', error);
            res.write(`data: ${JSON.stringify({ error: 'Failed to generate a response.' })}\n\n`);
            res.end();
        }
    },

    getChatHistory: async (req: Request, res: Response) => {
        try {
            // Placeholder for chat history retrieval from DB
            res.status(200).json({ history: [] });
        } catch (error: any) {
            res.status(500).json({
                message: 'Error retrieving chat history'
            });
        }
    }
};