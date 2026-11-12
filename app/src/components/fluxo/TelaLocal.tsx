import { ChevronRight } from 'lucide-react'
import { useFluxoStore } from '../../store/useFluxoStore'
import { useSimulacaoStore } from '../../store/useSimulacaoStore'
import { CampoParametro } from '../CampoParametro'
import { SecaoAvancado } from './SecaoAvancado'
import { useSituacaoDasEtapas } from './useSituacaoDasEtapas'

/**
 * ③ Local (Épico 19): onde a carga vai — o RAIO NECESSÁRIO (do centro de giro
 * até a peça), que define a escolha do guindaste, e a altura a vencer. Limite
 * de utilização e dados do ambiente ficam no Avançado.
 */
export function TelaLocal() {
  const cenario = useSimulacaoStore((s) => s.cenario)
  const atualizar = useSimulacaoStore((s) => s.atualizarCenario)
  const raio = useFluxoStore((s) => s.raioNecessarioM)
  const definirRaio = useFluxoStore((s) => s.definirRaioNecessario)
  const irPara = useFluxoStore((s) => s.irPara)
  const situacao = useSituacaoDasEtapas()

  return (
    <form
      className="tela"
      onSubmit={(e) => {
        e.preventDefault()
        if (situacao.guindaste.liberada) irPara('guindaste')
      }}
    >
      <header className="tela__cabecalho">
        <span className="tela__numero">3</span>
        <div>
          <h2>Local</h2>
          <p>A que distância e a que altura a carga precisa chegar.</p>
        </div>
      </header>

      <section className="tela__cartao" aria-label="Posição da carga">
        <CampoParametro
          rotulo="Raio necessário"
          unidade="m"
          valor={raio}
          aoMudar={(v) => definirRaio(Math.max(0, v))}
          aoLimpar={() => definirRaio(null)}
          min={0}
          dica="obrigatório · do centro de giro do guindaste até o centro da peça"
        />
        <CampoParametro
          rotulo="Altura de içamento necessária"
          unidade="m"
          valor={cenario.alturaIcamentoNecessariaM}
          aoMudar={(v) => atualizar((c) => void (c.alturaIcamentoNecessariaM = Math.max(0, v)))}
          aoLimpar={() => atualizar((c) => void (c.alturaIcamentoNecessariaM = null))}
          min={0}
          dica="opcional · base da carga; vazio = não verificar"
        />
      </section>

      <SecaoAvancado>
        <CampoParametro
          rotulo="Limite de utilização"
          unidade="%"
          casas={0}
          valor={cenario.limiteUtilizacaoPercentual}
          aoMudar={(v) => atualizar((c) => void (c.limiteUtilizacaoPercentual = Math.min(100, Math.max(1, v))))}
          min={1}
          max={100}
          dica="acima disto o resultado vira Atenção"
        />
        <CampoParametro
          rotulo="Vento máximo previsto"
          unidade="m/s"
          valor={cenario.ambiente.ventoMaximoMS}
          aoMudar={(v) => atualizar((c) => void (c.ambiente.ventoMaximoMS = Math.max(0, v)))}
          aoLimpar={() => atualizar((c) => void (c.ambiente.ventoMaximoMS = null))}
          min={0}
          dica="informativo, vai para o relatório"
        />
        <CampoParametro
          rotulo="Pressão admissível do solo"
          unidade="kgf/cm²"
          valor={cenario.ambiente.pressaoAdmissivelSoloKgfCm2}
          aoMudar={(v) => atualizar((c) => void (c.ambiente.pressaoAdmissivelSoloKgfCm2 = Math.max(0, v)))}
          aoLimpar={() => atualizar((c) => void (c.ambiente.pressaoAdmissivelSoloKgfCm2 = null))}
          min={0}
          dica="informativo, vai para o relatório"
        />
      </SecaoAvancado>

      {!situacao.guindaste.liberada && <p className="tela__pendencia">{situacao.guindaste.motivo}</p>}
      <div className="tela__acoes">
        <button type="submit" className="comando comando--destaque" disabled={!situacao.guindaste.liberada}>
          Ver guindastes viáveis <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
