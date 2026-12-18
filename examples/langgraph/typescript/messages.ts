import type OpenAI from 'openai'

export function toChatMessages(
  messages: Array<{ role: string; content: string; name?: string }>
): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {
  return messages.map((message) => {
    if (
      message.role === 'user' ||
      message.role === 'assistant' ||
      message.role === 'system'
    ) {
      return { ...message, role: message.role }
    }
    throw new Error(`Unsupported message role: ${message.role}`)
  })
}
