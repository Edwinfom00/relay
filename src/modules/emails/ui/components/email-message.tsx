import { EMAIL_COLORS } from "@/modules/emails/constants"
import { EmailText } from "./email-text"
import { EmailTitle } from "./email-title"

type EmailMessageProps = {
  title: string
  description: string
}

export function EmailMessage({ title, description }: EmailMessageProps) {
  return (
    <>
      <EmailTitle>{title}</EmailTitle>
      <EmailText
        style={{
          maxWidth: 400,
          margin: "16px auto 0",
          color: EMAIL_COLORS.muted,
          textWrap: "balance",
        }}
      >
        {description}
      </EmailText>
    </>
  )
}
