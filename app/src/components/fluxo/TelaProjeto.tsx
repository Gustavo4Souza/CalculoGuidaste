import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { camposFaltandoNoProjeto } from '../../store/etapas'
import { useFluxoStore } from '../../store/useFluxoStore'
import { useProjetosStore } from '../../store/useProjetosStore'
import { ROTULO_STATUS_CURTO } from '../projetos/rotulos'
import { SecaoAvancado } from './SecaoAvancado'

function CampoTexto({ rotulo, valor, aoMudar, obrigatorio = false }: {
  rotulo: string
  valor: string
  aoMudar: (v: string) => void
  obrigatorio?: boolean
}) {
  return (
    <label className="campo-simples">
      <span>
        {rotulo}
        {obrigatorio && <span className="obrigatorio" aria-hidden="true"> *</span>}
      </span>
      <input type="text" value={valor} required={obrigatorio} onChange={(e) => aoMudar(e.target.value)} />
    </label>
  )
}

/**
 * ① Projeto (Épico 19): para quem é o trabalho. Projeto novo (só cliente e
 * obra são obrigatórios; local e responsável no Avançado) ou um existente —
 * neste caso dá para reabrir uma operação já salva.
 */
export function TelaProjeto() {
  const projetos = useProjetosStore((s) => s.projetos)
  const projetoId = useProjetosStore((s) => s.projetoId)
  const cenarios = useProjetosStore((s) => s.cenarios)
  const mensagem = useProjetosStore((s) => s.mensagem)
  const carregarProjetos = useProjetosStore((s) => s.carregarProjetos)
  const selecionarProjeto = useProjetosStore((s) => s.selecionarProjeto)
  const criarProjeto = useProjetosStore((s) => s.criarProjeto)
  const abrirCenario = useProjetosStore((s) => s.abrirCenario)
  const projetoAtivo = useFluxoStore((s) => s.projetoAtivo)
  const iniciarOperacao = useFluxoStore((s) => s.iniciarOperacao)

  const [modo, setModo] = useState<'novo' | 'existente'>(projetoId || projetoAtivo ? 'existente' : 'novo')
  const [novo, setNovo] = useState({ cliente: '', obra: '', local: '', responsavel: '' })
  const [trabalhando, setTrabalhando] = useState(false)

  useEffect(() => {
    void carregarProjetos('')
    if (projetoAtivo && !projetoId) void selecionarProjeto(projetoAtivo.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const projeto = projetos.find((p) => p.id === projetoId) ?? null
  const faltando = camposFaltandoNoProjeto(novo)
  const valido = modo === 'novo' ? faltando.length === 0 : projeto !== null

  async function continuar() {
    setTrabalhando(true)
    try {
      const p = modo === 'novo' ? await criarProjeto(novo) : projeto
      if (p) iniciarOperacao(p)
    } finally {
      setTrabalhando(false)
    }
  }

  return (
    <form
      className="tela"
      onSubmit={(e) => {
        e.preventDefault()
        if (valido) void continuar()
      }}
    >
      <header className="tela__cabecalho">
        <span className="tela__numero">1</span>
        <div>
          <h2>Projeto</h2>
          <p>Para quem é o trabalho.</p>
        </div>
      </header>

      <div className="segmentado tela__modo" role="group" aria-label="Tipo de projeto">
        <button type="button" className="segmentado__opcao" aria-pressed={modo === 'novo'} onClick={() => setModo('novo')}>
          Novo projeto
        </button>
        <button
          type="button"
          className="segmentado__opcao"
          aria-pressed={modo === 'existente'}
          disabled={projetos.length === 0}
          title={projetos.length === 0 ? 'Nenhum projeto salvo ainda' : undefined}
          onClick={() => setModo('existente')}
        >
          Projeto existente
        </button>
      </div>

      {mensagem?.tipo === 'erro' && (
        <div className="projetos__mensagem projetos__mensagem--erro" role="alert">
          {mensagem.texto}
        </div>
      )}

      {modo === 'novo' ? (
        <>
          <section className="tela__cartao" aria-label="Dados do projeto">
            <div className="tela__grade2">
              <CampoTexto rotulo="Cliente" obrigatorio valor={novo.cliente} aoMudar={(cliente) => setNovo({ ...novo, cliente })} />
              <CampoTexto rotulo="Obra" obrigatorio valor={novo.obra} aoMudar={(obra) => setNovo({ ...novo, obra })} />
            </div>
            <p className="tela__nota">* obrigatório.</p>
          </section>
          <SecaoAvancado>
            <div className="tela__grade2">
              <CampoTexto rotulo="Local" valor={novo.local} aoMudar={(local) => setNovo({ ...novo, local })} />
              <CampoTexto
                rotulo="Responsável técnico"
                valor={novo.responsavel}
                aoMudar={(responsavel) => setNovo({ ...novo, responsavel })}
              />
            </div>
          </SecaoAvancado>
        </>
      ) : (
        <section className="tela__cartao" aria-label="Projeto existente">
          <label className="campo-simples">
            Projeto
            <select value={projetoId ?? ''} onChange={(e) => void selecionarProjeto(e.target.value || null)}>
              <option value="">Escolha um projeto…</option>
              {projetos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.cliente} — {p.obra}
                </option>
              ))}
            </select>
          </label>
          {projeto && cenarios.length > 0 && (
            <>
              <h3 className="tela__secao">Operações deste projeto</h3>
              <ul className="tela__lista">
                {cenarios.map((c) => (
                  <li key={c.id}>
                    <span>
                      <strong>{c.nome}</strong> · {c.parametros.guindasteId}
                    </span>
                    <span className={`selo-status selo-status--${c.resultado.status}`}>{ROTULO_STATUS_CURTO[c.resultado.status]}</span>
                    <button type="button" className="comando" onClick={() => void abrirCenario(c.id)}>
                      Abrir
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {modo === 'novo' && faltando.length > 0 && <p className="tela__pendencia">Para continuar, preencha: {faltando.join(', ')}.</p>}
      {modo === 'existente' && !valido && <p className="tela__pendencia">Para continuar, escolha o projeto.</p>}
      <div className="tela__acoes">
        <button type="submit" className="comando comando--destaque" disabled={trabalhando || !valido}>
          {modo === 'novo' ? 'Criar projeto e continuar' : 'Nova operação neste projeto'} <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
