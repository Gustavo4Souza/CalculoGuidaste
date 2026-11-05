import { rotuloRegiao } from '../../engine/capacidadeDetalhada'
import type { AvaliacaoDoCenario, ParametrosDoCenario } from '../../types/cenario'
import { NOME_STATUS } from '../resultado/nomes'

const numero = (v: number, casas: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

/** Equivalente em texto da cena 3D, para quem usa leitor de tela. Os valores vêm do motor. */
export function descricaoDaCena(p: ParametrosDoCenario, a: AvaliacaoDoCenario): string {
  const areas = a.giro.regioes.map(rotuloRegiao).join(' e ')
  return (
    `${p.guindasteId} com lança de ${numero(p.lanca.comprimentoM, 2)} m a ${numero(p.lanca.anguloGraus, 1)}°, ` +
    `raio de ${numero(a.geometria.raioM, 2)} m e giro de ${numero(p.giroGraus, 1)}°` +
    `${areas ? `, na ${areas}` : ''}. ${NOME_STATUS[a.status]}.`
  )
}
