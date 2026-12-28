import fs from 'node:fs';
import path from 'node:path';

const rootEnvPath = path.resolve(process.cwd(), '../../.env');
if (fs.existsSync(rootEnvPath)) {
  for (const line of fs.readFileSync(rootEnvPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = (match[2] ?? '').replace(/^['"]|['"]$/g, '');
    }
  }
}

export default () => ({
  PORT: parseInt(process.env['PORT'] ?? '8080', 10),
  NODE_ENV: process.env['NODE_ENV'] ?? 'development',
  DATABASE_URL: process.env['DATABASE_URL'],
  CORS_ORIGIN: process.env['CORS_ORIGIN'] ?? '*',
  LOG_LEVEL: process.env['LOG_LEVEL'] ?? 'log',
  THROTTLE_TTL: parseInt(process.env['THROTTLE_TTL'] ?? '60000', 10),
  THROTTLE_LIMIT: parseInt(process.env['THROTTLE_LIMIT'] ?? '60', 10),
  AI_THROTTLE_LIMIT: parseInt(process.env['AI_THROTTLE_LIMIT'] ?? '10', 10),
});