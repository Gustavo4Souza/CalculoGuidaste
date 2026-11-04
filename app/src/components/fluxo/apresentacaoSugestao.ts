/** Regras de apresentação dos cartões da etapa Guindaste. Não calcula capacidade: só lê a avaliação do motor. */
import type { StatusDoCenario } from '../../types/cenario'

/** Com dado faltando, somatório e utilização estão incompletos e não podem parecer finais. */
export function valorParcial(valor: string, status: StatusDoCenario): string {
  return status === 'sem_dado' ? `${valor} (parcial)` : valor
}

export function textoDoBotaoDeUso(status: StatusDoCenario): string {
  return status === 'sem_dado' ? 'Completar dados' : 'Usar esta configuração'
}
