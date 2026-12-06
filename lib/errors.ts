import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** An error with an HTTP status, thrown by services and turned into a JSON response or form message. */
export class AppError extends Error {
  constructor(
    public status: 400 | 401 | 403 | 404 | 409,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const unauthorized = () => new AppError(401, "You need to log in first.");
export const forbidden = () => new AppError(403, "You are not allowed to do this.");
export const notFound = (what: string) => new AppError(404, `${what} not found.`);

/** First readable message from a Zod error, e.g. "Price must be at least Rs 1,000." */
export function zodMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}

/**
 * Turns any thrown error into the app's JSON error shape: { "error": "message" }.
 * Unknown errors are logged on the server and reported as a plain 500, never with a stack trace.
 */
export function errorResponse(error: unknown): NextResponse<{ error: string }> {
  if (error instanceof AppError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof ZodError) return NextResponse.json({ error: zodMessage(error) }, { status: 400 });
  if (error instanceof SyntaxError) return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  console.error(error);
  return NextResponse.json({ error: "Something went wrong on the server." }, { status: 500 });
}

/** Message for a Server Action form: AppError / Zod messages are safe to show, anything else is generic. */
export function actionMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof ZodError) return zodMessage(error);
  console.error(error);
  return "Something went wrong. Please try again.";
}

/** Reads a JSON body, answering 400 for a broken body. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "Request body must be valid JSON.");
  }
}

/** MongoDB ids are 24 hex characters. Anything else cannot exist, so it is a 404 rather than a crash. */
export function isObjectId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}
