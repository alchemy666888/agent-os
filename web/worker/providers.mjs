// Client input can select only one of these routes. URLs, models and secrets stay server-controlled.
const routes = [
  ['DeepSeek', 'DEEPSEEK', 'https://api.deepseek.com/chat/completions'],
  ['Claude', 'ANTHROPIC', 'https://api.anthropic.com/v1/messages'],
  ['xAI', 'XAI', 'https://api.x.ai/v1/chat/completions']
]

export function configured(env) {
  return routes.flatMap(([provider, prefix, url]) => {
    const key = env[prefix + '_API_KEY']?.trim()
    const model = env[prefix + '_MODEL']?.trim()
    return key && model && /^[a-zA-Z0-9._:-]{1,128}$/.test(model) ? [{ provider, url, key, model }] : []
  })
}

export function upstream(route, prompt, signal) {
  const headers = { 'content-type': 'application/json', accept: 'text/event-stream' }
  if (route.provider === 'Claude') {
    headers['anthropic-version'] = '2023-06-01'
    headers['x-api-key'] = route.key
  } else {
    headers.authorization = 'Bearer ' + route.key
  }
  // Workers supports manual and follow. Keep credentials on the configured host.
  return new Request(route.url, {
    method: 'POST', headers, signal, redirect: 'manual',
    body: JSON.stringify({
      model: route.model, stream: true, max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }]
    })
  })
}

// Only forward visible text. In particular, never proxy raw errors or reasoning deltas.
async function* events(reader, claude) {
  const decoder = new TextDecoder()
  let pending = '', output = 0, total = 0, reason
  while (true) {
    const { done, value } = await reader.read()
    if (done) throw new Error('Incomplete stream')
    total += value.length
    if (total > 2097152) throw new Error('Response too large')
    pending += decoder.decode(value, { stream: true })
    const frames = pending.split(/\r?\n\r?\n/)
    pending = frames.pop()
    for (const frame of frames) {
      const data = frame.split(/\r?\n/).filter(s => s.startsWith('data:'))
        .map(s => s.slice(5).trimStart()).join('\n')
      if (!data) continue
      const event = !claude && data.trim() === '[DONE]' ? null : JSON.parse(data)
      if (event === null && claude) throw new Error('Unexpected event')
      if (event === null || (claude && event.type === 'message_stop')) {
        if (!output || !['stop', 'end_turn', 'stop_sequence', 'length', 'max_tokens'].includes(reason))
          throw new Error('Incomplete response')
        yield { done: true, truncated: ['length', 'max_tokens'].includes(reason) }
        return
      }
      if (event.error || event.type === 'error') throw new Error('Provider error')
      const choice = event.choices?.[0]
      reason = (claude ? event.delta?.stop_reason : choice?.finish_reason) ?? reason
      const text = claude ? (event.delta?.type === 'text_delta' ? event.delta.text : '') : choice?.delta?.content
      if (typeof text === 'string' && text) {
        output += text.length
        if (output > 100000) throw new Error('Response too large')
        yield { text }
      }
    }
  }
}

export function chatStream(body, route, controller) {
  const reader = body.getReader()
  const iterator = events(reader, route.provider === 'Claude')
  const encoder = new TextEncoder()
  const encode = event => encoder.encode(JSON.stringify(event) + '\n')
  const stop = () => {
    controller.abort()
    reader.cancel().catch(() => {})
  }
  return new ReadableStream({
    async pull(stream) {
      try {
        const { value, done } = await iterator.next()
        if (!done) stream.enqueue(encode(value))
        if (!done && !value.done) return
      } catch {
        if (stream.desiredSize !== null) stream.enqueue(encode({ error: 'Incomplete provider response.' }))
      }
      stop()
      if (stream.desiredSize !== null) stream.close()
    },
    cancel: stop
  })
}
