import { describe, expect, it } from 'vitest'
import { CATALOGO } from '../data/catalogo'
import { camposFaltandoNoProjeto, ETAPAS_NUMERADAS, situacaoDasEtapas, tituloDaEtapa, type EstadoDoFluxo } from './etapas'
import { parametrosIniciais } from './parametrosIniciais'

const vazio: EstadoDoFluxo = { livre: false, temProjetoAtivo: false, raioNecessarioM: null, configuracaoEscolhida: false }
const cenario = (peso = 0) => {
  const p = parametrosIniciais(CATALOGO['MD-300L'])
  p.carga.pesoKg = peso
  return p
}

describe('etapas do fluxo guiado (Épico 19)', () => {
  it('5 passos numerados, a simulação fica fora da sequência', () => {
    expect(ETAPAS_NUMERADAS.map((e) => `${e.numero}.${e.rotulo}`)).toEqual([
      '1.Projeto',
      '2.Carga',
      '3.Local',
      '4.Guindaste',
      '5.Resultado',
    ])
  })

  it('sem projeto, Carga e Local ficam bloqueados com o motivo', () => {
    const s = situacaoDasEtapas(vazio, cenario())
    expect(s.inicio.liberada && s.projeto.liberada).toBe(true)
    expect(s.carga).toEqual({ liberada: false, motivo: 'Defina o projeto na etapa 1.' })
    expect(s.local).toEqual({ liberada: false, motivo: 'Defina o projeto na etapa 1.' })
  })

  it('o guindaste só libera com peso E raio', () => {
    const f = { ...vazio, temProjetoAtivo: true }
    const motivo = 'Informe o peso da carga (etapa 2) e o raio necessário (etapa 3).'
    expect(situacaoDasEtapas(f, cenario(9000)).guindaste).toEqual({ liberada: false, motivo })
    expect(situacaoDasEtapas({ ...f, raioNecessarioM: 7 }, cenario()).guindaste).toEqual({ liberada: false, motivo })
    expect(situacaoDasEtapas({ ...f, raioNecessarioM: 7 }, cenario(9000)).guindaste.liberada).toBe(true)
  })

  it('Resultado e simulação liberam com a configuração escolhida (ou no modo livre)', () => {
    const f = { ...vazio, temProjetoAtivo: true, raioNecessarioM: 7 }
    const motivo = 'Escolha uma configuração de guindaste na etapa 4.'
    expect(situacaoDasEtapas(f, cenario(9000)).resultado).toEqual({ liberada: false, motivo })
    expect(situacaoDasEtapas({ ...f, configuracaoEscolhida: true }, cenario(9000)).resultado.liberada).toBe(true)
    expect(situacaoDasEtapas({ ...vazio, livre: true }, cenario()).simulacao.liberada).toBe(true)
  })

  it('projeto novo exige só cliente e obra', () => {
    expect(camposFaltandoNoProjeto({ cliente: '', obra: ' ' })).toEqual(['Cliente', 'Obra'])
    expect(camposFaltandoNoProjeto({ cliente: 'A', obra: 'B' })).toEqual([])
  })

  it('título da aba por etapa', () => {
    expect(tituloDaEtapa('local')).toBe('3. Local — Guindastes Ribas')
    expect(tituloDaEtapa('simulacao')).toBe('Ajustar no 3D — Guindastes Ribas')
  })
})
