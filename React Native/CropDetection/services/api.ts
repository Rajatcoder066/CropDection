/**
 * API service layer for Crop Disease Detection.
 * Communicates with the CropDisease.Api (.NET) backend.
 */

import * as SecureStore from 'expo-secure-store';

// ──────────────────────────────────────────────
//  Change this to your actual API server URL.
//  • Android Emulator → host machine: 10.0.2.2
//  • Physical device on same Wi-Fi: use your computer's LAN IP
//  • Make sure your backend is listening on 0.0.0.0 and not only localhost
// ──────────────────────────────────────────────
export const BASE_URL = 'http://192.168.0.104:5057';

const TOKEN_KEY = 'auth_token';

// ── helpers ──────────────────────────────────

async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = await getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const headers: Record<string, string> = {
    ...(await authHeaders()),
    ...(options.headers as Record<string, string> ?? {}),
  };

  // Don't set Content-Type for FormData (browser/RN sets boundary)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  let res: Response;
  try {
    res = await fetch(url, { ...options, headers });
  } catch (err: any) {
    // This happens when the server is unreachable (e.g. server down, DNS error, or CORS on web)
    console.error('API Network Error:', err);
    throw new Error(
      `Network Error: Cannot connect to server at ${BASE_URL}. Please ensure the backend is running and reachable.`
    );
  }

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      msg = body.message || body.error || msg;
    } catch { /* ignore parse errors */ }
    throw new Error(msg);
  }

  // Handle 204 No Content
  if (res.status === 204) return {} as T;
  return res.json() as Promise<T>;
}

// ── Auth ─────────────────────────────────────

export interface AuthResponse {
  token: string;
  user: { id: string; fullName: string; email: string };
}

export function register(fullName: string, email: string, password: string) {
  return request<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
}

export function login(email: string, password: string) {
  return request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function forgotPassword(email: string) {
  return request<{ message: string }>('/api/auth/password/forgot', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function verifyOtp(email: string, otp: string) {
  return request<{ message: string }>('/api/auth/password/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
}

export function resetPassword(email: string, otp: string, newPassword: string) {
  return request<{ message: string }>('/api/auth/password/reset', {
    method: 'POST',
    body: JSON.stringify({ email, otp, newPassword }),
  });
}

// ── Diseases ─────────────────────────────────

export interface DiseaseItem {
  id: number;
  label: string;
  displayName: string;
  overview: string;
  solution: string;
}

export function getDiseases() {
  return request<DiseaseItem[]>('/api/diseases');
}

export function getDisease(label: string) {
  return request<DiseaseItem>(`/api/diseases/${encodeURIComponent(label)}`);
}

// ── Predictions ──────────────────────────────

export interface PredictionResponse {
  id: string;
  uploadedImageId: string;
  imageUrl: string;
  predictedLabel: string;
  confidence: number;
  modelName: string;
  createdAt: string;
  disease: {
    label: string;
    displayName: string;
    overview: string;
    solution: string;
  } | null;
}

export async function predict(imageUri: string, fileName: string, mimeType: string) {
  const form = new FormData();
  form.append('image', {
    uri: imageUri,
    name: fileName || 'photo.jpg',
    type: mimeType || 'image/jpeg',
  } as any);

  return request<PredictionResponse>('/api/predictions', {
    method: 'POST',
    body: form,
  });
}

export function getMyPredictions() {
  return request<PredictionResponse[]>('/api/predictions/my');
}

export function getPrediction(id: string) {
  return request<PredictionResponse>(`/api/predictions/${id}`);
}

export function getPredictionImageUrl(imageId: string, token: string) {
  return `${BASE_URL}/api/predictions/${imageId}/image`;
}

// ── Model Status ─────────────────────────────

export function getModelStatus() {
  return request<{ expectedOnnxModel: string; onnxModelExists: boolean }>('/api/model/status');
}
