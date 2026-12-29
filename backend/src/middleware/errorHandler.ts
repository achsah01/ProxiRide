import type { ErrorRequestHandler, RequestHandler } from 'express';
import { HttpError } from '../services/httpError';
import { RouteServiceError } from '../services/googleRoutesService';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ success: false, message: 'Unknown API endpoint.' });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof HttpError || error instanceof RouteServiceError) {
    res.status(error.statusCode).json({ success: false, message: error.message });
    return;
  }
  // Bad or oversized JSON from the body parser.
  if (error?.type === 'entity.parse.failed' || error?.type === 'entity.too.large') {
    res.status(error.status).json({ success: false, message: 'Invalid request body.' });
    return;
  }
  // Two requests changed the same rows at once.
  if (error?.code === 'P2034') {
    res.status(409).json({ success: false, message: 'Someone else updated this just now. Please retry.' });
    return;
  }

  console.error('Request failed:', error);
  res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
};
