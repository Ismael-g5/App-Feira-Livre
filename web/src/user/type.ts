export type User = {
  id: number
  nome: string
  email: string
  type: 'feirante' | 'visitante'
  telefone?: string | null
  foto?: string | null
  createdAt: string
  updatedAt: string
}

export type LoginResponse = {
  accessToken: string
  expiresIn: number
  user: User
}