import { Text } from '@react-email/components'

// Email clients do not load the application stylesheet; keep its brand roles here.
export const emailBrand = {
  ink: '#290D24',
  accent: '#C54988',
  alert: '#C9384F',
  paper: '#ffffff',
}

export function EmailBrand() {
  return <Text style={{ color: emailBrand.accent, fontFamily: 'Sora, Arial, sans-serif', fontSize: '26px', fontWeight: 700, margin: '0 0 24px' }}>Valnix</Text>
}