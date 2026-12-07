import JSZip from 'jszip';
import { AppConfig } from '../types';
import { getVelocityFiles, getPaperFiles } from '../data/sourceCode';

export async function generateProjectZip(config: AppConfig): Promise<Blob> {
  const zip = new JSZip();

  const velocityFiles = getVelocityFiles(config);
  const paperFiles = getPaperFiles(config);

  zip.file(
    'README.md',
    `# ZS CRAFT - SyncWhitelist (By ZSENPEX)

Discord Gateway & Whitelist Bouncer available in two identical editions:
1. **Paper 26.2 Standalone Edition**: \`SyncWhitelist-Paper-26.2.jar\` (Java 25, \`api-version: '26.2'\`)
2. **Velocity Proxy Gateway Edition**: \`SyncWhitelist.jar\` (Velocity 3.3+/4.x, Java 17+)

## Features (Identical Across Both Editions)
- **Gateway Bouncer**: Blocks unwhitelisted players at pre-login (\`AsyncPlayerPreLoginEvent\` on Paper 26.2 / \`LoginEvent\` on Velocity) with your formatted Discord invite kick screen (${config.discordInvite || 'https://discord.gg/zscraft'}).
- **Auto-Panel on Restart**: Automatically posts the interactive Discord verification button to \`discord.panel-channel-id\` on every server restart.
- **Slash Commands & Modals**: \`/sendpanel\` and \`/whitelist <username> <JAVA|BEDROCK>\`, Bedrock prefix support, role assignment, and admin audit logs.
- **In-Game / Console Command**: \`/syncwhitelist\` (aliases \`/zscraft\`, \`/swl\`) with \`reload\` and \`whitelist <add|remove|check|list>\`.

## Building from Source
\`\`\`bash
# Build Paper 26.2 JAR (requires Java 25 & Maven)
cd paper && mvn clean package

# Build Velocity JAR (requires Java 17+ & Maven)
cd velocity && mvn clean package
\`\`\`
`
  );

  for (const file of velocityFiles) {
    zip.file(file.path, file.content);
  }

  for (const file of paperFiles) {
    zip.file(file.path, file.content);
  }

  return await zip.generateAsync({ type: 'blob' });
}
