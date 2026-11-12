import { useEffect, useState } from 'react'
import { useInterfaceStore } from '../../store/useInterfaceStore'
import { useProjetosStore } from '../../store/useProjetosStore'
import type { DadosProjeto, Projeto } from '../../types/projeto'
import { Dialogo } from '../Dialogo'
import { baixarArquivoDeProjeto } from './arquivos'
import { ROTULO_STATUS_CURTO } from './rotulos'

const PROJETO_VAZIO: DadosProjeto = { cliente: '', obra: '', local: '', responsavel: '' }

function confirmar(mensagem: string): boolean {
  return window.confirm(mensagem)
}

/** Formulário de projeto (novo ou edição). */
function FormularioProjeto({
  inicial,
  aoSalvar,
  aoCancelar,
}: {
  inicial: DadosProjeto
  aoSalvar: (dados: DadosProjeto) => void
  aoCancelar: () => void
}) {
  const [dados, setDados] = useState(inicial)
  const campo = (chave: keyof DadosProjeto, rotulo: string) => (
    <label className="campo-simples">
      {rotulo}
      <input value={dados[chave]} onChange={(e) => setDados({ ...dados, [chave]: e.target.value })} />
    </label>
  )
  return (
    <form
      className="projetos__formulario"
      onSubmit={(e) => {
        e.preventDefault()
        if (dados.cliente.trim() && dados.obra.trim()) aoSalvar(dados)
      }}
    >
      {campo('cliente', 'Cliente')}
      {campo('obra', 'Obra')}
      {campo('local', 'Local')}
      {campo('responsavel', 'Responsável técnico')}
      <div className="projetos__acoes">
        <button type="submit" className="comando comando--destaque" disabled={!dados.cliente.trim() || !dados.obra.trim()}>
          Salvar projeto
        </button>
        <button type="button" className="comando" onClick={aoCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

/**
 * Gerenciador de projetos e operações (Épicos 15 e 19, RF24):
 * Projeto → Operações, com criar / buscar / editar / duplicar /
 * excluir / abrir, exportar o projeto em JSON e escolher operações para
 * comparar lado a lado.
 */
export function DialogoProjetos() {
  return (
    <Dialogo nome="projetos" titulo="Projetos e operações" largura={1100}>
      <GerenciadorDeProjetos />
    </Dialogo>
  )
}

function GerenciadorDeProjetos() {
  const s = useProjetosStore()
  const abrirDialogo = useInterfaceStore((st) => st.abrirDialogo)
  const [editando, setEditando] = useState<Projeto | 'novo' | null>(null)
  const [paraComparar, setParaComparar] = useState<string[]>([])

  useEffect(() => {
    void s.carregarProjetos()
    // Só ao abrir o diálogo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const projetoSelecionado = s.projetos.find((p) => p.id === s.projetoId) ?? null

  return (
    <div className="projetos">
      {s.mensagem && (
        <div className={`projetos__mensagem projetos__mensagem--${s.mensagem.tipo}`} role="status">
          {s.mensagem.texto}
          <button type="button" className="comando" onClick={s.limparMensagem} aria-label="Fechar mensagem">
            ✕
          </button>
        </div>
      )}

      <div className="projetos__colunas">
        {/* ------------------------------------------------ projetos */}
        <section className="projetos__coluna" aria-label="Projetos">
          <h3>Projetos</h3>
          <input
            type="search"
            className="projetos__busca"
            placeholder="Buscar cliente, obra, local, responsável…"
            aria-label="Buscar projetos"
            value={s.busca}
            onChange={(e) => void s.carregarProjetos(e.target.value)}
          />
          {editando ? (
            <FormularioProjeto
              inicial={editando === 'novo' ? PROJETO_VAZIO : editando}
              aoCancelar={() => setEditando(null)}
              aoSalvar={async (dados) => {
                if (editando === 'novo') await s.criarProjeto(dados)
                else await s.atualizarProjeto(editando.id, dados)
                setEditando(null)
              }}
            />
          ) : (
            <button type="button" className="comando comando--destaque" onClick={() => setEditando('novo')}>
              + Novo projeto
            </button>
          )}
          <ul className="projetos__lista">
            {s.projetos.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={`projetos__item ${p.id === s.projetoId ? 'projetos__item--ativo' : ''}`}
                  onClick={() => {
                    setParaComparar([])
                    void s.selecionarProjeto(p.id)
                  }}
                >
                  <strong>{p.cliente}</strong>
                  <span>{p.obra}</span>
                  <small>
                    {p.local}
                    {p.responsavel && ` · ${p.responsavel}`}
                  </small>
                </button>
              </li>
            ))}
            {s.projetos.length === 0 && <li className="projetos__vazio">Nenhum projeto{s.busca && ' encontrado'}.</li>}
          </ul>
          {projetoSelecionado && !editando && (
            <div className="projetos__acoes">
              <button type="button" className="comando" onClick={() => setEditando(projetoSelecionado)}>
                Editar
              </button>
              <button
                type="button"
                className="comando"
                onClick={async () => baixarArquivoDeProjeto(await s.exportarProjeto(projetoSelecionado.id))}
              >
                Exportar JSON
              </button>
              <button
                type="button"
                className="comando comando--perigo"
                onClick={() =>
                  confirmar(`Excluir o projeto "${projetoSelecionado.cliente} — ${projetoSelecionado.obra}" com todas as operações?`) &&
                  void s.excluirProjeto(projetoSelecionado.id)
                }
              >
                Excluir
              </button>
            </div>
          )}
        </section>

        {/* ------------------------------------------------ cenários */}
        <section className="projetos__coluna projetos__coluna--larga" aria-label="Operações">
          <h3>Operações</h3>
          {!s.projetoId ? (
            <p className="projetos__vazio">Selecione um projeto.</p>
          ) : (
            <>
              <table className="projetos__tabela">
                <thead>
                  <tr>
                    <th aria-label="Comparar" />
                    <th>Operação</th>
                    <th>Guindaste</th>
                    <th>Utilização</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {s.cenarios.map((c) => (
                    <tr key={c.id} className={s.aberto?.cenario.id === c.id ? 'projetos__tabela-aberto' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Comparar ${c.nome}`}
                          checked={paraComparar.includes(c.id)}
                          onChange={(e) =>
                            setParaComparar(e.target.checked ? [...paraComparar, c.id] : paraComparar.filter((x) => x !== c.id))
                          }
                        />
                      </td>
                      <td>{c.nome}</td>
                      <td>{c.parametros.guindasteId}</td>
                      <td>{c.resultado.percentualUtilizacao === null ? '—' : `${c.resultado.percentualUtilizacao.toFixed(1)}%`}</td>
                      <td>
                        <span className={`selo-status selo-status--${c.resultado.status}`}>{ROTULO_STATUS_CURTO[c.resultado.status]}</span>
                      </td>
                      <td className="projetos__tabela-acoes">
                        <button
                          type="button"
                          className="comando comando--destaque"
                          onClick={async () => {
                            await s.abrirCenario(c.id)
                            abrirDialogo(null)
                          }}
                        >
                          Abrir
                        </button>
                        <button
                          type="button"
                          className="comando"
                          title="Duplicar operação"
                          onClick={() => {
                            const nome = window.prompt('Nome da nova operação', `${c.nome} (cópia)`)
                            if (nome?.trim()) void s.duplicarCenario(c.id, nome.trim())
                          }}
                        >
                          Duplicar
                        </button>
                        <button
                          type="button"
                          className="comando"
                          title="Renomear operação"
                          onClick={() => {
                            const nome = window.prompt('Novo nome da operação', c.nome)
                            if (nome?.trim()) void s.renomearCenario(c.id, nome.trim())
                          }}
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          className="comando comando--perigo"
                          title="Excluir operação"
                          onClick={() => confirmar(`Excluir a operação "${c.nome}"?`) && void s.excluirCenario(c.id)}
                        >
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))}
                  {s.cenarios.length === 0 && (
                    <tr>
                      <td colSpan={6} className="projetos__vazio">
                        Nenhuma operação. Use "Salvar como operação" na barra de comandos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="projetos__acoes">
                <button
                  type="button"
                  className="comando comando--destaque"
                  disabled={paraComparar.length < 2}
                  title="Marque 2 ou mais operações"
                  onClick={() => {
                    useInterfaceStore.getState().definirComparacao(paraComparar)
                    abrirDialogo('comparar')
                  }}
                >
                  Comparar selecionados ({paraComparar.length})
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
