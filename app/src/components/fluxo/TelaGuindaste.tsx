import { Truck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CATALOGO } from '../../data/catalogo'
import { rotuloRegiao } from '../../engine/capacidadeDetalhada'
import { sugerirConfiguracoes, type SugestaoDeConfiguracao } from '../../engine/sugerirConfiguracoes'
import { baseDoPedido, frotaParaSugestao, useFluxoStore } from '../../store/useFluxoStore'
import { formatarMassa, formatarPercentual, useInterfaceStore } from '../../store/useInterfaceStore'
import { useSimulacaoStore } from '../../store/useSimulacaoStore'
import type { ParametrosDoCenario } from '../../types/cenario'
import { ROTULO_STATUS_CURTO } from '../projetos/rotulos'
import { filtrarSugestoes, margemDaConfiguracao, ordenarPorMargem, textoDoBotaoDeUso, valorParcial } from './apresentacaoSugestao'

const m = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`
const graus = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}°`

function CartaoDaConfiguracao({ s, aoUsar }: { s: SugestaoDeConfiguracao; aoUsar: () => void }) {
  const unidade = useInterfaceStore((st) => st.unidadeMassa)
  const a = s.avaliacao
  const margem = margemDaConfiguracao(a)
  const nome = `${s.guindasteId} · lança ${m(s.comprimentoLancaM)} · ${rotuloRegiao(s.regiao)}`
  return (
    <article className={`sugestao sugestao--${a.status}`} aria-label={nome}>
      <header className="sugestao__cabecalho">
        <strong>
          Lança {m(s.comprimentoLancaM)} · {rotuloRegiao(s.regiao)}
        </strong>
        <span className={`selo-status selo-status--${a.status}`}>{ROTULO_STATUS_CURTO[a.status]}</span>
      </header>
      <table className="resultado__valores">
        <tbody>
          <tr>
            <th scope="row">Capacidade da tabela</th>
            <td>{a.capacidade.capacidadeKg === null ? 'sem dado' : formatarMassa(a.capacidade.capacidadeKg, unidade)}</td>
          </tr>
          <tr>
            <th scope="row">Somatório de cargas</th>
            <td>{valorParcial(formatarMassa(a.somatorio.totalKg, unidade), a.status)}</td>
          </tr>
          <tr>
            <th scope="row">Utilização</th>
            <td>{a.percentualUtilizacao === null ? '—' : valorParcial(formatarPercentual(a.percentualUtilizacao), a.status)}</td>
          </tr>
          {margem && (
            <tr className={margem.apertada ? 'sugestao__margem--apertada' : undefined}>
              <th scope="row">Margem</th>
              <td>
                {formatarPercentual(margem.percentual)}
                {margem.apertada && ' · apertada'}
              </td>
            </tr>
          )}
          <tr>
            <th scope="row">Ângulo da lança · giro</th>
            <td>
              {graus(s.parametros.lanca.anguloGraus)} · {graus(s.giroGraus)}
            </td>
          </tr>
        </tbody>
      </table>
      {a.status === 'sem_dado' && (
        <ul className="sugestao__motivos">
          {a.motivosSemDado.map((mot) => (
            <li key={mot}>{mot}</li>
          ))}
        </ul>
      )}
      {a.status === 'nok' && (
        <ul className="sugestao__motivos">
          {a.verificacoes
            .filter((v) => !v.aprovada && v.id !== 'limite_engenheiro')
            .map((v) => (
              <li key={v.id}>
                {v.descricao}: {v.detalhe}
              </li>
            ))}
        </ul>
      )}
      <button
        type="button"
        className={`comando ${a.status === 'sem_dado' ? '' : 'comando--destaque'}`}
        aria-label={`${a.status === 'sem_dado' ? 'Completar dados de' : 'Usar'} ${nome}`}
        onClick={aoUsar}
      >
        {textoDoBotaoDeUso(a.status)}
      </button>
    </article>
  )
}

