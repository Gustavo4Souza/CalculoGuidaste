import { useEffect, useRef } from 'react'
import { tituloDaEtapa } from '../../store/etapas'
import { useFluxoStore } from '../../store/useFluxoStore'

/**
 * A cada troca de etapa: atualiza o título da aba e leva o foco ao título da tela,
 * para teclado e leitor de tela continuarem do lugar certo. Na simulação, que não
 * tem esse título, o foco vai para a área principal. Não age na primeira renderização.
 */
export function useFocoNaEtapa() {
  const etapa = useFluxoStore((s) => s.etapa)
  const anterior = useRef(etapa)

  useEffect(() => {
    document.title = tituloDaEtapa(etapa)
    if (anterior.current === etapa) return
    anterior.current = etapa
    const titulo = document.querySelector<HTMLElement>('.area-tela h2')
    const alvo = titulo ?? document.getElementById('conteudo')
    if (!alvo) return
    alvo.setAttribute('tabindex', '-1')
    alvo.focus({ preventScroll: true })
  }, [etapa])
}
