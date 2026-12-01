import * as Keychain from 'react-native-keychain';
import {pbkdf2} from '@noble/hashes/pbkdf2';
import {sha256} from '@noble/hashes/sha2';
import {bytesToHex, utf8ToBytes} from '@noble/hashes/utils';
import type {Session} from './authApi';
import type {LoginForm, RegisterForm} from './validation';

// DummyJSON accepts new users but never stores them, so accounts created in
// the app are kept on the device instead. They live in the Keychain/Keystore
// and passwords are saved as salted PBKDF2 hashes, never as plain text.
const SERVICE = 'spacenews.accounts';
const ITERATIONS = 10000;

export type LocalAccount = {
  id: number;
  username: string;
  firstName: string;
  email: string;
  createdAt: string;
  salt: string;
  hash: string;
};

const sameUser = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

const toHex = (text: string) => bytesToHex(sha256(utf8ToBytes(text)));

export function hashPassword(password: string, salt: string): string {
  return bytesToHex(
    pbkdf2(sha256, utf8ToBytes(password), utf8ToBytes(salt), {
      c: ITERATIONS,
      dkLen: 32,
    }),
  );
}

async function loadAccounts(): Promise<LocalAccount[]> {
  const creds = await Keychain.getGenericPassword({service: SERVICE});
  if (!creds) {
    return [];
  }
  try {
    const parsed = JSON.parse(creds.password) as LocalAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveAccounts(accounts: LocalAccount[]): Promise<void> {
  await Keychain.setGenericPassword('accounts', JSON.stringify(accounts), {
    service: SERVICE,
  });
}

export async function registerLocalAccount(
  form: RegisterForm,
): Promise<LocalAccount> {
  const accounts = await loadAccounts();
  if (accounts.some(a => sameUser(a.username, form.username))) {
    throw new Error('That username is already taken');
  }
  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  // The salt only has to be unique per account; it is not a secret.
  const salt = toHex(`${form.username}|${createdAt}|${Math.random()}`);
  const account: LocalAccount = {
    id: now,
    username: form.username.trim(),
    firstName: form.firstName.trim(),
    email: form.email.trim(),
    createdAt,
    salt,
    hash: hashPassword(form.password, salt),
  };
  await saveAccounts([...accounts, account]);
  return account;
}

// Returns a session for a matching local account, or null when the username
// is not a local one (so the caller can ask DummyJSON instead).
// Throws when the username is local but the password is wrong.
export async function loginLocal(form: LoginForm): Promise<Session | null> {
  const accounts = await loadAccounts();
  const account = accounts.find(a => sameUser(a.username, form.username));
  if (!account) {
    return null;
  }
  if (hashPassword(form.password, account.salt) !== account.hash) {
    throw new Error('Invalid credentials');
  }
  return {
    // Local accounts have no server token, so the app issues its own.
    token: `local.${toHex(`${account.id}|${Date.now()}|${Math.random()}`)}`,
    user: {
      id: account.id,
      username: account.username,
      firstName: account.firstName,
      email: account.email,
      createdAt: account.createdAt,
      source: 'local',
    },
  };
}
