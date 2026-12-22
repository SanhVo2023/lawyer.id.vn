import assert from 'node:assert/strict'
import test from 'node:test'
import { parseContact, matterTypes } from '../src/lib/contact.ts'

const valid = { name: 'Local visitor', email: 'visitor@example.invalid', message: 'Local question', elapsedMs: 3000 }
test('retains trimmed international contact details and every supported matter', () => {
  for (const matterType of matterTypes) {
    const result = parseContact({ ...valid, name: ' Local visitor ', phone: ' 0900000000 ', country: ' Canada ', matterType })
    assert.equal(result.kind, 'valid')
    assert.deepEqual(result.data, { name: 'Local visitor', email: valid.email, message: valid.message, phone: '0900000000', country: 'Canada', matterType })
  }
})
test('keeps the email-required contract even when a phone is supplied', () => {
  assert.equal(parseContact({ ...valid, email: '', phone: '0900000000' }).kind, 'invalid')
})
test('rejects malformed bodies and typed-field injection', () => {
  for (const body of [null, [], 'text', 0, { ...valid, name: {} }, { ...valid, country: [] }, { ...valid, phone: 123 }]) {
    assert.equal(parseContact(body).kind, 'invalid')
  }
})
test('rejects blank required values, invalid email, and unknown matter type', () => {
  for (const body of [{ ...valid, name: ' ' }, { ...valid, message: '' }, { ...valid, email: 'invalid' }, { ...valid, matterType: 'unknown' }]) {
    assert.equal(parseContact(body).kind, 'invalid')
  }
})
test('retains honeypot and timing rejection without claiming persistence', () => {
  assert.equal(parseContact({ ...valid, company: 'Bot field' }).kind, 'ignored')
  assert.equal(parseContact({ ...valid, elapsedMs: 100 }).kind, 'ignored')
  assert.equal(parseContact({ ...valid, company: '', elapsedMs: 2500 }).kind, 'valid')
})

test('bounds every stored international contact field', () => {
  for (const [field, limit] of Object.entries({ name: 200, email: 254, message: 5000, phone: 40, country: 120 })) {
    assert.equal(parseContact({ ...valid, [field]: 'x'.repeat(limit + 1) }).kind, 'invalid', field)
  }
})
