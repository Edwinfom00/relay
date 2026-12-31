import { Column, Row, Section, Text } from "react-email"
import { EMAIL_COLORS } from "@/modules/emails/constants"

type PrincipleListProps = {
  items: { title: string; description: string }[]
}

export function PrincipleList({ items }: PrincipleListProps) {
  return (
    <Section style={{ marginTop: 28 }}>
      {items.map(({ title, description }) => (
        <Row key={title}>
          <Column
            align="left"
            style={{
              borderTop: `1px solid ${EMAIL_COLORS.border}`,
              padding: "20px 0",
            }}
          >
            <Text
              style={{
                margin: 0,
                fontSize: 17,
                lineHeight: "24px",
                fontWeight: 500,
              }}
            >
              {title}
            </Text>
            <Text
              style={{
                margin: "4px 0 0",
                fontSize: 15,
                lineHeight: "23px",
                color: EMAIL_COLORS.muted,
              }}
            >
              {description}
            </Text>
          </Column>
        </Row>
      ))}
    </Section>
  )
}
