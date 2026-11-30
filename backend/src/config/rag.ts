/**
 * RAG Pipeline Configuration
 */
export const RAGConfig = {
    // Confidence gate: if the best-matching chunk's cosine similarity is below this,
    // the LLM is never called and the fallback message is returned instead
    // (prevents answers that aren't grounded in the video). Tune with RAG_CONFIDENCE_THRESHOLD.
    confidenceThreshold: Number(process.env.RAG_CONFIDENCE_THRESHOLD) || 0.35,

    // Fallback response when no relevant content is found
    fallbackMessage: "I couldn't find relevant information about that in this video.",
};

export default RAGConfig;
