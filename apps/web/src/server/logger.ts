type LogFields = Record<string, unknown>

function write(level: string, message: string, fields?: LogFields) {
  const entry = {
    level,
    message,
    service: 'steuer-fair',
    timestamp: new Date().toISOString(),
    ...fields,
  }
  const line = JSON.stringify(entry)
  if (level === 'error') {
    console.error(line)
    return
  }
  console.log(line)
}

export const logger = {
  info(message: string, fields?: LogFields) {
    write('info', message, fields)
  },
  error(message: string, fields?: LogFields) {
    write('error', message, fields)
  },
}
