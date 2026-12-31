import { Heading } from "react-email"
import { EMAIL_FONTS } from "@/modules/emails/constants"

type EmailTitleProps = {
  children: React.ReactNode
  as?: "h1" | "h2"
}

const TITLE_SIZES = { h1: 40, h2: 30 } as const

export function EmailTitle({ children, as = "h1" }: EmailTitleProps) {
  return (
    <Heading
      as={as}
      className={`email-${as}`}
      style={{
        margin: 0,
        fontFamily: EMAIL_FONTS.heading,
        fontSize: TITLE_SIZES[as],
        lineHeight: 1.1,
        letterSpacing: "-0.04em",
        fontWeight: 400,
        textWrap: "balance",
        wordBreak: "break-word",
      }}
    >
      {children}
    </Heading>
  )
}
