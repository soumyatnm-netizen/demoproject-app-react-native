import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  USER: "@kygai_user",
  GENERATIONS: "@kygai_generations",
  AUTH_TOKEN: "@kygai_auth_token",
};

export interface User {
  id: string;
  username: string;
  email: string;
  credits: number;
  currentPlan: "free" | "lite" | "starter" | "growth" | "scale-up";
  emailVerified: boolean;
  createdAt: string;
}

export interface Generation {
  id: string;
  type: "image" | "image_video";
  productName: string;
  prompt: string;
  status: "processing" | "completed" | "failed";
  creditsUsed: number;
  imageUri?: string;
  videoUri?: string;
  submittedAt: string;
  completedAt?: string;
}

export const storage = {
  async getUser(): Promise<User | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async setUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
    } catch (error) {
      console.error("Failed to save user:", error);
    }
  },

  async updateUserCredits(credits: number): Promise<void> {
    const user = await this.getUser();
    if (user) {
      user.credits = credits;
      await this.setUser(user);
    }
  },

  async clearUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.USER);
    } catch (error) {
      console.error("Failed to clear user:", error);
    }
  },

  async getGenerations(): Promise<Generation[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.GENERATIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async addGeneration(generation: Generation): Promise<void> {
    try {
      const generations = await this.getGenerations();
      generations.unshift(generation);
      await AsyncStorage.setItem(KEYS.GENERATIONS, JSON.stringify(generations));
    } catch (error) {
      console.error("Failed to add generation:", error);
    }
  },

  async updateGeneration(id: string, updates: Partial<Generation>): Promise<void> {
    try {
      const generations = await this.getGenerations();
      const index = generations.findIndex((g) => g.id === id);
      if (index !== -1) {
        generations[index] = { ...generations[index], ...updates };
        await AsyncStorage.setItem(KEYS.GENERATIONS, JSON.stringify(generations));
      }
    } catch (error) {
      console.error("Failed to update generation:", error);
    }
  },

  async deleteGeneration(id: string): Promise<void> {
    try {
      const generations = await this.getGenerations();
      const filtered = generations.filter((g) => g.id !== id);
      await AsyncStorage.setItem(KEYS.GENERATIONS, JSON.stringify(filtered));
    } catch (error) {
      console.error("Failed to delete generation:", error);
    }
  },

  async clearGenerations(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.GENERATIONS);
    } catch (error) {
      console.error("Failed to clear generations:", error);
    }
  },

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([KEYS.USER, KEYS.GENERATIONS, KEYS.AUTH_TOKEN]);
    } catch (error) {
      console.error("Failed to clear all data:", error);
    }
  },
};
