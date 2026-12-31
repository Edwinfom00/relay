import { Text } from "react-email"

type EmailTextProps = {
  children: React.ReactNode
  style?: React.CSSProperties
}

export function EmailText({ children, style }: EmailTextProps) {
  return (
    <Text
      style={{
        margin: "24px 0 0",
        fontSize: 17,
        lineHeight: "26px",
        letterSpacing: "-0.01em",
        ...style,
      }}
    >
      {children}
    </Text>
  )
}
