import { Button, Section } from "react-email"
import { EMAIL_COLORS } from "@/modules/emails/constants"

type EmailButtonProps = {
  href: string
  children: React.ReactNode
}

export function EmailButton({ href, children }: EmailButtonProps) {
  return (
    <Section style={{ marginTop: 28, textAlign: "center" }}>
      <Button
        href={href}
        style={{
          padding: "14px 24px",
          borderRadius: 6,
          backgroundColor: EMAIL_COLORS.foreground,
          color: EMAIL_COLORS.background,
          fontSize: 16,
          lineHeight: "20px",
          fontWeight: 500,
        }}
      >
        {children}
      </Button>
    </Section>
  )
}
