import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getUsedSpace } from '../../utils/fileUtils';
import { auth } from '../../firebase/app';
import { fetchUsers } from '../../firebase/functions/firestore';

const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  currentStudio: JSON.parse(localStorage.getItem('studio')) || {
    name: 'Guest 2024',
    domain: 'monalisa'
  },
  limits: {
    storage: {
      total: 5000,
      available: 20000
    },
    projects: {},
    collections: {
      perProject: 3
    }
  },
  isAuthenticated: localStorage.getItem('authenticated') === 'true',
  loading: false,
  error: null,
};

export const verifyAuth = createAsyncThunk(
  'auth/verifyAuth',
  async (_, { rejectWithValue }) => {
    try {
      return new Promise((resolve) => {
        const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
          unsubscribe();
          if (firebaseUser) {
            const users = await fetchUsers();
            const appUser = users.find(u => u.email === firebaseUser.email);
            if (appUser) {
              localStorage.setItem('authenticated', 'true');
              localStorage.setItem('user', JSON.stringify(appUser));
              if (appUser.studio) {
                localStorage.setItem('studio', JSON.stringify(appUser.studio));
              }
              resolve({ isAuthenticated: true, user: appUser, studio: appUser.studio });
            } else {
              resolve({ isAuthenticated: false, user: null, studio: null });
            }
          } else {
            resolve({ isAuthenticated: false, user: null, studio: null });
          }
        });
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async () => {
    await auth.signOut();
    localStorage.clear();
  }
);

export const loginWithSerializedUser = createAsyncThunk(
  'auth/loginWithSerializedUser',
  async (serializedUser, { rejectWithValue }) => {
    try {
      const users = await fetchUsers();
      const user = users.find(u => u.email === serializedUser.email);

      if (user) {
        localStorage.setItem('authenticated', 'true');
        localStorage.setItem('user', JSON.stringify(user));
        if (user.studio) {
          localStorage.setItem('studio', JSON.stringify(user.studio));
        }
        return user;
      }
      
      localStorage.setItem('authenticated', 'true');
      localStorage.setItem('user', JSON.stringify(serializedUser));
      return 'no-studio-found';
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setCurrentStudio: (state, action) => {
      state.currentStudio = action.payload;
      localStorage.setItem('studio', JSON.stringify(action.payload));
    },
    setAvailableStortage: (state, action) => {
      const available = state.limits.storage.total - getUsedSpace(action.payload);
      state.limits.storage.available = available;
    },
    resetAuth: () => {
      localStorage.clear();
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        if (action.payload === 'no-studio-found') {
          state.user = JSON.parse(localStorage.getItem('user'));
        } else {
          state.user = action.payload;
          state.currentStudio = action.payload.studio || state.currentStudio;
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginWithSerializedUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithSerializedUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        if (action.payload === 'no-studio-found') {
          state.user = JSON.parse(localStorage.getItem('user'));
        } else {
          state.user = action.payload;
          state.currentStudio = action.payload.studio || state.currentStudio;
        }
      })
      .addCase(loginWithSerializedUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(verifyAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(verifyAuth.fulfilled, (state, action) => {
        state.isAuthenticated = action.payload.isAuthenticated;
        state.user = action.payload.user;
        state.currentStudio = action.payload.studio || initialState.currentStudio;
        state.loading = false;
      })
      .addCase(verifyAuth.rejected, (state, action) => {
        state.isAuthenticated = false;
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.currentStudio = { name: '', domain: '' };
      });
  }
});

export const { setAvailableStortage, setUser, setLoading, setError, resetAuth, setCurrentStudio } = authSlice.actions;
export default authSlice.reducer;

export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectUser = (state) => state.auth.user;
export const selectUserStudio = (state) => state.auth.currentStudio;
export const selectDomain = (state) => state.auth.currentStudio.domain;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectCollectionsLimit = (state) => state.auth.limits.collections;