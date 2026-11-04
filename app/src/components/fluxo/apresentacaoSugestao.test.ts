import { describe, expect, it } from 'vitest'
import { valorParcial, textoDoBotaoDeUso } from './apresentacaoSugestao'

describe('cartão de configuração não validada', () => {
  it('marca somatório e utilização como parciais quando falta dado', () => {
    expect(valorParcial('95,2%', 'sem_dado')).toBe('95,2% (parcial)')
  })

  it('não marca valores de cenário com todos os dados', () => {
    expect(valorParcial('95,2%', 'ok')).toBe('95,2%')
    expect(valorParcial('120,0%', 'nok')).toBe('120,0%')
  })

  it('o botão diz o que falta fazer em vez de sugerir que a configuração está pronta', () => {
    expect(textoDoBotaoDeUso('sem_dado')).toBe('Completar dados')
    expect(textoDoBotaoDeUso('ok')).toBe('Usar esta configuração')
  })
})
