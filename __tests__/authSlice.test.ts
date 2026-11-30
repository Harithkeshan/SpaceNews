import reducer, {
  initialAuthState,
  login,
  logout,
  restoreSession,
} from '../src/features/auth/authSlice';

const session = {token: 'tok', user: {id: 1, username: 'emilys', firstName: 'Emily'}};

describe('authSlice', () => {
  it('starts in the checking state', () => {
    expect(initialAuthState.status).toBe('checking');
  });
  it('restores a saved session', () => {
    const s = reducer(initialAuthState, restoreSession.fulfilled(session, 'x'));
    expect(s.status).toBe('signedIn');
    expect(s.token).toBe('tok');
  });
  it('falls back to signed out when there is no saved session', () => {
    const s = reducer(initialAuthState, restoreSession.fulfilled(null, 'x'));
    expect(s.status).toBe('signedOut');
  });
  it('stores an error when login is rejected', () => {
    const s = reducer(
      initialAuthState,
      login.rejected(null, 'x', {username: 'a', password: 'b'}, 'Invalid credentials'),
    );
    expect(s.error).toBe('Invalid credentials');
    expect(s.loading).toBe(false);
  });
  it('clears the user on logout', () => {
    const signedIn = reducer(initialAuthState, restoreSession.fulfilled(session, 'x'));
    const s = reducer(signedIn, logout.fulfilled(undefined, 'x'));
    expect(s.status).toBe('signedOut');
    expect(s.user).toBeNull();
  });
});
