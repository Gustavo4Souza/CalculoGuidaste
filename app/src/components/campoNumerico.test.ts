import { describe, expect, it } from 'vitest'
import { formatarCampo, lerNumero } from './campoNumerico'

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
