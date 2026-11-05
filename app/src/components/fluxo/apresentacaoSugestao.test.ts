import { describe, expect, it } from 'vitest'
import type { StatusDoCenario } from '../../types/cenario'
import { filtrarSugestoes, margemDaConfiguracao, ordenarPorMargem, valorParcial, textoDoBotaoDeUso } from './apresentacaoSugestao'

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

describe('margem das configurações', () => {
  const s = (status: StatusDoCenario, percentualUtilizacao: number | null, nome: string) => ({ nome, avaliacao: { status, percentualUtilizacao } })

  it('calcula a margem restante e destaca a apertada (abaixo de 10%)', () => {
    expect(margemDaConfiguracao({ status: 'ok', percentualUtilizacao: 99.5 })).toEqual({ percentual: 0.5, apertada: true })
    expect(margemDaConfiguracao({ status: 'ok', percentualUtilizacao: 72.8 })?.apertada).toBe(false)
  })

  it('não existe margem para cenário sem dado nem reprovado', () => {
    expect(margemDaConfiguracao({ status: 'sem_dado', percentualUtilizacao: 50 })).toBeNull()
    expect(margemDaConfiguracao({ status: 'nok', percentualUtilizacao: 120 })).toBeNull()
  })

  it('ordena pela maior margem e deixa quem não tem margem no fim, na ordem original', () => {
    const lista = [s('sem_dado', 50, 'a'), s('ok', 99, 'b'), s('nok', 120, 'c'), s('ok', 70, 'd')]
    expect(ordenarPorMargem(lista).map((x) => x.nome)).toEqual(['d', 'b', 'a', 'c'])
  })
})

describe('filtro das configurações', () => {
  const s = (guindasteId: string, status: StatusDoCenario) => ({ guindasteId, avaliacao: { status } })
  const lista = [s('TM-130', 'sem_dado'), s('MD-300L', 'ok'), s('MD-300L', 'nok')]

  it('sem filtro, esconde só as reprovadas', () => {
    expect(filtrarSugestoes(lista, { guindaste: 'todos', mostrarReprovadas: false, soValidadas: false })).toHaveLength(2)
  })

  it('filtra por guindaste', () => {
    expect(filtrarSugestoes(lista, { guindaste: 'TM-130', mostrarReprovadas: true, soValidadas: false })).toEqual([lista[0]])
  })

  it('"só validadas" esconde as que ainda não têm todos os dados', () => {
    expect(filtrarSugestoes(lista, { guindaste: 'todos', mostrarReprovadas: false, soValidadas: true })).toEqual([lista[1]])
  })
})
