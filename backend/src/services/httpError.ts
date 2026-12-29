// Thrown by route handlers; app.ts turns it into a JSON error response.
export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const requireId = (value: unknown, label: string): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `${label} is required.`);
  }
  return value;
};

export const isValidAddress = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.trim().length > 0 &&
  value.trim().length <= 300 &&
  // eslint-disable-next-line no-control-regex -- Reject control characters in addresses.
  !/[\u0000-\u001f]/.test(value);
