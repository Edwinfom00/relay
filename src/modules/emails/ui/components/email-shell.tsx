import {
  Body,
  Column,
  Container,
  Head,
  Html,
  Img,
  Preview,
  Row,
  Section,
  Text,
} from "react-email"
import { appUrl } from "@/lib/app-url"
import type { Locale } from "@/lib/i18n/config"
import { createEmailTranslator } from "@/lib/i18n/translator"
import {
  EMAIL_COLORS,
  EMAIL_FONTS,
  EMAIL_LOGO,
  EMAIL_STYLESHEET,
  EMAIL_WIDTH,
} from "@/modules/emails/constants"

type EmailShellProps = {
  locale: Locale
  preview: string
  topic: string
  reason: string
  children: React.ReactNode
}

const LOGO_ALT = "Relay"

const smallText = {
  margin: 0,
  fontSize: 13,
  lineHeight: "20px",
  color: EMAIL_COLORS.muted,
}

export function EmailShell({
  locale,
  preview,
  topic,
  reason,
  children,
}: EmailShellProps) {
  const t = createEmailTranslator(locale)

  return (
    <Html lang={locale}>
      <Head>
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
        <style dangerouslySetInnerHTML={{ __html: EMAIL_STYLESHEET }} />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          backgroundColor: EMAIL_COLORS.background,
          color: EMAIL_COLORS.foreground,
          fontFamily: EMAIL_FONTS.sans,
        }}
      >
        <Container
          className="email-outer"
          style={{ maxWidth: EMAIL_WIDTH, padding: "32px 0" }}
        >
          <Section style={{ backgroundColor: EMAIL_COLORS.background }}>
            <Row>
              <Column className="email-card" style={{ padding: "16px 20px 0" }}>
                <Row>
                  <Column style={{ padding: "4px 16px 16px" }}>
                    <Img
                      src={appUrl(EMAIL_LOGO.path)}
                      alt={LOGO_ALT}
                      width={EMAIL_LOGO.width}
                      height={EMAIL_LOGO.height}
                    />
                  </Column>
                  <Column align="right" style={{ padding: "4px 16px 16px" }}>
                    <Text style={smallText}>{topic}</Text>
                  </Column>
                </Row>
                {children}
                <Section>
                  <Row>
                    <Column
                      align="center"
                      style={{ padding: "36px 24px 44px", textAlign: "center" }}
                    >
                      <Text style={{ ...smallText, fontWeight: 500 }}>
                        {t("shared.tagline")}
                      </Text>
                      <Text style={{ ...smallText, marginTop: 12 }}>
                        {reason}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              </Column>
            </Row>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
