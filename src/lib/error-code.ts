export class CodedError extends Error {
  readonly code: string

  constructor(code: string) {
    super(code)
    this.name = "CodedError"
    this.code = code
  }
}

function readCode(error: unknown) {
  return typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
    ? error.code
    : undefined
}

export function errorCode(error: unknown) {
  if (!(error instanceof Error)) return "unknown"
  return readCode(error) ?? readCode(error.cause) ?? error.name
}
