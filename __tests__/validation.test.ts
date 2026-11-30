import {loginSchema, registerSchema} from '../src/features/auth/validation';

describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    expect(loginSchema.safeParse({username: 'emilys', password: 'emilyspass'}).success).toBe(true);
  });
  it('rejects short username and password', () => {
    const r = loginSchema.safeParse({username: 'ab', password: '123'});
    expect(r.success).toBe(false);
  });
});

describe('registerSchema', () => {
  const ok = {
    firstName: 'Harith',
    username: 'harith',
    email: 'h@example.com',
    password: 'secret1',
    confirmPassword: 'secret1',
  };
  it('accepts a valid form', () => {
    expect(registerSchema.safeParse(ok).success).toBe(true);
  });
  it('rejects a bad email and mismatching passwords', () => {
    expect(registerSchema.safeParse({...ok, email: 'nope'}).success).toBe(false);
    const r = registerSchema.safeParse({...ok, confirmPassword: 'different'});
    expect(r.success).toBe(false);
  });
});
