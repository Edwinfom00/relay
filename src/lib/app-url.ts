const LOCAL_APP_URL = "http://localhost:3000"

export function appUrl(path: string) {
  return new URL(path, process.env.BETTER_AUTH_URL || LOCAL_APP_URL).toString()
}
