import { getDemoPassword } from '../utils/auth';
import axios from 'axios'
import type {
  PredictionResponse,
  GPUInfo,
  HealthResponse
} from '../types/api'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000
})

export async function predictImage(file: File) {
  const data = new FormData()
  data.append('file', file)

  const response = await api.post<PredictionResponse>(
    '/predict',
    data
  )

  return response.data
}

export async function getGPUInfo() {
  const response = await api.get<{
    success: boolean
    gpu: GPUInfo
  }>('/gpu')

  return response.data.gpu
}

export async function getHealth() {
  const response = await api.get<HealthResponse>(
    '/health'
  )

  return response.data
}

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail

    if (typeof detail === 'string') {
      return detail
    }

    return error.response
      ? `Request failed (${error.response.status})`
      : 'Unable to connect to Govind AI Cloud'
  }

  return 'Something went wrong. Please retry.'
}


api.interceptors.request.use((config) => {
  const password = getDemoPassword();

  if (password) {
    config.headers.set('x-demo-password', password);
  }

  return config;
});
