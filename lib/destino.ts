// Destino depois do login: só um caminho do próprio site. "//outro.com" e "https://" caem no padrão.
export function destinoSeguro(pedido: string | null | undefined, padrao: string): string {
  if (!pedido || !/^\/(?![\/\\])/.test(pedido) || /[\u0000-\u001f\\]/.test(pedido)) return padrao;
  return pedido;
}
