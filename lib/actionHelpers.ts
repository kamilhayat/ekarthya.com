import { StatusCodes } from 'http-status-codes';

export { StatusCodes };

export class AppError extends Error {
  public statusCode: number;

  constructor(
    message: string,
    statusCode: number = StatusCodes.INTERNAL_SERVER_ERROR,
  ) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function toPlainObject<T>(data: T): T {
  if (data === null || data === undefined) return data;
  return JSON.parse(JSON.stringify(data));
}

export function handleServerError(
  error: unknown,
  fallbackMessage = 'An unexpected server error occurred',
  defaultStatusCode: number = StatusCodes.INTERNAL_SERVER_ERROR,
): never {
  let errorMessage = fallbackMessage;
  let statusCode = defaultStatusCode;

  if (error instanceof AppError) {
    errorMessage = error.message;
    statusCode = error.statusCode;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  console.error(
    `[Server Action Error ${statusCode}] ${fallbackMessage}:`,
    error,
  );
  throw new Error(errorMessage || fallbackMessage);
}
