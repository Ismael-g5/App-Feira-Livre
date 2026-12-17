export function urlPublica(caminho?: string | null): string | undefined {
  if (!caminho) {
    return undefined;
  }

  if (
    caminho.startsWith('http://') ||
    caminho.startsWith('https://') ||
    caminho.startsWith('/uploads/')
  ) {
    return caminho;
  }

  return `/uploads/${caminho.replace(/^\/+/, '')}`;
}
