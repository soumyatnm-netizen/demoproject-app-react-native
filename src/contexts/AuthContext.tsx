import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { storage, User } from "@/lib/storage";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateCredits: (credits: number) => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const savedUser = await storage.getUser();
      setUser(savedUser);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, _password: string) => {
    const newUser: User = {
      id: Date.now().toString(),
      username: email.split("@")[0],
      email,
      credits: 2,
      currentPlan: "free",
      emailVerified: true,
      createdAt: new Date().toISOString(),
    };
    await storage.setUser(newUser);
    setUser(newUser);
  };

  const register = async (username: string, email: string, _password: string) => {
    const newUser: User = {
      id: Date.now().toString(),
      username,
      email,
      credits: 2,
      currentPlan: "free",
      emailVerified: false,
      createdAt: new Date().toISOString(),
    };
    await storage.setUser(newUser);
    setUser(newUser);
  };

  const logout = async () => {
    await storage.clearAll();
    setUser(null);
  };

  const updateCredits = async (credits: number) => {
    if (user) {
      const updatedUser = { ...user, credits };
      await storage.setUser(updatedUser);
      setUser(updatedUser);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      await storage.setUser(updatedUser);
      setUser(updatedUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateCredits,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
