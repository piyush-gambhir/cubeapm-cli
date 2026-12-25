import { home } from './home';
import { siteUrl } from './shared';
import { site } from './site';

const { service, skillCommand, loginCommand, checkCommand, resolveCommand } = home.agent;

export const handoffMessage = `Set up ${site.name} for me. Read ${siteUrl}/llms.txt and follow the steps there. Check with me before you change anything in ${service}.`;

/** The part of llms.txt that tells an agent how to install and use the tool. */
export const agentSetup = `## Set up

If you are an agent setting this up for someone, do this in order.

1. See if it is already installed: \`${site.binary} version\`
2. If it is not, install it on macOS or Linux: \`${site.installCommand}\`. On Windows, use a release from https://github.com/${site.repo}/releases
3. Add the skill, which teaches you the commands: \`${skillCommand}\`
4. Ask the user to sign in themselves: \`${loginCommand}\`. Do not ask for passwords, tokens or keys in the conversation, and never print them.
5. Check that it works: \`${checkCommand}\`

## Ground rules

- Add \`-o json\` when you need to read the result. Data goes to stdout, notes and errors to stderr.
- Use \`--read-only\` unless the user asked for a change. It refuses commands that change ${service}.
- Use \`--no-input\` so a command fails with a message instead of waiting for someone to type.
- Not sure what a command does? \`${resolveCommand}\` tells you if it reads or writes, without running it.
- Ask the user before you change or delete anything. Confirmation flags are for changes they have agreed to.`;
