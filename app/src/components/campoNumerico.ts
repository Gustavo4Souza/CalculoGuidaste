/** Texto ⇄ número dos campos numéricos, no padrão brasileiro. Sem React, para ser testável. */

export function formatarCampo(valor: number | null, casas: number): string {
  return valor === null ? '' : valor.toFixed(casas).replace('.', ',')
}

/** Devolve o número digitado, ou null se o texto não for um número. */
export function lerNumero(texto: string): number | null {
  const limpo = texto.trim()
  // Ponto e vírgula juntos: o ponto só pode ser o separador de milhar ("1.234,5").
  const normalizado = limpo.includes(',') && limpo.includes('.') ? limpo.replaceAll('.', '').replace(',', '.') : limpo.replace(',', '.')
  if (normalizado === '') return null
  const valor = Number(normalizado)
  return Number.isFinite(valor) ? valor : null
}

/** Interpreta o texto digitado: ou um valor a confirmar, ou o erro a mostrar. Nunca os dois. */
export function avaliarEntrada(texto: string, min?: number, max?: number): { valor: number | null; erro: string | null } {
  const valor = lerNumero(texto)
  if (valor === null) return { valor: null, erro: 'Valor inválido: digite só números, como 7,5.' }
  const br = (v: number) => v.toLocaleString('pt-BR')
  if (min !== undefined && valor < min) return { valor: null, erro: `O valor mínimo é ${br(min)}.` }
  if (max !== undefined && valor > max) return { valor: null, erro: `O valor máximo é ${br(max)}.` }
  return { valor, erro: null }
}
