import { Text } from "react-email"
import { EMAIL_COLORS } from "@/modules/emails/constants"

type EmailNoteProps = {
  children: React.ReactNode
}

export function EmailNote({ children }: EmailNoteProps) {
  return (
    <Text
      style={{
        maxWidth: 400,
        margin: "28px auto 0",
        fontSize: 14,
        lineHeight: "21px",
        color: EMAIL_COLORS.muted,
        textWrap: "balance",
      }}
    >
      {children}
    </Text>
  )
}
