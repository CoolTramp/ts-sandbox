import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';

// Типы
export interface UserState {
  id: number | null;
  name: string;
  isAuthenticated: boolean;
}

// Начальное состояние
const initialUserState: UserState = {
  id: null,
  name: '',
  isAuthenticated: false,
};

// Slice
const userSlice = createSlice({
  name: 'user',
  initialState: initialUserState,
  reducers: {
    setUser: (state, action: PayloadAction<{ id: number; name: string }>) => {
      state.id = action.payload.id;
      state.name = action.payload.name;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.id = null;
      state.name = '';
      state.isAuthenticated = false;
    },
  },
});

// Actions
export const { setUser, logout } = userSlice.actions;

// Store Manager
class StoreManagerClass {
  private _instance: ReturnType<typeof configureStore> | null = null;

  init() {
    if (!this._instance) {
      this._instance = configureStore({
        reducer: {
          user: userSlice.reducer,
        },
      });
    }
    return this._instance;
  }

  get instance() {
    return this._instance;
  }

  get isAvailable() {
    return this._instance !== null;
  }

  dispatch(action: any) {
    if (this._instance) {
      this._instance.dispatch(action);
      return true;
    }
    return false;
  }

  getState() {
    return this._instance?.getState();
  }

  destroy() {
    this._instance = null;
  }
}

// Экспортируем менеджер
export const StoreManager = new StoreManagerClass();

// Типы
export type RootState = {
  user: UserState;
};

// Селекторы
export const selectUser = (state: RootState) => state.user;
export const selectUserId = (state: RootState) => state.user.id;
export const selectUserName = (state: RootState) => state.user.name;
export const selectIsAuthenticated = (state: RootState) => state.user.isAuthenticated;
export const selectUserGreeting = (state: RootState): string => {
  return state.user.isAuthenticated ? `Привет, ${state.user.name}!` : 'Привет, гость!';
};

// Безопасные утилиты
export function selectFromStore<T>(selector: (state: RootState) => T): T | undefined {
  if (!StoreManager.isAvailable) return undefined;
  const state = StoreManager.getState();
  return state ? selector(state as RootState) : undefined;
}

export function dispatchAction(action: any): boolean {
  return StoreManager.dispatch(action);
}
