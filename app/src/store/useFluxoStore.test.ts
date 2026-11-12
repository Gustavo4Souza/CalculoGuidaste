import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { CATALOGO } from '../data/catalogo'
import { baseDoPedido, useFluxoStore } from './useFluxoStore'
import { useSimulacaoStore } from './useSimulacaoStore'

const PROJETO = { id: 'p', cliente: 'C', obra: 'O', local: '', responsavel: '', criadoEm: '', atualizadoEm: '' }

describe('fluxo guiado (Épico 19)', () => {
  beforeEach(() => useFluxoStore.getState().reiniciar())

  it('operação nova: definir o projeto aplica os padrões no pedido', () => {
    useFluxoStore.getState().iniciarOperacao(PROJETO)
    const { cenario, origens } = useSimulacaoStore.getState()
    expect(cenario.cabo.massaLinearKgM).toBe(1.1)
    expect(origens['acessorios.massaLingadaKg']).toBe('padrao')
    expect(useFluxoStore.getState().etapa).toBe('carga')
  })

  it('escolher o card do TM-130 leva ao Resultado com as 5 origens de padrão', () => {
    useFluxoStore.getState().iniciarOperacao(PROJETO)
    useSimulacaoStore.getState().atualizarCenario((c) => void (c.carga.pesoKg = 5000))
    useFluxoStore.getState().definirRaioNecessario(7)
    const { cenario, origens } = useSimulacaoStore.getState()
    const base = baseDoPedido(CATALOGO['TM-130'], cenario, origens)
    useFluxoStore.getState().escolherConfiguracao(base.parametros, base.origens)
    expect(useFluxoStore.getState().etapa).toBe('resultado')
    expect(Object.keys(useSimulacaoStore.getState().origens)).toHaveLength(5)
  })

  it('"Ajustar no 3D" e "Voltar ao resultado"', () => {
    useFluxoStore.getState().iniciarOperacao(PROJETO)
    useSimulacaoStore.getState().atualizarCenario((c) => void (c.carga.pesoKg = 5000))
    useFluxoStore.getState().definirRaioNecessario(7)
    const base = baseDoPedido(CATALOGO['MD-300L'], useSimulacaoStore.getState().cenario)
    useFluxoStore.getState().escolherConfiguracao(base.parametros, base.origens)
    useFluxoStore.getState().ajustarNo3D()
    expect(useFluxoStore.getState().etapa).toBe('simulacao')
    useFluxoStore.getState().voltarAoResultado()
    expect(useFluxoStore.getState().etapa).toBe('resultado')
  })
})
