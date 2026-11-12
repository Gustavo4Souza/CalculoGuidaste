import { ChevronRight } from 'lucide-react'
import { useFluxoStore } from '../../store/useFluxoStore'
import { useSimulacaoStore } from '../../store/useSimulacaoStore'
import { CampoParametro } from '../CampoParametro'
import { SecaoAvancado } from './SecaoAvancado'
import { useSituacaoDasEtapas } from './useSituacaoDasEtapas'

/**
 * ② Carga (Épico 19): só descrição e peso à vista. Dimensões, CG, lingada,
 * balancim e cabo ficam no Avançado, já com os padrões conservadores da
 * Ribas (selo "padrão") — editar um campo faz a store tirar a marca.
 */
export function TelaCarga() {
  const cenario = useSimulacaoStore((s) => s.cenario)
  const origens = useSimulacaoStore((s) => s.origens)
  const atualizar = useSimulacaoStore((s) => s.atualizarCenario)
  const irPara = useFluxoStore((s) => s.irPara)
  const situacao = useSituacaoDasEtapas()
  const { carga, acessorios } = cenario
  const podeSeguir = carga.pesoKg > 0

  return (
    <form
      className="tela"
      onSubmit={(e) => {
        e.preventDefault()
        if (podeSeguir) irPara('local')
      }}
    >
      <header className="tela__cabecalho">
        <span className="tela__numero">2</span>
        <div>
          <h2>Carga</h2>
          <p>O que vai ser içado e quanto pesa.</p>
        </div>
      </header>

      <section className="tela__cartao" aria-label="Peça a içar">
        <label className="campo-simples">
          Descrição da carga
          <input
            type="text"
            value={carga.descricao}
            placeholder="ex.: bloco de concreto 5 t"
            onChange={(e) => atualizar((c) => void (c.carga.descricao = e.target.value))}
          />
        </label>
        <CampoParametro
          rotulo="Peso da carga"
          unidade="kg"
          casas={0}
          valor={carga.pesoKg}
          aoMudar={(v) => atualizar((c) => void (c.carga.pesoKg = Math.max(0, v)))}
          min={0}
          dica="obrigatório"
        />
      </section>

      <SecaoAvancado>
        <div className="pm-grade3">
          <CampoParametro rotulo="Comprimento da carga" unidade="m" valor={carga.comprimentoM} min={0}
            aoMudar={(v) => atualizar((c) => void (c.carga.comprimentoM = Math.max(0, v)))}
            aoLimpar={() => atualizar((c) => void (c.carga.comprimentoM = null))} />
          <CampoParametro rotulo="Largura da carga" unidade="m" valor={carga.larguraM} min={0}
            aoMudar={(v) => atualizar((c) => void (c.carga.larguraM = Math.max(0, v)))}
            aoLimpar={() => atualizar((c) => void (c.carga.larguraM = null))} />
          <CampoParametro rotulo="Altura da carga" unidade="m" valor={carga.alturaM} min={0}
            padrao={origens['carga.alturaM'] === 'padrao'}
            aoMudar={(v) => atualizar((c) => void (c.carga.alturaM = Math.max(0, v)))}
            aoLimpar={() => atualizar((c) => void (c.carga.alturaM = null))} />
        </div>
        <p className="pm-nota">Centro de gravidade, a partir do centro geométrico da carga.</p>
        <div className="pm-grade3">
          <CampoParametro rotulo="CG dx" unidade="m" valor={carga.centroDeGravidade.dx}
            aoMudar={(v) => atualizar((c) => void (c.carga.centroDeGravidade.dx = v))} />
          <CampoParametro rotulo="CG dy" unidade="m" valor={carga.centroDeGravidade.dy}
            aoMudar={(v) => atualizar((c) => void (c.carga.centroDeGravidade.dy = v))} />
          <CampoParametro rotulo="CG dz" unidade="m" valor={carga.centroDeGravidade.dz}
            aoMudar={(v) => atualizar((c) => void (c.carga.centroDeGravidade.dz = v))} />
        </div>
        <CampoParametro
          rotulo="Massa da lingada"
          unidade="kg"
          casas={0}
          valor={acessorios.massaLingadaKg}
          padrao={origens['acessorios.massaLingadaKg'] === 'padrao'}
          aoMudar={(v) => atualizar((c) => void (c.acessorios.massaLingadaKg = Math.max(0, v)))}
          aoLimpar={() => atualizar((c) => void (c.acessorios.massaLingadaKg = null))}
          dica="0 se o içamento não usa lingada"
          min={0}
        />
        <CampoParametro
          rotulo="Altura da lingada"
          unidade="m"
          valor={acessorios.alturaLingadaM}
          padrao={origens['acessorios.alturaLingadaM'] === 'padrao'}
          aoMudar={(v) => atualizar((c) => void (c.acessorios.alturaLingadaM = Math.max(0, v)))}
          aoLimpar={() => atualizar((c) => void (c.acessorios.alturaLingadaM = null))}
          min={0}
          dica="do gancho ao topo da carga, com balancim"
        />
        <label className="checkbox">
          <input
            type="checkbox"
            checked={acessorios.usaBalancim}
            onChange={(e) => atualizar((c) => void (c.acessorios.usaBalancim = e.target.checked))}
          />
          Usar balancim
        </label>
        {acessorios.usaBalancim && (
          <CampoParametro
            rotulo="Massa do balancim"
            unidade="kg"
            casas={0}
            valor={acessorios.massaBalancimKg}
            aoMudar={(v) => atualizar((c) => void (c.acessorios.massaBalancimKg = Math.max(0, v)))}
            min={0}
          />
        )}
        <CampoParametro
          rotulo="Massa linear do cabo"
          unidade="kg/m"
          casas={3}
          valor={cenario.cabo.massaLinearKgM}
          padrao={origens['cabo.massaLinearKgM'] === 'padrao'}
          aoMudar={(v) => atualizar((c) => void (c.cabo.massaLinearKgM = Math.max(0, v)))}
          aoLimpar={() => atualizar((c) => void (c.cabo.massaLinearKgM = null))}
          min={0}
          dica="cabo 5/8″ — use o certificado do cabo instalado"
        />
      </SecaoAvancado>

      {!podeSeguir && <p className="tela__pendencia">Para continuar, informe o peso da carga.</p>}
      <div className="tela__acoes">
        <button type="submit" className="comando comando--destaque" disabled={!podeSeguir || !situacao.local.liberada}>
          Continuar <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
