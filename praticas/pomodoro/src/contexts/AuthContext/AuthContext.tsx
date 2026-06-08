import { createContext, useReducer, useEffect, type ReactNode } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';

// ─── Tipos ───────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  token: string | null;
}

type AuthAction =
  | { type: 'LOGIN'; payload: { user: AuthUser; token: string } }
  | { type: 'LOGOUT' };

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

// ─── Contexto ────────────────────────────────────────────────────────────────

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// ─── Estado inicial ───────────────────────────────────────────────────────────

function getInitialState(): AuthState {
  try {
    const token = localStorage.getItem('@pomodoro:token');
    const raw = localStorage.getItem('@pomodoro:user');
    if (token && raw) {
      return { isAuthenticated: true, user: JSON.parse(raw), token };
    }
  } catch {
    // ignora dados corrompidos
  }
  return { isAuthenticated: false, user: null, token: null };
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return {
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
      };
    case 'LOGOUT':
      return { isAuthenticated: false, user: null, token: null };
    default:
      return state;
  }
}

// ─── Provider ────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, undefined, getInitialState);

  // Persiste token e user no localStorage
  useEffect(() => {
    if (state.token && state.user) {
      localStorage.setItem('@pomodoro:token', state.token);
      localStorage.setItem('@pomodoro:user', JSON.stringify(state.user));
    } else {
      localStorage.removeItem('@pomodoro:token');
      localStorage.removeItem('@pomodoro:user');
    }
  }, [state.token, state.user]);

  // Injeta token nas requisições da api.ts
  useEffect(() => {
    if (state.token) {
      window.__authToken = state.token;
    } else {
      window.__authToken = undefined;
    }
  }, [state.token]);

  async function login(email: string, password: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      dispatch({ type: 'LOGIN', payload: { user: data.user, token: data.token } });
      return true;
    } catch {
      return false;
    }
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Erro ao cadastrar');
    dispatch({ type: 'LOGIN', payload: { user: data.user, token: data.token } });
  }

  function logout() {
    dispatch({ type: 'LOGOUT' });
  }

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
