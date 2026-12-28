const TOKEN_KEY = 'feira.accessToken'

export function salvarToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function lerToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function limparToken() {
  localStorage.removeItem(TOKEN_KEY)
}