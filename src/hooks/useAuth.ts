import { useState, useEffect, useCallback } from 'react';
import { api, setAuthToken, clearAuthToken, getAuthToken } from '../utils/api';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { loginApi } from '@/services/api/postRequest';

interface User {
  id: number;
  email: string;
  username: string;
  credits: number;
  stripeSubscriptionId?: string;
  hasCompletedOnboarding?: boolean;
  userCategory?: string;
  referralSource?: string;
  ageRange?: string;
  contentGoals?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });
  // const navigation = useNavigation();
  const checkAuth = useCallback(async () => {
    try {
      // const token = await getAuthToken();
      // console.log('Check token response:====', token);
      // if (!token) {
      //   setState({ user: null, isLoading: false, isAuthenticated: false });
      //   return;
      // }

      const response = await api.getUser();
      console.log('Get User Response:-', response);
      if (response) {
        setState({
          user: response,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        // await clearAuthToken();
        setState({ user: null, isLoading: false, isAuthenticated: false });
      }
    } catch (error) {
      // await clearAuthToken();
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const response = await api.login(email, password);
      console.log('Log in response:====', response);
      if (response?.requiresVerification) {
        throw new Error('Please verify your email before logging in.');
      }

      if (response?.token) {
        await setAuthToken(response?.token);
      }

      await checkAuth();
      // return { success: true };
      
      // Get fresh user data after login
      const userResponse = await api.getUser();
      console.log('User data after login:', userResponse);
      
      setState({
        user: userResponse,
        isLoading: false,
        isAuthenticated: true,
      });
      
      return { success: true, user: userResponse };
    } catch (error: any) {
      setState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: error.message };
    }
  };

  const register = async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const username = email.split('@')[0];
      const response = await api.register(email, password, username);

      if (response.requiresVerification) {
        setState(prev => ({ ...prev, isLoading: false }));
        return { success: true, requiresVerification: true };
      }
      
      // Get fresh user data after registration
      const userResponse = await api.getUser();
      console.log('User data after registration:', userResponse);
      
      setState({
        user: userResponse,
        isLoading: false,
        isAuthenticated: true,
      });
      
      return { success: true, user: userResponse };
    } catch (error: any) {
      setState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      const resp=await api.logout();
      console.log("Response of Logout press:-",resp);
      
    } catch (e) {
    }
    await clearAuthToken();
    setState({ user: null, isLoading: false, isAuthenticated: false });
    // navigation.re
  };

  const deleteAccount = async () => {
    try {
      const resp=await api.deleteAccount();
      console.log("Response of Delete account:-",resp);
      
      await clearAuthToken();
      setState({ user: null, isLoading: false, isAuthenticated: false });
      return { success: true };
    } catch (error: any) {
      console.error("Response of Delete account:-",error);
      return { success: false, error: error.message };
    }
  };

  const refreshUser = async () => {
    await checkAuth();
  };

  return {
    ...state,
    login,
    register,
    logout,
    deleteAccount,
    refreshUser,
  };
}