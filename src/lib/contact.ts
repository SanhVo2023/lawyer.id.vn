export const matterTypes = ['civil', 'land', 'family', 'corporate', 'criminal', 'labor', 'arbitration', 'other'] as const
type MatterType = typeof matterTypes[number]
type Contact = { name: string; email: string; message: string; phone?: string; country?: string; matterType?: MatterType }
type ContactInput = { kind: 'valid'; data: Contact } | { kind: 'ignored' } | { kind: 'invalid' }

export function parseContact(input: unknown): ContactInput {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { kind: 'invalid' }
  const body = input as Record<string, unknown>
  if ((typeof body.company === 'string' && body.company.trim()) ||
      (typeof body.elapsedMs === 'number' && body.elapsedMs < 2500)) return { kind: 'ignored' }
  for (const key of ['name', 'email', 'message', 'phone', 'country', 'matterType']) {
    if (body[key] !== undefined && body[key] !== null && typeof body[key] !== 'string') return { kind: 'invalid' }
  }
  const text = (key: string) => {
    const value = body[key]
    return typeof value === 'string' ? value.trim() : ''
  }
  const name = text('name')
  const email = text('email')
  const message = text('message')
  const matterType = text('matterType')
  if (name.length > 200 || email.length > 254 || message.length > 5000 || text('phone').length > 40 || text('country').length > 120) return { kind: 'invalid' }
  if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { kind: 'invalid' }
  if (matterType && !matterTypes.includes(matterType as MatterType)) return { kind: 'invalid' }
  return { kind: 'valid', data: {
    name, email, message, phone: text('phone') || undefined,
    country: text('country') || undefined, matterType: matterType as MatterType || undefined,
  } }
}
