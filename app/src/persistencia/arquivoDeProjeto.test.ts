import { describe, expect, it } from 'vitest'
import { CATALOGO } from '../data/catalogo'
import { parametrosIniciais } from '../store/parametrosIniciais'
import { ErroDeImportacao, FORMATO_ARQUIVO, SCHEMA_VERSION, validarArquivoDeProjeto } from './arquivoDeProjeto'

function arquivoCom(massaLingadaKg: unknown, schemaVersion = SCHEMA_VERSION) {
  const parametros = parametrosIniciais(CATALOGO['MD-300L'])
  return {
    formato: FORMATO_ARQUIVO,
    schemaVersion,
    projeto: { id: 'p', cliente: 'c', obra: 'o', local: '', responsavel: '' },
    orcamentos: [{ id: 'o', projetoId: 'p', nome: 'Orçamento' }],
    cenarios: [
      {
        id: 'c',
        orcamentoId: 'o',
        nome: 'Cenário',
        versaoTabelas: 't',
        versaoCriterioGiro: 'g',
        resultado: {},
        parametros: { ...parametros, acessorios: { ...parametros.acessorios, massaLingadaKg } },
      },
    ],
  }
}

const FROTA = Object.keys(CATALOGO)

describe('massa da lingada no arquivo de projeto', () => {
  it('aceita null ("não informada")', () => {
    expect(() => validarArquivoDeProjeto(arquivoCom(null), FROTA)).not.toThrow()
  })

  it('continua aceitando número, inclusive de arquivos da versão 1', () => {
    expect(() => validarArquivoDeProjeto(arquivoCom(150, 1), FROTA)).not.toThrow()
  })

  it('recusa texto', () => {
    expect(() => validarArquivoDeProjeto(arquivoCom('150'), FROTA)).toThrow(ErroDeImportacao)
  })

  it('a versão do formato subiu com o null novo', () => {
    expect(SCHEMA_VERSION).toBe(2)
  })
})
