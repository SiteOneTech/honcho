import { expect, test } from 'bun:test'
import { toChatMessages } from './messages'

test('preserves supported Honcho messages', () => {
  const messages = [
    { role: 'system', content: 'context' },
    { role: 'user', content: 'hello', name: 'user' },
    { role: 'assistant', content: 'hi', name: 'assistant' },
  ]
  expect(toChatMessages(messages)).toEqual(messages)
})

test('rejects unsupported roles rather than silently changing them', () => {
  expect(() => toChatMessages([{ role: 'tool', content: 'result' }])).toThrow(
    'Unsupported message role: tool'
  )
})
