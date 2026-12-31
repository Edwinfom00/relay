export const GOOGLE_DOMAIN = "google.com"

export const GOOGLE_PRODUCTS = {
  "google-analytics": ["analytics-"],
  "google-calendar": ["calendar-"],
  "google-cloud": [
    "googlecloud",
    "google-cloud",
    "cloudplatform-",
    "platformnotifications-",
    "noreply-google-cloud",
  ],
  "google-drive": ["drive-"],
  "google-firebase": ["firebase-"],
  "google-gemini": ["google-gemini-", "gemini-"],
  "google-maps": ["google-maps-", "noreply-maps-", "location-history-"],
  "google-meet": ["meetings-", "meet-"],
  "google-photos": ["photos-", "googlephotos-"],
  "google-play": ["googleplay-"],
  "google-tag-manager": ["tagmanager-"],
} as const satisfies Record<string, readonly string[]>

export const SIBLING_PRODUCTS: readonly string[] = ["fintrack", "scout", "velo"]
