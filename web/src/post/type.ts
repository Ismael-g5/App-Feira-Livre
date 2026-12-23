import type { User } from '../user/type'

export type Post = {
  id: number
  texto: string
  compartilhamentos: number
  midias: string[]
  user: User
  createdAt: string
  updatedAt: string
}