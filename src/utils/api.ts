import * as SecureStore from 'expo-secure-store';
import AxiosInstance from '../services';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: any;
  headers?: Record<string, string>;
}

export async function getAuthToken(): Promise<string | null> {
  try {
    const token = await SecureStore.getItemAsync('authToken');
    console.log('Retrieved token:', token);
    return token;
  } catch {
    console.log('Failed to retrieve token');
    return null;
  }
}

export async function setAuthToken(token: string): Promise<void> {
  console.log('Setting token:', token);
  await SecureStore.setItemAsync('authToken', token);
}

export async function clearAuthToken(): Promise<void> {
  await SecureStore.deleteItemAsync('authToken');
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  // console.log("Inside apiRequest:-", endpoint, options);

  const { method = 'GET', body, headers = {} } = options;

  const token = await getAuthToken();

  console.log("Response of token", token);
  const config = {
    method,
    ...(body && { data: body }),
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...headers,
    },
  };

  try {
    const response = await AxiosInstance(endpoint, config);
    return response.data;
  } catch (error: any) {
    const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Request failed';
    throw new Error(errorMessage);
  }
}
// Before the structure of starting of an endpoint was /api,But nopw its removed from here and added in axios instance base url 
export const api = {
  login: (email: string, password: string) =>
    apiRequest('login', { method: 'POST', body: { email, password } }),

  register: (email: string, password: string, username: string) =>
    apiRequest('register', { method: 'POST', body: { email, password, username } }),

  logout: () => apiRequest('logout', { method: 'POST' }),

  getUser: () => apiRequest('user'),

  getCredits: () => apiRequest('user/credits'),

  getGenerations: () => apiRequest('product-generations'),

  getGeneration: (id: number) => apiRequest(`product-generation/${id}`),

  createGeneration: (data: { type: 'image' | 'image_video'; imageBase64?: string; fileName?: string; prompt?: string, product_image?: string }) =>
    apiRequest('product-generation', { method: 'POST', body: data }),

  checkGenerationStatus: (id: number) =>
    apiRequest(`product-generation/${id}/check`, { method: 'POST' }),

  deleteGeneration: (id: number) =>
    apiRequest(`product-generation/${id}`, { method: 'DELETE' }),

  getSubscriptionPlans: () => apiRequest('subscription-plans'),

  getCreditPackages: () => apiRequest('credit-packages'),

  createSubscription: (planId: number) =>
    apiRequest('create-subscription', { method: 'POST', body: { planId } }),

  createPaymentIntent: (packageId: number) =>
    apiRequest('create-payment-intent', { method: 'POST', body: { packageId } }),

  deleteAccount: () => apiRequest('user/delete-account', { method: 'DELETE' }),

  submitOnboarding: (data: { userCategory: string; referralSource: string; ageRange: string; contentGoals: string, hasCompletedOnboarding: boolean }) =>
    apiRequest('user/onboarding', { method: 'POST', body: data }),

  registerPushToken: (token: string) =>
    apiRequest('user/push-token', { method: 'POST', body: { token } }),

  createSupportTickets: (data: { email: string; subject: string; message: string;}) =>
    apiRequest('support-tickets', { method: 'POST', body: data }),
};
