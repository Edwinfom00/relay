import { Column, Row, Section } from "react-email"
import { EMAIL_COLORS } from "@/modules/emails/constants"

type DetailCardProps = {
  items: { label: string; value: string }[]
}

const cell = {
  padding: "14px 0",
  fontSize: 15,
  lineHeight: "22px",
  borderTop: `1px solid ${EMAIL_COLORS.border}`,
  verticalAlign: "top",
} as const

export function DetailCard({ items }: DetailCardProps) {
  return (
    <Section
      style={{
        marginTop: 32,
        borderBottom: `1px solid ${EMAIL_COLORS.border}`,
      }}
    >
      {items.map(({ label, value }) => (
        <Row key={label}>
          <Column
            align="left"
            className="email-detail"
            width="30%"
            style={{ ...cell, color: EMAIL_COLORS.muted }}
          >
            {label}
          </Column>
          <Column
            align="right"
            className="email-detail"
            style={{
              ...cell,
              fontWeight: 500,
              wordBreak: "break-word",
            }}
          >
            {value}
          </Column>
        </Row>
      ))}
    </Section>
  )
}
