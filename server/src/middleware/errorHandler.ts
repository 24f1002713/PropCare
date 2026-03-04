import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error('[Error]', err.message);

  if (err.message.includes('Only JPEG')) {
    return res.status(400).json({ success: false, error: err.message });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, error: err.message });
  }

  return res.status(500).json({ success: false, error: 'Internal server error' });
}
