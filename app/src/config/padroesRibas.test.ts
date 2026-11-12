import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { CATALOGO } from '../data/catalogo'
import { avaliarCenario } from '../engine/avaliarCenario'
import { parametrosIniciais } from '../store/parametrosIniciais'
import { baseDoPedido } from '../store/useFluxoStore'
import { useInterfaceStore } from '../store/useInterfaceStore'
import { useSimulacaoStore } from '../store/useSimulacaoStore'
import { aplicarPadroes, listarPadroesAssumidos, padroesDoGuindaste } from './padroesRibas'

const tm130 = () => parametrosIniciais(CATALOGO['TM-130'])
const md300l = () => parametrosIniciais(CATALOGO['MD-300L'])

describe('padrões conservadores da Ribas', () => {
  it('TM-130: preenche os 5 campos sem dado na ficha', () => {
    const { parametros: p, origens } = aplicarPadroes(tm130())
    expect(p.cabo.numeroDePernas).toBe(7)
    expect(p.cabo.massaLinearKgM).toBe(1.1)
    expect(p.moitao.massaKg).toBe(350)
    expect(p.acessorios.massaLingadaKg).toBe(150)
    expect(p.acessorios.alturaLingadaM).toBe(3)
    expect(p.carga.alturaM).toBe(2)
    expect(Object.keys(origens).sort()).toEqual([
      'acessorios.alturaLingadaM',
      'acessorios.massaLingadaKg',
      'cabo.massaLinearKgM',
      'cabo.numeroDePernas',
      'carga.alturaM',
      'moitao.massaKg',
    ])
  })

  it('MD-300L: nunca sobrescreve pernas e moitão da ficha', () => {
    const inicial = md300l()
    const { parametros: p, origens } = aplicarPadroes(inicial)
    expect(p.cabo.numeroDePernas).toBe(inicial.cabo.numeroDePernas)
    expect(p.moitao.massaKg).toBe(inicial.moitao.massaKg)
    expect(origens['cabo.numeroDePernas']).toBeUndefined()
    expect(origens['moitao.massaKg']).toBeUndefined()
  })

  it('valor já informado não é trocado nem marcado como padrão', () => {
    const inicial = tm130()
    inicial.cabo.massaLinearKgM = 0.98
    const { parametros: p, origens } = aplicarPadroes(inicial)
    expect(p.cabo.massaLinearKgM).toBe(0.98)
    expect(origens['cabo.massaLinearKgM']).toBeUndefined()
  })

  it('TM-130 com JIB: 1 perna', () => {
    expect(padroesDoGuindaste('TM-130', true)['cabo.numeroDePernas'].valor).toBe(1)
    expect(padroesDoGuindaste('TM-130', false)['cabo.numeroDePernas'].valor).toBe(7)
  })

  it('com os padrões, os dois guindastes deixam de ser "sem dado" (5.000 kg)', () => {
    for (const inicial of [tm130(), md300l()]) {
      inicial.carga.pesoKg = 5000
      const { parametros } = aplicarPadroes(inicial)
      expect(avaliarCenario(parametros, CATALOGO[parametros.guindasteId]).status).toBe('ok')
    }
  })

  it('lista os padrões assumidos em pt-BR', () => {
    const { parametros, origens } = aplicarPadroes(tm130())
    const lista = listarPadroesAssumidos(parametros, origens)
    expect(lista).toContainEqual({ rotulo: 'Massa linear do cabo', texto: '1,10 kg/m — valor padrão assumido' })
    expect(lista).toHaveLength(6)
    expect(listarPadroesAssumidos(parametros, {})).toEqual([])
  })
})

describe('origem dos valores na store da simulação', () => {
  beforeEach(() => {
    const { parametros, origens } = aplicarPadroes(tm130())
    useSimulacaoStore.getState().carregarCenario(parametros, origens)
  })

  it('editar um campo com padrão limpa a origem', () => {
    useSimulacaoStore.getState().atualizarCenario((c) => void (c.cabo.massaLinearKgM = 1.0))
    expect(useSimulacaoStore.getState().origens['cabo.massaLinearKgM']).toBeUndefined()
    expect(useSimulacaoStore.getState().origens['cabo.numeroDePernas']).toBe('padrao')
  })

  it('editar outro campo não mexe nas origens', () => {
    useSimulacaoStore.getState().atualizarCenario((c) => void (c.carga.pesoKg = 1234))
    expect(Object.keys(useSimulacaoStore.getState().origens)).toHaveLength(6)
  })

  it('carregar sem origens mantém as atuais (restaurar a tela, desfazer)', () => {
    useSimulacaoStore.getState().carregarCenario(useSimulacaoStore.getState().cenario)
    expect(Object.keys(useSimulacaoStore.getState().origens)).toHaveLength(6)
  })
})

describe('baseDoPedido', () => {
  it('pernas do TM-130 não vazam para o MD-300L, e as origens do pedido são herdadas', () => {
    const pedido = aplicarPadroes(tm130())
    const { parametros, origens } = baseDoPedido(CATALOGO['MD-300L'], pedido.parametros, pedido.origens)
    expect(parametros.cabo.numeroDePernas).toBe(md300l().cabo.numeroDePernas)
    expect(origens['cabo.numeroDePernas']).toBeUndefined()
    expect(origens['cabo.massaLinearKgM']).toBe('padrao')
    expect(origens['acessorios.massaLingadaKg']).toBe('padrao')
  })

  it('TM-130 a partir de um pedido feito com o MD-300L recebe 7 pernas e moitão padrão', () => {
    const pedido = aplicarPadroes(md300l())
    const { parametros, origens } = baseDoPedido(CATALOGO['TM-130'], pedido.parametros, pedido.origens)
    expect(parametros.cabo.numeroDePernas).toBe(7)
    expect(origens['cabo.numeroDePernas']).toBe('padrao')
    expect(origens['moitao.massaKg']).toBe('padrao')
    expect(Object.keys(origens)).toHaveLength(6)
  })
})

describe('✖ desfaz a edição também nas origens (revisão final)', () => {
  it('editar a lingada e cancelar devolve o valor E a marca de padrão', () => {
    const { parametros, origens } = aplicarPadroes(tm130())
    useSimulacaoStore.getState().carregarCenario(parametros, origens)
    useInterfaceStore.getState().editarNo('acessorios')
    useSimulacaoStore.getState().atualizarCenario((c) => void (c.acessorios.massaLingadaKg = 200))
    expect(useSimulacaoStore.getState().origens['acessorios.massaLingadaKg']).toBeUndefined()
    useInterfaceStore.getState().cancelarEdicao()
    expect(useSimulacaoStore.getState().cenario.acessorios.massaLingadaKg).toBe(150)
    expect(useSimulacaoStore.getState().origens['acessorios.massaLingadaKg']).toBe('padrao')
  })
})
