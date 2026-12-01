import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {loginRequest, registerRequest, Session, User} from './authApi';
import {loginLocal, registerLocalAccount} from './localAccounts';
import {clearSession, loadSession, saveSession} from './tokenStorage';
import type {LoginForm, RegisterForm} from './validation';

export type AuthState = {
  status: 'checking' | 'signedOut' | 'signedIn';
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
};

export const initialAuthState: AuthState = {
  status: 'checking',
  user: null,
  token: null,
  loading: false,
  error: null,
};

const messageOf = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong';

export const restoreSession = createAsyncThunk('auth/restore', async () => {
  return loadSession();
});

export const login = createAsyncThunk<Session, LoginForm, {rejectValue: string}>(
  'auth/login',
  async (form, {rejectWithValue}) => {
    try {
      // Accounts created in the app are checked first, then DummyJSON.
      const session = (await loginLocal(form)) ?? (await loginRequest(form));
      await saveSession(session);
      return session;
    } catch (e) {
      return rejectWithValue(messageOf(e));
    }
  },
);

export const register = createAsyncThunk<void, RegisterForm, {rejectValue: string}>(
  'auth/register',
  async (form, {rejectWithValue}) => {
    try {
      await registerLocalAccount(form);
      // The brief's simulated sign-up call. DummyJSON does not keep the user,
      // so a failure here is ignored: the local account is what counts.
      registerRequest(form).catch(() => undefined);
    } catch (e) {
      return rejectWithValue(messageOf(e));
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await clearSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.fulfilled, (state, {payload}) => {
        state.status = payload ? 'signedIn' : 'signedOut';
        state.user = payload?.user ?? null;
        state.token = payload?.token ?? null;
      })
      .addCase(restoreSession.rejected, state => {
        state.status = 'signedOut';
      })
      .addCase(login.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, {payload}) => {
        state.loading = false;
        state.status = 'signedIn';
        state.user = payload.user;
        state.token = payload.token;
      })
      .addCase(login.rejected, (state, {payload}) => {
        state.loading = false;
        state.error = payload ?? 'Login failed';
      })
      .addCase(register.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, state => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, {payload}) => {
        state.loading = false;
        state.error = payload ?? 'Registration failed';
      })
      .addCase(logout.fulfilled, state => {
        state.status = 'signedOut';
        state.user = null;
        state.token = null;
      });
  },
});

export const {clearError} = authSlice.actions;
export default authSlice.reducer;
