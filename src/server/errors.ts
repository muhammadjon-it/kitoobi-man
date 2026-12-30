export type ErrorCode = "validation" | "auth_required" | "forbidden" | "not_found" | "locked" | "limit" | "service_down" | "conflict" | "internal";

const STATUS: Record<ErrorCode, number> = {
  validation: 400,
  auth_required: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  locked: 429,
  limit: 429,
  service_down: 503,
  internal: 500,
};

/** An expected refusal; routes turn it into `{ ok: false, error }`. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly fields?: Record<string, string>,
    readonly extra?: Record<string, unknown>,
  ) {
    super(code);
  }

  get status(): number {
    return STATUS[this.code];
  }
}
