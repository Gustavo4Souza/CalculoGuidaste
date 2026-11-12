import { useState } from 'react'
import { emitirRelatorioDoCenarioAtual, emitirRelatorioDoProjeto } from '../../relatorio/emitirRelatorio'
import { useInterfaceStore } from '../../store/useInterfaceStore'
import { useProjetosStore } from '../../store/useProjetosStore'
import { Dialogo } from '../Dialogo'

/** "Exportar PDF" (Épico 16, RF26): relatório da operação atual ou do projeto inteiro. */
export function DialogoExportarPdf() {
  return (
    <Dialogo nome="pdf" titulo="Exportar relatório PDF" largura={520}>
      <FormularioPdf />
    </Dialogo>
  )
}

function FormularioPdf() {
  const aberto = useProjetosStore((s) => s.aberto)
  const projetoSelecionadoId = useProjetosStore((s) => s.projetoId)
  const projetos = useProjetosStore((s) => s.projetos)
  const abrirDialogo = useInterfaceStore((s) => s.abrirDialogo)
  const projetoId = aberto?.projeto.id ?? projetoSelecionadoId
  const projeto = aberto?.projeto ?? projetos.find((p) => p.id === projetoId)
  const nomeProjeto = projeto ? `${projeto.cliente} — ${projeto.obra}` : undefined
  const [tipo, setTipo] = useState<'cenario' | 'projeto'>('cenario')
  const [gerando, setGerando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  return (
    <form
      className="salvar-cenario"
      onSubmit={async (e) => {
        e.preventDefault()
        setGerando(true)
        setErro(null)
        try {
          if (tipo === 'projeto' && projetoId) await emitirRelatorioDoProjeto(projetoId)
          else await emitirRelatorioDoCenarioAtual()
          abrirDialogo(null)
        } catch (falha) {
          setErro(falha instanceof Error ? falha.message : 'Não foi possível gerar o relatório.')
        } finally {
          setGerando(false)
        }
      }}
    >
      <label className="checkbox">
        <input type="radio" name="tipo-relatorio" checked={tipo === 'cenario'} onChange={() => setTipo('cenario')} />
        Operação atual{aberto ? ` — "${aberto.cenario.nome}"` : ' (não salvo)'}
      </label>
      <label className="checkbox">
        <input
          type="radio"
          name="tipo-relatorio"
          checked={tipo === 'projeto'}
          disabled={!projetoId}
          onChange={() => setTipo('projeto')}
        />
        Projeto completo{nomeProjeto ? ` — "${nomeProjeto}" (comparativo + um capítulo por operação)` : ' (abra ou selecione um projeto)'}
      </label>
      <p className="rf-note">
        O relatório traz os dados do projeto, todos os parâmetros, o somatório detalhado, a capacidade da tabela (exata ou
        interpolada, com os pontos usados), as verificações, as vistas lateral e superior com a área de operação, as
        versões das tabelas e do critério de giro e o campo de assinatura do engenheiro responsável. As operações são
        recalculadas com as tabelas atuais.
      </p>
      {erro && (
        <div className="projetos__mensagem projetos__mensagem--erro" role="alert">
          {erro}
        </div>
      )}
      <div className="projetos__acoes">
        <button type="submit" className="comando comando--destaque" disabled={gerando}>
          {gerando ? 'Gerando…' : 'Gerar PDF'}
        </button>
        <button type="button" className="comando" onClick={() => abrirDialogo(null)}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
