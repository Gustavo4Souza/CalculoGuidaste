/**
 * Limite de segurança do engenheiro (pedido do engenheiro da Ribas, 26/11/2026).
 *
 * A tabela do fabricante já é uma fração do tombamento (MD-300L: 85%). O
 * engenheiro ajusta o limite em "% do tombamento" para cada cliente:
 *  - abaixo da base (ex.: 75%) → cliente conservador; passar dele REPROVA;
 *  - acima da base (ex.: 90%) → cliente assume o risco; o sistema calcula,
 *    mas a operação continua REPROVADA por estar acima da tabela do
 *    fabricante, com o aviso "operação com risco — inviável".
 * Internamente o limite é guardado em % da capacidade da tabela
 * (`limiteUtilizacaoPercentual`), que é o que o motor compara.
 */
import type { EspecificacaoGuindaste } from '../types/especificacao'

/** Maior limite aceito, em % da tabela: o próprio tombamento, ou 100% se a ficha não traz a base. */
export function limiteMaximoDaTabela(esp: EspecificacaoGuindaste): number {
  const base = esp.baseDaTabela.percentualTombamento
  return base === null ? 100 : (100 / base) * 100
}

/** Limite efetivo (% da tabela), dentro de 1% e do teto do guindaste. */
export function limiteEfetivo(limiteTabelaPercentual: number, esp: EspecificacaoGuindaste): number {
  return Math.min(limiteMaximoDaTabela(esp), Math.max(1, limiteTabelaPercentual))
}

/** % da tabela → % do tombamento (null se a ficha não informa a base). */
export function tabelaParaTombamento(limiteTabelaPercentual: number, esp: EspecificacaoGuindaste): number | null {
  const base = esp.baseDaTabela.percentualTombamento
  return base === null ? null : (limiteTabelaPercentual * base) / 100
}

/** % do tombamento → % da tabela (só para guindaste com base conhecida). */
export function tombamentoParaTabela(limiteTombamentoPercentual: number, esp: EspecificacaoGuindaste): number {
  const base = esp.baseDaTabela.percentualTombamento ?? 100
  return (limiteTombamentoPercentual / base) * 100
}

/** O limite passa da tabela do fabricante (cliente assumindo o risco)? */
export function limiteAcimaDaTabela(limiteTabelaPercentual: number): boolean {
  return limiteTabelaPercentual > 100 + 1e-9
}

export const AVISO_RISCO =
  'Operação com risco e inviável: acima da capacidade da tabela do fabricante. ' +
  'Calculada só porque o cliente aceitou um limite maior — a Ribas não a aprova.'
