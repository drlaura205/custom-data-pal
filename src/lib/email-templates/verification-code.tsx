import * as React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { EmailBrand, emailBrand } from './brand'

interface Props { code?: string }

const VerificationCodeEmail = ({ code }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Valnix verification code</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Manrope, Arial, sans-serif' }}>
      <Container style={{ padding: '24px 28px' }}>
        <EmailBrand />
        <Heading style={{ color: emailBrand.ink, fontSize: '22px' }}>Confirm your email</Heading>
        <Text style={{ color: emailBrand.ink, fontSize: '15px' }}>Enter this code on the Valnix registration page:</Text>
        <Text style={{ color: emailBrand.accent, fontSize: '34px', fontWeight: 700, letterSpacing: '8px', margin: '16px 0' }}>{code ?? '------'}</Text>
        <Text style={{ color: '#666', fontSize: '13px' }}>The code expires in 10 minutes. If you didn't request it, ignore this email.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: VerificationCodeEmail,
  subject: 'Valnix · Your verification code',
  displayName: 'Registration verification code',
  previewData: { code: '482913' },
} satisfies TemplateEntry
