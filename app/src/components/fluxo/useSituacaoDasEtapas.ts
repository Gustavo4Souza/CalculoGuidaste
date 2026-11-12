import { situacaoDasEtapas } from '../../store/etapas'
import { useFluxoStore } from '../../store/useFluxoStore'
import { useSimulacaoStore } from '../../store/useSimulacaoStore'

/** Liberação de cada etapa (com o motivo das bloqueadas), reativa às stores do fluxo e da simulação. */
export function useSituacaoDasEtapas() {
  const livre = useFluxoStore((s) => s.livre)
  const temProjetoAtivo = useFluxoStore((s) => s.projetoAtivo !== null)
  const raioNecessarioM = useFluxoStore((s) => s.raioNecessarioM)
  const configuracaoEscolhida = useFluxoStore((s) => s.configuracaoEscolhida)
  const cenario = useSimulacaoStore((s) => s.cenario)
  return situacaoDasEtapas({ livre, temProjetoAtivo, raioNecessarioM, configuracaoEscolhida }, cenario)
}
