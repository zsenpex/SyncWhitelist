import JSZip from 'jszip';
import { AppConfig } from '../types';
import { getPaperFiles } from '../data/sourceCode';

export async function generateProjectZip(config: AppConfig): Promise<Blob> {
  const zip = new JSZip();

  const paperFiles = getPaperFiles(config);

  zip.file(
    'README.md',
    `# ZS CRAFT - SyncWhitelist for Paper 26.2 (By ZSENPEX)

Discord Whitelist Bouncer built exclusively for **Paper 26.2** (\`SyncWhitelist-Paper-26.2.jar\`).

## Features
- **Pre-Login Bouncer**: Blocks unwhitelisted players at \`AsyncPlayerPreLoginEvent\` (\`KICK_WHITELIST\`) with your formatted Discord invite kick screen (${config.discordInvite || 'https://discord.gg/zscraft'}).
- **Auto-Panel on Restart**: Automatically posts the interactive Discord verification button to \`discord.panel-channel-id\` on every Paper server restart.
- **Slash Commands & Modals**: \`/sendpanel\` and \`/whitelist <username> <JAVA|BEDROCK>\`, Bedrock prefix support, role assignment, and admin audit logs.
- **In-Game / Console Command**: \`/syncwhitelist\` (aliases \`/zscraft\`, \`/swl\`) with \`reload\` and \`whitelist <add|remove|check|list>\`.

## Building from Source
\`\`\`bash
cd paper
mvn clean package
\`\`\`
Drop \`target/SyncWhitelist-Paper-26.2.jar\` into your Paper 26.2 \`plugins/\` folder (requires Java 25).
`
  );

  for (const file of paperFiles) {
    zip.file(file.path, file.content);
  }

  return await zip.generateAsync({ type: 'blob' });
}
