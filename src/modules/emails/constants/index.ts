export const VERIFICATION_CODE_PURPOSES = [
  "sign-in",
  "email-verification",
  "forget-password",
  "change-email",
] as const

export const EMAIL_COLORS = {
  background: "#ffffff",
  foreground: "#000000",
  muted: "#555555",
  border: "#dedede",
  secondary: "#155dfc",
} as const

export const EMAIL_FONTS = {
  heading: "Marcellus, Georgia, 'Times New Roman', serif",
  sans: "'Inter Tight', Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif",
} as const

export const EMAIL_RADIUS = 8

export const EMAIL_WIDTH = 640

export const EMAIL_ARTWORK_WIDTH = 600

export const EMAIL_LOGO = {
  path: "/email/logo.png",
  width: 80,
  height: 28,
} as const

export const ENVELOPE_ARTWORK = {
  en: { path: "/email/envelope-en.png" },
  fr: { path: "/email/envelope-fr.png" },
} as const

export const MASCOT_ARTWORK = {
  code: { path: "/email/mascot-code.png" },
  reset: { path: "/email/mascot-reset.png" },
  password: { path: "/email/mascot-password.png" },
  signIn: { path: "/email/mascot-sign-in.png" },
} as const

export const WELCOME_PRINCIPLES = ["mailbox", "approval", "history"] as const

export const EMAIL_STYLESHEET = `
@font-face {
  font-family: 'Marcellus';
  font-weight: 400;
  src: url(https://fonts.gstatic.com/s/marcellus/v14/wEO_EBrOk8hQLDvIAF81VvoK.woff2) format('woff2');
}
@font-face {
  font-family: 'Inter Tight';
  font-weight: 400 600;
  src: url(https://fonts.gstatic.com/s/intertight/v9/NGSwv5HMAFg6IuGlBNMjxLsH8ag.woff2) format('woff2');
}
@media (max-width: 600px) {
  .email-outer { padding: 0 !important; }
  .email-card { padding: 12px 8px 0 !important; }
  .email-block { padding: 32px 20px 40px !important; }
  .email-h1 { font-size: 32px !important; }
  .email-h2 { font-size: 26px !important; }
  .email-code { font-size: 60px !important; }
  .email-detail { padding: 12px 0 !important; font-size: 14px !important; }
}
`
