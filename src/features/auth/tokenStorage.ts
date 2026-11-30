import * as Keychain from 'react-native-keychain';
import type {Session} from './authApi';

const SERVICE = 'spacenews.session';

// The token lives in the Android Keystore / iOS Keychain, never in plain storage.
export async function saveSession(session: Session): Promise<void> {
  await Keychain.setGenericPassword('session', JSON.stringify(session), {
    service: SERVICE,
  });
}

export async function loadSession(): Promise<Session | null> {
  const creds = await Keychain.getGenericPassword({service: SERVICE});
  if (!creds) {
    return null;
  }
  try {
    const parsed = JSON.parse(creds.password) as Session;
    return parsed?.token && parsed?.user ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await Keychain.resetGenericPassword({service: SERVICE});
}