/** A mesma lista em uma tabela, para comparar muitas configurações de uma vez. */
function TabelaDeConfiguracoes({ lista, aoUsar }: { lista: SugestaoDeConfiguracao[]; aoUsar: (s: SugestaoDeConfiguracao) => void }) {
  const unidade = useInterfaceStore((st) => st.unidadeMassa)
  return (
    <div className="sugestoes-tabela__rolagem">
      <table className="sugestoes-tabela">
        <thead>
          <tr>
            <th scope="col">Lança</th>
            <th scope="col">Área</th>
            <th scope="col">Situação</th>
            <th scope="col">Capacidade</th>
            <th scope="col">Somatório</th>
            <th scope="col">Utilização</th>
            <th scope="col">Margem</th>
            <th scope="col">
              <span className="visualmente-oculto">Ação</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {lista.map((s) => {
            const a = s.avaliacao
            const margem = margemDaConfiguracao(a)
            const nome = `${s.guindasteId} · lança ${m(s.comprimentoLancaM)} · ${rotuloRegiao(s.regiao)}`
            return (
              <tr key={`${s.comprimentoLancaM}-${s.regiao}`}>
                <td>{m(s.comprimentoLancaM)}</td>
                <td>{rotuloRegiao(s.regiao)}</td>
                <td>
                  <span className={`selo-status selo-status--${a.status}`}>{ROTULO_STATUS_CURTO[a.status]}</span>
                </td>
                <td>{a.capacidade.capacidadeKg === null ? 'sem dado' : formatarMassa(a.capacidade.capacidadeKg, unidade)}</td>
                <td>{valorParcial(formatarMassa(a.somatorio.totalKg, unidade), a.status)}</td>
                <td>{a.percentualUtilizacao === null ? '—' : valorParcial(formatarPercentual(a.percentualUtilizacao), a.status)}</td>
                <td className={margem?.apertada ? 'sugestao__margem--apertada' : undefined}>
                  {margem ? `${formatarPercentual(margem.percentual)}${margem.apertada ? ' · apertada' : ''}` : '—'}
                </td>
                <td>
                  <button
                    type="button"
                    className={`comando ${a.status === 'sem_dado' ? '' : 'comando--destaque'}`}
                    aria-label={`${a.status === 'sem_dado' ? 'Completar dados de' : 'Usar'} ${nome}`}
                    onClick={() => aoUsar(s)}
                  >
                    {a.status === 'sem_dado' ? 'Completar' : 'Usar'}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/**
 * ④ Guindaste (Épicos 18 e 19, RF05/RF15): para a carga (②) e o raio (③), cada
 * configuração candidata da frota avaliada pelo próprio motor
 * (`sugerirConfiguracoes`), com o MENOR guindaste primeiro. Reprovadas
 * ficam recolhidas; o que a lança não alcança é listado à parte.
 */
export function TelaGuindaste() {
  const cenario = useSimulacaoStore((s) => s.cenario)
  const raio = useFluxoStore((s) => s.raioNecessarioM)
  const escolher = useFluxoStore((s) => s.escolherConfiguracao)
  const origens = useSimulacaoStore((s) => s.origens)
  // As origens dos padrões dependem do guindaste do card (pernas e moitão do TM-130).
  const usar = (p: ParametrosDoCenario) => escolher(p, baseDoPedido(CATALOGO[p.guindasteId], cenario, origens).origens)
  const [mostrarReprovadas, setMostrarReprovadas] = useState(false)
  const [ordem, setOrdem] = useState<'padrao' | 'margem'>('padrao')
  const [guindasteFiltro, setGuindasteFiltro] = useState('todos')
  const [soValidadas, setSoValidadas] = useState(false)
  const [visao, setVisao] = useState<'cartoes' | 'tabela'>('cartoes')

  const resultado = useMemo(() => {
    if (raio === null) return null
    const candidatos = frotaParaSugestao().map((ctx) => ({ ctx, base: baseDoPedido(ctx, cenario, origens).parametros }))
    return sugerirConfiguracoes(candidatos, raio)
  }, [cenario, raio, origens])

  if (!resultado || raio === null) return null
  const porGuindaste = [...new Set(resultado.sugestoes.map((s) => s.guindasteId))]
  const foraDeAlcance = (id: string) => resultado.foraDeAlcance.filter((f) => f.guindasteId === id)
  const guindastesSemAlcance = frotaParaSugestao().filter((c) => !porGuindaste.includes(c.guindaste.id))
  const totalReprovadas = resultado.sugestoes.filter((s) => s.avaliacao.status === 'nok').length

  return (
    <div className="tela">
      <header className="tela__cabecalho">
        <span className="tela__numero">4</span>
        <div>
          <h2>Guindaste</h2>
          <p>
            Configurações da frota para a carga de {formatarMassa(cenario.carga.pesoKg, 'kg')} a {m(raio)} de raio, com o{' '}
            <strong>menor guindaste primeiro</strong>. Cada resultado é o cálculo completo do motor, com o somatório de cargas.
          </p>
        </div>
      </header>

      <div className="tela__barra">
        <label className="campo-simples campo-simples--linha">
          Guindaste
          <select value={guindasteFiltro} onChange={(e) => setGuindasteFiltro(e.target.value)}>
            <option value="todos">Todos</option>
            {porGuindaste.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={soValidadas} onChange={(e) => setSoValidadas(e.target.checked)} />
          Só com todos os dados
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={mostrarReprovadas} onChange={(e) => setMostrarReprovadas(e.target.checked)} />
          Mostrar reprovadas ({totalReprovadas})
        </label>
        <label className="campo-simples campo-simples--linha">
          Ordenar dentro de cada guindaste
          <select value={ordem} onChange={(e) => setOrdem(e.target.value as 'padrao' | 'margem')}>
            <option value="padrao">Situação e lança mais curta</option>
            <option value="margem">Maior margem</option>
          </select>
        </label>
        <label className="campo-simples campo-simples--linha">
          Ver como
          <select value={visao} onChange={(e) => setVisao(e.target.value as 'cartoes' | 'tabela')}>
            <option value="cartoes">Cartões</option>
            <option value="tabela">Tabela</option>
          </select>
        </label>
      </div>

      {porGuindaste.filter((id) => guindasteFiltro === 'todos' || id === guindasteFiltro).map((id) => {
        const { guindaste } = CATALOGO[id]
        const filtradas = filtrarSugestoes(resultado.sugestoes, { guindaste: id, mostrarReprovadas, soValidadas })
        const lista = ordem === 'margem' ? ordenarPorMargem(filtradas) : filtradas
        const fora = foraDeAlcance(id)
        return (
          <section key={id} className="tela__cartao" aria-label={guindaste.nome}>
            <h3 className="sugestoes__guindaste">
              <Truck size={18} aria-hidden="true" /> {guindaste.nome}
              <small>
                {guindaste.fabricante} · {(guindaste.capacidadeNominalKg / 1000).toLocaleString('pt-BR')} t nominais
              </small>
            </h3>
            {lista.length === 0 ? (
              <p className="tela__vazio">Nenhuma configuração deste guindaste atende aos filtros.</p>
            ) : visao === 'tabela' ? (
              <TabelaDeConfiguracoes lista={lista} aoUsar={(s) => usar(s.parametros)} />
            ) : (
              <div className="sugestoes">
                {lista.map((s) => (
                  <CartaoDaConfiguracao key={`${s.comprimentoLancaM}-${s.regiao}`} s={s} aoUsar={() => usar(s.parametros)} />
                ))}
              </div>
            )}
            {fora.length > 0 && (
              <p className="tela__nota">
                Não alcançam {m(raio)}: {fora.map((f) => `lança ${m(f.comprimentoLancaM)}`).join(', ')}.
              </p>
            )}
          </section>
        )
      })}

      {guindastesSemAlcance.map((ctx) => (
        <section key={ctx.guindaste.id} className="tela__cartao tela__cartao--apagado" aria-label={ctx.guindaste.nome}>
          <h3 className="sugestoes__guindaste">
            <Truck size={18} aria-hidden="true" /> {ctx.guindaste.nome}
          </h3>
          <p className="tela__vazio">Nenhuma lança deste guindaste alcança {m(raio)} de raio.</p>
        </section>
      ))}

      <p className="tela__nota">
        Sugestões com a lança principal. O JIB, as sapatas e todos os outros parâmetros continuam ajustáveis na simulação.
      </p>
    </div>
  )
}
