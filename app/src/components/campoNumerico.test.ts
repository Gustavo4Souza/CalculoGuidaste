import { describe, expect, it } from 'vitest'
import { avaliarEntrada, formatarCampo, lerNumero } from './campoNumerico'

describe('número nos campos, no padrão brasileiro', () => {
  it('mostra vírgula decimal', () => {
    expect(formatarCampo(7.5, 2)).toBe('7,50')
    expect(formatarCampo(9000, 0)).toBe('9000')
    expect(formatarCampo(null, 2)).toBe('')
  })

  it('aceita vírgula e ponto como decimal', () => {
    expect(lerNumero('7,5')).toBe(7.5)
    expect(lerNumero('7.5')).toBe(7.5)
    expect(lerNumero('8,')).toBe(8)
  })

  it('entende milhar quando há ponto e vírgula juntos', () => {
    expect(lerNumero('1.234,5')).toBe(1234.5)
  })

  it('recusa texto que não é número', () => {
    expect(lerNumero('abc')).toBeNull()
    expect(lerNumero('0-50')).toBeNull()
    expect(lerNumero('1,2,3')).toBeNull()
  })
})

describe('avaliarEntrada', () => {
  it('aceita valor dentro da faixa', () => {
    expect(avaliarEntrada('7,5', 0, 10)).toEqual({ valor: 7.5, erro: null })
    expect(avaliarEntrada('10', 0, 10).erro).toBeNull()
  })

  it('explica quando o texto não é número e não confirma nada', () => {
    expect(avaliarEntrada('0-50', 0)).toEqual({ valor: null, erro: 'Valor inválido: digite só números, como 7,5.' })
  })

  it('explica o valor abaixo do mínimo e acima do máximo sem confirmar', () => {
    expect(avaliarEntrada('-50', 0)).toEqual({ valor: null, erro: 'O valor mínimo é 0.' })
    expect(avaliarEntrada('120', 1, 100)).toEqual({ valor: null, erro: 'O valor máximo é 100.' })
  })

  it('campo sem faixa aceita negativo (ex.: centro de gravidade)', () => {
    expect(avaliarEntrada('-0,5').valor).toBe(-0.5)
  })
})
