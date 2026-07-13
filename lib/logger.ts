/**
 * Tiny structured logger. No dependencies on purpose.
 *
 * Levels: debug < info < warn < error.
 * Set LOG_LEVEL=debug|info|warn|error to filter.
 *
 * Each entry is a single JSON line so logs are greppable and
 * (later) forwardable to a file. Server-side only.
 */
type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function currentLevel(): number {
  const env = (process.env.LOG_LEVEL ?? 'info').toLowerCase() as LogLevel;
  return ORDER[env] ?? ORDER.info;
}

function emit(level: LogLevel, msg: string, meta?: Record<string, unknown>): void {
  if (ORDER[level] < currentLevel()) return;
  const entry = {
    t: new Date().toISOString(),
    level,
    msg,
    ...meta,
  };
  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: (msg: string, meta?: Record<string, unknown>) => emit('debug', msg, meta),
  info: (msg: string, meta?: Record<string, unknown>) => emit('info', msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => emit('warn', msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => emit('error', msg, meta),
};

/** Attach a stable scope tag to every message from a subsystem. */
export function scopedLogger(scope: string) {
  return {
    debug: (msg: string, meta?: Record<string, unknown>) => emit('debug', msg, { scope, ...meta }),
    info: (msg: string, meta?: Record<string, unknown>) => emit('info', msg, { scope, ...meta }),
    warn: (msg: string, meta?: Record<string, unknown>) => emit('warn', msg, { scope, ...meta }),
    error: (msg: string, meta?: Record<string, unknown>) => emit('error', msg, { scope, ...meta }),
  };
}
