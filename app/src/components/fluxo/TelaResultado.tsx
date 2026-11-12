import { Box, Columns2, FileDown, Plus, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { listarPadroesAssumidos } from '../../config/padroesRibas'
import { CATALOGO } from '../../data/catalogo'
import { rotuloRegiao } from '../../engine/capacidadeDetalhada'
import { emitirRelatorioDoCenarioAtual, emitirRelatorioDoProjeto } from '../../relatorio/emitirRelatorio'
import { useFluxoStore } from '../../store/useFluxoStore'
import { useInterfaceStore } from '../../store/useInterfaceStore'
import { useProjetosStore } from '../../store/useProjetosStore'
import { useSimulacaoStore } from '../../store/useSimulacaoStore'
import { PainelResultado } from '../PainelResultado'
import { useAlteracoesNaoSalvas } from '../projetos/CenarioAberto'
import { ROTULO_STATUS_CURTO } from '../projetos/rotulos'

/**
 * ⑤ Resultado (Épico 19 — junta a Verificação e o Relatório do Épico 18):
 * o veredito, os valores padrão assumidos, salvar no projeto, gerar o PDF
 * (sem precisar salvar antes), "Ajustar no 3D" e começar outra operação.
 */
export function TelaResultado() {
  const cenario = useSimulacaoStore((s) => s.cenario)
  const avaliacao = useSimulacaoStore((s) => s.avaliacao)
  const origens = useSimulacaoStore((s) => s.origens)
  const aberto = useProjetosStore((s) => s.aberto)
  const cenarios = useProjetosStore((s) => s.cenarios)
  const mensagem = useProjetosStore((s) => s.mensagem)
  const selecionarProjeto = useProjetosStore((s) => s.selecionarProjeto)
  const salvarComoNovo = useProjetosStore((s) => s.salvarComoNovo)
  const salvar = useProjetosStore((s) => s.salvar)
  const projetoAtivo = useFluxoStore((s) => s.projetoAtivo)
  const ajustarNo3D = useFluxoStore((s) => s.ajustarNo3D)
  const novaOperacaoNoProjeto = useFluxoStore((s) => s.novaOperacaoNoProjeto)
  const abrirDialogo = useInterfaceStore((s) => s.abrirDialogo)
  const definirComparacao = useInterfaceStore((s) => s.definirComparacao)
  const alterado = useAlteracoesNaoSalvas()

  const area = avaliacao.giro.regioes.map(rotuloRegiao).join(' / ')
  const [nome, setNome] = useState(
    `${CATALOGO[cenario.guindasteId].guindaste.nome} ${cenario.lanca.comprimentoM.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} m${area ? ` ${area}` : ''}`,
  )
  const [salvando, setSalvando] = useState(false)
  const [gerando, setGerando] = useState(false)
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null)
  const [marcados, setMarcados] = useState<string[]>([])
  const projeto = aberto?.projeto ?? projetoAtivo
  const padroes = listarPadroesAssumidos(cenario, origens)

  useEffect(() => {
    if (projeto) void selecionarProjeto(projeto.id)
  }, [projeto?.id, aberto?.cenario.id, aberto?.cenario.atualizadoEm, selecionarProjeto]) // eslint-disable-line react-hooks/exhaustive-deps

  async function gerarPdf(tipo: 'operacao' | 'projeto') {
    setGerando(true)
    setAviso(null)
    try {
      if (tipo === 'projeto' && projeto) await emitirRelatorioDoProjeto(projeto.id)
      else await emitirRelatorioDoCenarioAtual()
      setAviso({ ok: true, texto: 'PDF gerado. Confira, assine e entregue ao cliente.' })
    } catch (falha) {
      setAviso({ ok: false, texto: falha instanceof Error ? falha.message : 'Não foi possível gerar o relatório.' })
    } finally {
      setGerando(false)
    }
  }

  return (
    <div className="tela tela--duas-colunas">
      <header className="tela__cabecalho">
        <span className="tela__numero">5</span>
        <div>
          <h2>Resultado</h2>
          <p>Confira o veredito, salve a operação no projeto e gere o relatório.</p>
        </div>
      </header>

      <div className="tela__corpo">
        <div className="tela__formulario tela__resultado">
          {padroes.length > 0 && (
            <section className="tela__cartao" aria-label="Valores padrão assumidos">
              <h3 className="tela__secao">Valores padrão assumidos</h3>
              <ul className="resultado__padroes">
                {padroes.map((p) => (
                  <li key={p.rotulo}>
                    <strong>{p.rotulo}:</strong> {p.texto}
                  </li>
                ))}
              </ul>
              <p className="tela__nota">Valores conservadores da Ribas. Para informar o valor real, use o Avançado ou o "Ajustar no 3D".</p>
            </section>
          )}
          <PainelResultado />
        </div>

        <aside className="tela__resumo" aria-label="Salvar e emitir">
          <section className="tela__cartao">
            <h3 className="tela__secao">
              <Save size={15} aria-hidden="true" /> Salvar operação
            </h3>
            {avaliacao.status === 'sem_dado' && (
              <p className="tela__pendencia">
                Esta operação está <strong>não validada</strong>: ela pode ser salva, mas sai no relatório com a tarja
                &quot;OPERAÇÃO NÃO VALIDADA&quot;.
              </p>
            )}
            {mensagem?.tipo === 'erro' && (
              <div className="projetos__mensagem projetos__mensagem--erro" role="alert">
                {mensagem.texto}
              </div>
            )}
            {aberto ? (
              <>
                <p className="tela__nota" data-testid="cenario-salvo">
                  Salva como <strong>{aberto.cenario.nome}</strong> em {aberto.projeto.cliente} › {aberto.projeto.obra}
                  {alterado ? ' — há alterações não salvas.' : '.'}
                </p>
                <div className="tela__acoes tela__acoes--esquerda">
                  <button type="button" className="comando comando--destaque" disabled={!alterado} onClick={() => void salvar()}>
                    Salvar alterações
                  </button>
                  <button type="button" className="comando" onClick={() => abrirDialogo('salvar')}>
                    Salvar como nova operação…
                  </button>
                </div>
              </>
            ) : projetoAtivo ? (
              <form
                className="tela__salvar"
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!nome.trim() || salvando) return
                  setSalvando(true)
                  await salvarComoNovo(projetoAtivo.id, nome.trim())
                  setSalvando(false)
                }}
              >
                <label className="campo-simples">
                  Nome da operação
                  <input type="text" value={nome} required onChange={(e) => setNome(e.target.value)} />
                </label>
                <button type="submit" className="comando comando--destaque" disabled={salvando || !nome.trim()}>
                  Salvar no projeto
                </button>
              </form>
            ) : (
              <>
                <p className="tela__nota">Simulação livre: escolha ou crie o projeto ao salvar.</p>
                <button type="button" className="comando comando--destaque" onClick={() => abrirDialogo('salvar')}>
                  Salvar como operação…
                </button>
              </>
            )}
          </section>

          <section className="tela__cartao" aria-label="Relatório">
            <h3 className="tela__secao">
              <FileDown size={15} aria-hidden="true" /> Relatório
            </h3>
            <div className="tela__acoes tela__acoes--esquerda">
              <button type="button" className="comando comando--destaque" disabled={gerando} onClick={() => void gerarPdf('operacao')}>
                {gerando ? 'Gerando…' : 'Gerar PDF'}
              </button>
              {projeto && cenarios.length > 0 && (
                <button type="button" className="comando" disabled={gerando} onClick={() => void gerarPdf('projeto')}>
                  PDF do projeto inteiro
                </button>
              )}
            </div>
            {aviso && (
              <div className={`projetos__mensagem projetos__mensagem--${aviso.ok ? 'ok' : 'erro'}`} role="status">
                {aviso.texto}
              </div>
            )}
          </section>

          <div className="tela__acoes tela__acoes--esquerda">
            <button type="button" className="comando" onClick={ajustarNo3D}>
              <Box size={14} aria-hidden="true" /> Ajustar no 3D
            </button>
            {projetoAtivo && (
              <button type="button" className="comando" onClick={novaOperacaoNoProjeto}>
                <Plus size={14} aria-hidden="true" /> Nova operação
              </button>
            )}
          </div>

          {projeto && cenarios.length > 0 && (
            <section className="tela__cartao" aria-label="Operações do projeto">
              <h3 className="tela__secao">Operações do projeto</h3>
              <ul className="tela__lista">
                {cenarios.map((c) => (
                  <li key={c.id} className={c.id === aberto?.cenario.id ? 'tela__lista-atual' : ''}>
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        aria-label={`Comparar ${c.nome}`}
                        checked={marcados.includes(c.id)}
                        onChange={(e) => setMarcados(e.target.checked ? [...marcados, c.id] : marcados.filter((id) => id !== c.id))}
                      />
                      <strong>{c.nome}</strong>
                    </label>
                    <span className={`selo-status selo-status--${c.resultado.status}`}>{ROTULO_STATUS_CURTO[c.resultado.status]}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="comando"
                disabled={marcados.length < 2}
                title={marcados.length < 2 ? 'Marque 2 ou mais operações' : undefined}
                onClick={() => {
                  definirComparacao(marcados)
                  abrirDialogo('comparar')
                }}
              >
                <Columns2 size={14} aria-hidden="true" /> Comparar marcadas ({marcados.length})
              </button>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
