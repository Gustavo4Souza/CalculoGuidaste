import { useEffect } from 'react'
import { CATALOGO } from '../../data/catalogo'
import { parametrosIniciais } from '../../store/parametrosIniciais'
import { temAlteracaoNaoSalva } from '../../store/rascunho'
import { useProjetosStore } from '../../store/useProjetosStore'
import { useSimulacaoStore } from '../../store/useSimulacaoStore'

/** Pede confirmação ao fechar a aba com trabalho não salvo (o rascunho vale só para esta aba). */
export function useAvisoAoSair() {
  useEffect(() => {
    const aoSair = (e: BeforeUnloadEvent) => {
      const { cenario } = useSimulacaoStore.getState()
      const salvo = useProjetosStore.getState().aberto?.cenario.parametros ?? null
      if (temAlteracaoNaoSalva(cenario, parametrosIniciais(CATALOGO[cenario.guindasteId]), salvo)) e.preventDefault()
    }
    window.addEventListener('beforeunload', aoSair)
    return () => window.removeEventListener('beforeunload', aoSair)
  }, [])
}
