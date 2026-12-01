import type {LoginForm, RegisterForm} from './validation';

const BASE = 'https://dummyjson.com';

export type User = {
  id: number;
  username: string;
  firstName: string;
  lastName?: string;
  email?: string;
  image?: string;
  // ISO date; only known for accounts created in the app.
  createdAt?: string;
  // 'demo' = DummyJSON user, 'local' = account created on this device.
  source?: 'demo' | 'local';
};

export type Session = {token: string; user: User};

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export async function loginRequest(form: LoginForm): Promise<Session> {
  const data = await postJson<{
    accessToken: string;
    id: number;
    username: string;
    firstName: string;
    lastName?: string;
    email?: string;
    image?: string;
  }>('/auth/login', {
    username: form.username,
    password: form.password,
    expiresInMins: 60,
  });
  return {
    token: data.accessToken,
    user: {
      id: data.id,
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      image: data.image,
      source: 'demo',
    },
  };
}

// DummyJSON accepts new users but does not store them, so a registered
// account cannot log in afterwards. We surface that honestly in the UI.
export async function registerRequest(form: RegisterForm): Promise<void> {
  await postJson('/users/add', {
    firstName: form.firstName,
    username: form.username,
    email: form.email,
    password: form.password,
  });
}
