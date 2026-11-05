/** Regras de apresentação dos cartões da etapa Guindaste. Não calcula capacidade: só lê a avaliação do motor. */
import type { StatusDoCenario } from '../../types/cenario'

/** Com dado faltando, somatório e utilização estão incompletos e não podem parecer finais. */
export function valorParcial(valor: string, status: StatusDoCenario): string {
  return status === 'sem_dado' ? `${valor} (parcial)` : valor
}

export function textoDoBotaoDeUso(status: StatusDoCenario): string {
  return status === 'sem_dado' ? 'Completar dados' : 'Usar esta configuração'
}

/** Abaixo disto a margem ganha destaque. É só um alerta visual: quem aprova continua sendo o motor. */
export const MARGEM_APERTADA_PERCENTUAL = 10

export interface MargemDaConfiguracao {
  percentual: number
  apertada: boolean
}

export function margemDaConfiguracao(a: { status: StatusDoCenario; percentualUtilizacao: number | null }): MargemDaConfiguracao | null {
  if (a.percentualUtilizacao === null || a.status === 'sem_dado' || a.status === 'nok') return null
  const percentual = 100 - a.percentualUtilizacao
  return { percentual, apertada: percentual < MARGEM_APERTADA_PERCENTUAL }
}

/** Maior margem primeiro; sem margem no fim, mantendo a ordem recebida. Aplicada dentro de cada guindaste (RF15). */
export function ordenarPorMargem<T extends { avaliacao: { status: StatusDoCenario; percentualUtilizacao: number | null } }>(lista: T[]): T[] {
  const margem = (s: T) => margemDaConfiguracao(s.avaliacao)?.percentual ?? -Infinity
  return [...lista].sort((a, b) => margem(b) - margem(a))
}

export interface FiltroDeSugestoes {
  guindaste: string
  mostrarReprovadas: boolean
  soValidadas: boolean
}

export function filtrarSugestoes<T extends { guindasteId: string; avaliacao: { status: StatusDoCenario } }>(lista: T[], f: FiltroDeSugestoes): T[] {
  return lista.filter(
    (s) =>
      (f.guindaste === 'todos' || s.guindasteId === f.guindaste) &&
      (f.mostrarReprovadas || s.avaliacao.status !== 'nok') &&
      (!f.soValidadas || s.avaliacao.status !== 'sem_dado'),
  )
}
