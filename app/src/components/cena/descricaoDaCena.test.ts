import { describe, expect, it } from 'vitest'
import { CATALOGO } from '../../data/catalogo'
import { avaliarCenario } from '../../engine/avaliarCenario'
import { parametrosIniciais } from '../../store/parametrosIniciais'
import { descricaoDaCena } from './descricaoDaCena'

describe('descricaoDaCena', () => {
  it('descreve em texto o que a cena 3D mostra, com os valores do motor', () => {
    const ctx = CATALOGO['MD-300L']
    const p = parametrosIniciais(ctx)
    expect(descricaoDaCena(p, avaliarCenario(p, ctx))).toBe(
      'MD-300L com lança de 17,70 m a 57,9°, raio de 8,00 m e giro de 0,0°, na área frontal. Operação não validada.',
    )
  })
})
