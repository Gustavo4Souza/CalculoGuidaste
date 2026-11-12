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
    cenarios: [
      {
        id: 'c',
        projetoId: 'p',
        nome: 'Operação',
        versaoTabelas: 't',
        versaoCriterioGiro: 'g',
        versaoPadroes: 'x',
        raioNecessarioM: 7,
        origens: {},
        resultado: {},
        parametros: { ...parametros, acessorios: { ...parametros.acessorios, massaLingadaKg } },
      },
    ],
  }
}

const FROTA = Object.keys(CATALOGO)

describe('arquivo de projeto (schema 3, sem orçamentos)', () => {
  it('aceita null ("não informada") e número', () => {
    expect(() => validarArquivoDeProjeto(arquivoCom(null), FROTA)).not.toThrow()
    expect(() => validarArquivoDeProjeto(arquivoCom(150), FROTA)).not.toThrow()
  })

  it('recusa texto', () => {
    expect(() => validarArquivoDeProjeto(arquivoCom('150'), FROTA)).toThrow(ErroDeImportacao)
  })

  it('recusa arquivos das versões 1 e 2 (com orçamentos)', () => {
    for (const v of [1, 2]) {
      expect(() => validarArquivoDeProjeto(arquivoCom(150, v), FROTA)).toThrow(
        'Arquivo de uma versão anterior (com orçamentos) não é mais aceito.',
      )
    }
  })

  it('a versão do formato é 3', () => {
    expect(SCHEMA_VERSION).toBe(3)
  })
})