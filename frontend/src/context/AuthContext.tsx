import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import { User } from "../types";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  diet: string;
  dietaryPreference: string;
  dietaryRestrictions: string[];
  age: number;
  gender: string;
  height: number;
  weight: number;
  activityLevel: string;
  goal: string;
}

interface UpdateProfilePayload {
  name: string;
  diet: string;
  dietaryPreference: string;
  dietaryRestrictions: string[];
  age: number;
  gender: string;
  height: number;
  weight: number;
  activityLevel: string;
  goal: string;
}

interface AuthContextType {
  user:          User | null;
  loading:       boolean;
  login:         (email: string, password: string) => Promise<void>;
  register:      (payload: RegisterPayload) => Promise<void>;
  logout:        () => void;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Restore session from token on mount
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const response = await api.get<User>("/auth/profile");
          setUser(response.data);
        } catch {
          localStorage.removeItem("token");
          setUser(null);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post<{ token: string; user: User }>("/auth/login", { email, password });
    localStorage.setItem("token", response.data.token);
    setUser(response.data.user);
  };

  const register = async (payload: RegisterPayload) => {
    const response = await api.post<{ token: string; user: User }>("/auth/register", payload);
    localStorage.setItem("token", response.data.token);
    setUser(response.data.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const updateProfile = async (payload: UpdateProfilePayload) => {
    const response = await api.put<User>("/auth/profile", payload);
    setUser(response.data);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
