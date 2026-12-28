import { lerToken } from './auth/auth'

const API_URL = import.meta.env.VITE_API_URL
//  const TOKEN_KEY = 'feira.accessToken'

type ApiErro = {
  message?: string | string[]
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
 // const token = localStorage.getItem(TOKEN_KEY)

 const token = lerToken()

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const resposta = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  if (resposta.status === 204) {
    return undefined as T
  }

  const corpo = await resposta.json().catch(() => null)

  if (!resposta.ok) {
    const mensagem = (corpo as ApiErro | null)?.message
    const texto = Array.isArray(mensagem) ? mensagem.join(', ') : mensagem
    throw new Error(texto || 'Não foi possível falar com a API')
  }

  return corpo as T
}

export function urlArquivo(caminho?: string | null) {
  if (!caminho) {
    return undefined
  }

  if (caminho.startsWith('http://') || caminho.startsWith('https://')) {
    return caminho
  }

  return `${API_URL}${caminho}`
}