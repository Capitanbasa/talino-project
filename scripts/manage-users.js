#!/usr/bin/env node
import 'dotenv/config';
import { addUser, initUserStore, resetUserPassword, setUserActive } from '../server/lib/auth.js';
import { initStore, readJSON } from '../server/lib/store.js';

function parseOptions(args) {
  const options = {};
  for (let i = 0; i < args.length; i += 1) {
    const key = args[i];
    if (!key.startsWith('--') || i + 1 >= args.length || args[i + 1].startsWith('--')) {
      throw new Error(`Expected a value after ${key}.`);
    }
    options[key.slice(2)] = args[++i];
  }
  return options;
}

function readHidden(prompt) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    return Promise.reject(new Error('Password entry requires an interactive terminal; do not pass passwords as command arguments.'));
  }

  return new Promise((resolve, reject) => {
    let value = '';
    const stdin = process.stdin;
    const cleanup = () => {
      stdin.removeListener('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
    };
    const onData = chunk => {
      for (const char of chunk.toString('utf8')) {
        if (char === '\u0003') {
          cleanup();
          process.stdout.write('\n');
          reject(new Error('Password entry cancelled.'));
          return;
        }
        if (char === '\r' || char === '\n') {
          cleanup();
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u0008' || char === '\u007f') {
          value = value.slice(0, -1);
        } else if (char >= ' ') {
          value += char;
        }
      }
    };

    process.stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on('data', onData);
  });
}

async function promptPassword() {
  const password = await readHidden('New password (input hidden): ');
  const confirmation = await readHidden('Confirm password: ');
  if (password !== confirmation) throw new Error('Passwords do not match.');
  return password;
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const options = parseOptions(args);
  const username = options.username;
  if (!username) throw new Error('--username is required.');

  await initStore();
  await initUserStore();

  if (command === 'add') {
    const role = options.role;
    if (role === 'client') {
      if (!options.client) throw new Error('--client is required for a client user.');
      if (!await readJSON(`clients/${options.client}.json`)) {
        throw new Error(`Client "${options.client}" does not exist in the configured data store.`);
      }
    } else if (role !== 'admin') {
      throw new Error('--role must be "admin" or "client".');
    }

    const password = await promptPassword();
    const user = await addUser({
      username,
      password,
      role,
      clientSlug: options.client || null,
    });
    console.log(`Created ${user.role} account "${user.username}"${user.client_slug ? ` for ${user.client_slug}` : ''}.`);
    return;
  }

  if (command === 'disable' || command === 'enable') {
    await setUserActive(username, command === 'enable');
    console.log(`Account "${username}" ${command === 'enable' ? 'enabled' : 'disabled'}.`);
    return;
  }

  if (command === 'reset-password') {
    const password = await promptPassword();
    await resetUserPassword(username, password);
    console.log(`Password reset for "${username}".`);
    return;
  }

  throw new Error('Usage: npm run users -- <add|disable|enable|reset-password> --username <name> [--role admin|client] [--client <slug>]');
}

main().catch(error => {
  console.error('User management failed:', error.message);
  process.exitCode = 1;
});
