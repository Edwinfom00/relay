export type AuthorizationRequest = {
  redirectUri: string
  state: string
  codeChallenge: string
  address: string
}

export type OAuthClient = {
  clientId: string
  clientSecret: string
}

export type AccountLookup =
  | { status: "found"; address: string }
  | { status: "no-mailbox" }

export type OAuthAdapter = {
  tokenUrl: string
  revokeUrl?: string
  requiredScopes: string[]
  readClient: () => OAuthClient | undefined
  authorizationUrl: (clientId: string, request: AuthorizationRequest) => URL
  lookUpAccount: (accessToken: string) => Promise<AccountLookup>
}
