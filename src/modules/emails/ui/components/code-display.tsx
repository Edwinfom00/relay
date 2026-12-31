import { Text } from "react-email"

type CodeDisplayProps = {
  code: string
  fontSize?: number
}

export function CodeDisplay({ code, fontSize = 88 }: CodeDisplayProps) {
  return (
    <Text
      className="email-code"
      style={{
        margin: "36px 0 0",
        paddingLeft: "0.12em",
        fontSize,
        lineHeight: 1.1,
        fontWeight: 600,
        letterSpacing: "0.12em",
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
      }}
    >
      {code}
    </Text>
  )
}
