import { TriangleAlert } from 'lucide-react'
import { CATALOGO } from '../data/catalogo'
import {
  AVISO_RISCO,
  limiteAcimaDaTabela,
  limiteEfetivo,
  limiteMaximoDaTabela,
  tabelaParaTombamento,
  tombamentoParaTabela,
} from '../engine/limiteDeSeguranca'
import { useSimulacaoStore } from '../store/useSimulacaoStore'
import { CampoParametro } from './CampoParametro'

/**
 * Limite de segurança do engenheiro, ajustável por cliente. Com a base da
 * tabela conhecida (MD-300L, 85%), é editado em % do TOMBAMENTO (1–100%);
 * sem ela (TM-130), em % da tabela, até 100%. Acima da tabela mostra o aviso
 * de risco — a operação continua reprovada (ver engine/limiteDeSeguranca.ts).
 */
export function CampoLimiteSeguranca() {
  const cenario = useSimulacaoStore((s) => s.cenario)
  const atualizar = useSimulacaoStore((s) => s.atualizarCenario)
  const esp = CATALOGO[cenario.guindasteId].especificacao
  const base = esp.baseDaTabela.percentualTombamento
  const limite = limiteEfetivo(cenario.limiteUtilizacaoPercentual, esp)
  const acima = limiteAcimaDaTabela(limite)
  const definir = (tabela: number) =>
    atualizar((c) => void (c.limiteUtilizacaoPercentual = limiteEfetivo(tabela, esp)))

  return (
    <>
      {base === null ? (
        <CampoParametro
          rotulo="Limite de utilização"
          unidade="%"
          casas={0}
          valor={limite}
          aoMudar={definir}
          min={1}
          max={limiteMaximoDaTabela(esp)}
          dica="% da tabela · a ficha não informa a base de tombamento · acima disto reprova"
        />
      ) : (
        <CampoParametro
          rotulo="Limite de tombamento"
          unidade="%"
          casas={0}
          valor={Math.round((tabelaParaTombamento(limite, esp) ?? 0) * 100) / 100}
          aoMudar={(v) => definir(tombamentoParaTabela(v, esp))}
          min={1}
          max={100}
          dica={`tabela do fabricante = ${base}% · acima do limite reprova · acima de ${base}% é operação com risco`}
        />
      )}
      {acima && (
        <p className="aviso-risco" role="alert">
          <TriangleAlert size={16} aria-hidden="true" /> {AVISO_RISCO}
        </p>
      )}
    </>
  )
}
