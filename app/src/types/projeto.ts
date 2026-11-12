/**
 * Projetos, orçamentos e cenários salvos (Épico 15, RF24):
 * Projeto (cliente, obra, local, responsável) → Operações (cenários; o nível
 * orçamento saiu no Épico 19). Cada cenário guarda o conjunto COMPLETO de parâmetros (reabrir
 * restaura exatamente o mesmo estado) e o resultado no momento em que foi
 * salvo, junto com as versões das tabelas e do critério de giro usadas.
 */
import type { OrigensDosCampos } from '../config/padroesRibas'
import type { AvaliacaoDoCenario, ParametrosDoCenario } from './cenario'

export interface Projeto {
  id: string
  cliente: string
  obra: string
  local: string
  responsavel: string
  criadoEm: string
  atualizadoEm: string
}

export interface CenarioSalvo {
  id: string
  projetoId: string
  nome: string
  parametros: ParametrosDoCenario
  /** Resultado no momento do salvamento (o que foi apresentado ao cliente). */
  resultado: AvaliacaoDoCenario
  versaoTabelas: string
  versaoCriterioGiro: string
  criterioGiroProvisorio: boolean
  /** Raio necessário do pedido (passo ③), para reabrir a operação com o mesmo pedido. */
  raioNecessarioM: number | null
  /** Campos preenchidos com o padrão da Ribas (Épico 19). */
  origens: OrigensDosCampos
  versaoPadroes: string
  criadoEm: string
  atualizadoEm: string
}

/** Dados editáveis de cada entidade (o resto é gerado pelo repositório). */
export type DadosProjeto = Pick<Projeto, 'cliente' | 'obra' | 'local' | 'responsavel'>
export type DadosCenario = Omit<CenarioSalvo, 'id' | 'criadoEm' | 'atualizadoEm'>

/** Arquivo JSON de exportação/importação de um projeto inteiro (backup e troca entre máquinas, RF25). */
export interface ArquivoDeProjeto {
  formato: 'guindastes-ribas/projeto'
  schemaVersion: number
  exportadoEm: string
  projeto: Projeto
  cenarios: CenarioSalvo[]
}
