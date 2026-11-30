import rateLimit from 'express-rate-limit';

// Global Limiter: 100 requests per 15 minutes
export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: 'Too many requests from this IP, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
});

// Strict Limiter for AI endpoints: 20 requests per 15 minutes
export const strictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { error: 'Too many AI requests, please ease up to conserve resources.' },
    standardHeaders: true,
    legacyHeaders: false,
});

// Contact form: forwards to Telegram, so keep it tight to prevent spam.
export const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: { error: 'Too many messages, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
