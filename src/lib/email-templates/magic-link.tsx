import * as React from 'react'
import { EmailBrand, emailBrand } from './brand'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head>
      <style>{darkModeCss}</style>
    </Head>
    <Preview>Your login link for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <EmailBrand />
        <Heading style={h1}>Your login link</Heading>
        <Text style={text}>
          Click the button below to log in to {siteName}. This link will expire
          shortly.
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Log In
        </Button>
        <Text style={footer}>
          If you didn't request this link, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '32px 24px', maxWidth: '480px', borderTop: `4px solid ${emailBrand.accent}` }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: emailBrand.ink,
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: emailBrand.ink,
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const button = {
  backgroundColor: emailBrand.accent,
  color: '#ffffff',
  fontSize: '14px',
  border: `1px solid ${emailBrand.accent}`,
  borderRadius: '8px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: emailBrand.ink, margin: '30px 0 0' }
// Rendered as a text child, which React may HTML-escape: keep this CSS free of >, &, and quotes.
const darkModeCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #C54988 !important; color: #ffffff !important; }
  }
  [data-ogsc] .dm-btn { background-color: #C54988 !important; color: #ffffff !important; }
  [data-ogsb] .dm-btn { background-color: #C54988 !important; color: #ffffff !important; }
`
