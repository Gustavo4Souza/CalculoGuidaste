import { describe, expect, it } from 'vitest'
import { CATALOGO } from '../data/catalogo'
import {
  limiteAcimaDaTabela,
  limiteEfetivo,
  limiteMaximoDaTabela,
  tabelaParaTombamento,
  tombamentoParaTabela,
} from './limiteDeSeguranca'

const MD = CATALOGO['MD-300L'].especificacao
const TM = CATALOGO['TM-130'].especificacao

describe('limite de segurança do engenheiro (26/11/2026)', () => {
  it('MD-300L: a tabela é 85% do tombamento (ficha)', () => {
    expect(MD.baseDaTabela.percentualTombamento).toBe(85)
    expect(tabelaParaTombamento(100, MD)).toBe(85)
    expect(tombamentoParaTabela(85, MD)).toBe(100)
    expect(tombamentoParaTabela(90, MD)).toBeCloseTo(105.882, 3)
    expect(tombamentoParaTabela(75, MD)).toBeCloseTo(88.235, 3)
  })

  it('MD-300L: teto é o tombamento; mínimo 1%', () => {
    expect(limiteMaximoDaTabela(MD)).toBeCloseTo(117.647, 3)
    expect(limiteEfetivo(500, MD)).toBeCloseTo(117.647, 3)
    expect(limiteEfetivo(0, MD)).toBe(1)
  })

  it('TM-130: a ficha não traz a base → nunca acima de 100% da tabela', () => {
    expect(TM.baseDaTabela.percentualTombamento).toBeNull()
    expect(tabelaParaTombamento(100, TM)).toBeNull()
    expect(limiteEfetivo(110, TM)).toBe(100)
  })

  it('acima da tabela só passa de 100%', () => {
    expect(limiteAcimaDaTabela(100)).toBe(false)
    expect(limiteAcimaDaTabela(100.5)).toBe(true)
  })
})
