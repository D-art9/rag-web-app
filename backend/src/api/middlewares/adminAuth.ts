import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

/**
 * Protects destructive endpoints (deleting videos / wiping the library).
 * Requires the `x-admin-token` header to match the ADMIN_TOKEN env var.
 * If ADMIN_TOKEN is not configured, these endpoints are disabled entirely,
 * so a public demo can never be wiped by an anonymous visitor.
 */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const expected = process.env.ADMIN_TOKEN;
    const provided = req.header('x-admin-token') || '';
    if (!expected) {
        return res.status(403).json({ error: 'Deleting is disabled on this deployment.' });
    }
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(403).json({ error: 'Admin token required.' });
    }
    next();
};
