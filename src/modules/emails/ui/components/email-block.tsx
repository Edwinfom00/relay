import { Column, Img, Row, Section } from "react-email"
import { appUrl } from "@/lib/app-url"
import type { EmailArtwork } from "@/modules/emails/@types"
import { EMAIL_ARTWORK_WIDTH, EMAIL_RADIUS } from "@/modules/emails/constants"

type EmailBlockProps = {
  artwork?: EmailArtwork
  children: React.ReactNode
}

export function EmailBlock({ artwork, children }: EmailBlockProps) {
  return (
    <Section>
      {artwork && (
        <Row>
          <Column>
            <Img
              src={appUrl(artwork.path)}
              alt=""
              width={EMAIL_ARTWORK_WIDTH}
              style={{
                width: "100%",
                height: "auto",
                borderRadius: EMAIL_RADIUS,
              }}
            />
          </Column>
        </Row>
      )}
      <Row>
        <Column
          align="center"
          className="email-block"
          style={{ padding: "44px 48px 32px", textAlign: "center" }}
        >
          {children}
        </Column>
      </Row>
    </Section>
  )
}
