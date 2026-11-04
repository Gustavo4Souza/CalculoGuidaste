/**
 * Rascunho da sessão: guarda o fluxo e o cenário em edição para que recarregar a
 * página não perca o trabalho. Vive no sessionStorage (só esta aba): não substitui
 * salvar o cenário no orçamento. Qualquer dado estranho é ignorado.
 */
import { CATALOGO } from '../data/catalogo'
import type { ParametrosDoCenario } from '../types/cenario'
import type { Orcamento, Projeto } from '../types/projeto'
import { ORDEM_ETAPAS, type Etapa } from './etapas'

const CHAVE = 'guindastes-ribas/rascunho'

export interface Rascunho {
  etapa: Etapa
  livre: boolean
  orcamentoAtivo: { projeto: Projeto; orcamento: Orcamento } | null
  raioNecessarioM: number | null
  configuracaoEscolhida: boolean
  cenario: ParametrosDoCenario
}

type Leitura = Pick<Storage, 'getItem'>
type Escrita = Pick<Storage, 'setItem'>

export function salvarRascunho(rascunho: Rascunho, armazenamento: Escrita): void {
  try {
    armazenamento.setItem(CHAVE, JSON.stringify(rascunho))
  } catch {
    // Sem espaço ou sem permissão: segue sem rascunho; o aviso ao sair continua valendo.
  }
}

export function lerRascunho(armazenamento: Leitura): Rascunho | null {
  try {
    const bruto = armazenamento.getItem(CHAVE)
    if (!bruto) return null
    const r = JSON.parse(bruto) as Rascunho
    if (!ORDEM_ETAPAS.includes(r.etapa) || !CATALOGO[r.cenario?.guindasteId]) return null
    return r
  } catch {
    return null
  }
}

/** O trabalho seria perdido ao fechar a aba? Compara com o último salvo ou, se nunca salvo, com o cenário inicial. */
export function temAlteracaoNaoSalva(
  cenario: ParametrosDoCenario,
  inicial: ParametrosDoCenario,
  salvo: ParametrosDoCenario | null,
): boolean {
  return JSON.stringify(cenario) !== JSON.stringify(salvo ?? inicial)
}
