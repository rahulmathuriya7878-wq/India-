import { defineCloudflareConfig } from '@opennextjs/cloudflare';

const isBun = Boolean(
  process.versions?.bun ||
    process.env.npm_config_user_agent?.startsWith('bun/')
);

export default {
  ...defineCloudflareConfig({}),
  buildCommand: isBun ? 'bun run build:next' : 'npm run build:next',
};
