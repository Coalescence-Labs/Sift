export type AdapterErrorCode =
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "BAD_REQUEST"
  | "UPSTREAM_UNAVAILABLE"
  | "MAPPING_ERROR"
  | "TIMEOUT"
  | "UNKNOWN";

export class AdapterError extends Error {
  readonly code: AdapterErrorCode;
  readonly retryable: boolean;
  readonly sourceId: string;

  constructor(opts: { code: AdapterErrorCode; message: string; sourceId: string; retryable?: boolean; cause?: unknown }) {
    super(opts.message, { cause: opts.cause });
    this.name = "AdapterError";
    this.code = opts.code;
    this.sourceId = opts.sourceId;
    this.retryable = opts.retryable ?? isRetryableByDefault(opts.code);
  }
}

function isRetryableByDefault(code: AdapterErrorCode): boolean {
  return code === "RATE_LIMITED" || code === "UPSTREAM_UNAVAILABLE" || code === "TIMEOUT";
}
