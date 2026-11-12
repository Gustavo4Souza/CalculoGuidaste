import { describe, expect, it } from 'vitest'
import { CATALOGO } from '../data/catalogo'
import { lerRascunho, salvarRascunho, temAlteracaoNaoSalva, type Rascunho } from './rascunho'
import { parametrosIniciais } from './parametrosIniciais'

const MD = CATALOGO['MD-300L']

function armazenamento() {
  const dados = new Map<string, string>()
  return { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v), dados }
}

const rascunho = (): Rascunho => ({
  etapa: 'carga',
  livre: false,
  projetoAtivo: null,
  origens: {},
  raioNecessarioM: 7.5,
  configuracaoEscolhida: false,
  cenario: parametrosIniciais(MD),
})

describe('rascunho da sessão', () => {
  it('devolve o que foi salvo', () => {
    const a = armazenamento()
    salvarRascunho(rascunho(), a)
    expect(lerRascunho(a)).toEqual(rascunho())
  })

  it('ignora rascunho ausente, corrompido ou com etapa desconhecida', () => {
    const a = armazenamento()
    expect(lerRascunho(a)).toBeNull()
    a.setItem('guindastes-ribas/rascunho', '{quebrado')
    expect(lerRascunho(a)).toBeNull()
    a.setItem('guindastes-ribas/rascunho', JSON.stringify({ ...rascunho(), etapa: 'nada' }))
    expect(lerRascunho(a)).toBeNull()
  })

  it('ignora rascunho de guindaste fora da frota, para não quebrar a tela', () => {
    const a = armazenamento()
    const r = rascunho()
    r.cenario.guindasteId = 'XPTO'
    salvarRascunho(r, a)
    expect(lerRascunho(a)).toBeNull()
  })
})

describe('temAlteracaoNaoSalva', () => {
  it('cenário inicial intocado não pede aviso', () => {
    expect(temAlteracaoNaoSalva(parametrosIniciais(MD), parametrosIniciais(MD), null)).toBe(false)
  })

  it('cenário editado e nunca salvo pede aviso', () => {
    const c = parametrosIniciais(MD)
    c.carga.pesoKg = 9000
    expect(temAlteracaoNaoSalva(c, parametrosIniciais(MD), null)).toBe(true)
  })

  it('compara com o salvo quando o cenário já foi salvo', () => {
    const c = parametrosIniciais(MD)
    c.carga.pesoKg = 9000
    expect(temAlteracaoNaoSalva(c, parametrosIniciais(MD), structuredClone(c))).toBe(false)
    expect(temAlteracaoNaoSalva({ ...c, giroGraus: 90 }, parametrosIniciais(MD), structuredClone(c))).toBe(true)
  })
})
