import { useProjetosStore } from '../../store/useProjetosStore'
import { Check, ChevronLeft, ChevronRight, Lock } from 'lucide-react'
import { ETAPAS_NUMERADAS, ORDEM_ETAPAS } from '../../store/etapas'
import { useFluxoStore } from '../../store/useFluxoStore'
import { useSituacaoDasEtapas } from './useSituacaoDasEtapas'

/**
 * Barra de etapas (Épico 19): ① Projeto ─ ② Carga ─ ③ Local ─ ④ Guindaste ─
 * ⑤ Resultado. A simulação 3D ("Ajustar no 3D") fica fora da sequência. Navegável: qualquer etapa liberada abre com
 * um clique; uma bloqueada mostra o cadeado e diz o que falta. Voltar e
 * Avançar à direita seguem a ordem das etapas.
 */
export function BarraDeEtapas() {
  const etapa = useFluxoStore((s) => s.etapa)
  const projetoAtivo = useFluxoStore((s) => s.projetoAtivo)
  const livre = useFluxoStore((s) => s.livre)
  const irPara = useFluxoStore((s) => s.irPara)
  const cenarioAberto = useProjetosStore((s) => s.aberto !== null)
  const situacao = useSituacaoDasEtapas()
  const indice = ORDEM_ETAPAS.indexOf(etapa)
  const anterior = ORDEM_ETAPAS[indice - 1]
  // Do Resultado não se "avança" para o 3D: ele abre pelo botão "Ajustar no 3D".
  const proxima = etapa === 'resultado' ? undefined : ORDEM_ETAPAS[indice + 1]

  return (
    <nav className="etapas" aria-label="Etapas do trabalho">
      <ol className="etapas__lista">
        {ETAPAS_NUMERADAS.map((e, i) => {
          const s = situacao[e.id]
          const atual = e.id === etapa
          const feita = s.liberada && ORDEM_ETAPAS.indexOf(e.id) < indice
          return (
            <li key={e.id} className="etapas__item">
              {i > 0 && <span className="etapas__ligacao" aria-hidden="true" />}
              <button
                type="button"
                className={`etapa ${atual ? 'etapa--atual' : ''} ${feita ? 'etapa--feita' : ''}`}
                aria-current={atual ? 'step' : undefined}
                disabled={!s.liberada}
                title={s.liberada ? `Ir para ${e.rotulo}` : s.motivo}
                onClick={() => irPara(e.id)}
              >
                <span className="etapa__numero" aria-hidden="true">
                  {!s.liberada ? <Lock size={11} /> : feita ? <Check size={12} /> : e.numero}
                </span>
                {e.rotulo}
              </button>
            </li>
          )
        })}
      </ol>

      {/* Com cenário salvo, a barra de título já mostra projeto e operação. */}
      {!cenarioAberto && (
        <span className="etapas__contexto" title="Projeto em que você está trabalhando">
          {projetoAtivo
            ? `${projetoAtivo.cliente} › ${projetoAtivo.obra}`
            : livre
              ? 'Simulação livre — o projeto é criado ao salvar'
              : 'Sem projeto'}
        </span>
      )}

      <div className="etapas__navegacao">
        <button type="button" className="comando" disabled={!anterior} onClick={() => anterior && irPara(anterior)}>
          <ChevronLeft size={14} aria-hidden="true" /> {etapa === 'simulacao' && !livre ? 'Voltar ao resultado' : 'Voltar'}
        </button>
        {proxima && (
          <button
            type="button"
            className="comando comando--destaque"
            disabled={!situacao[proxima].liberada}
            title={situacao[proxima].liberada ? undefined : situacao[proxima].motivo}
            onClick={() => irPara(proxima)}
          >
            Avançar <ChevronRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </nav>
  )
}
