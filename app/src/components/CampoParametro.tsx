import { useId } from 'react'
import { useCampoNumericoSincronizado } from './useCampoNumericoSincronizado'

/**
 * Campo de parâmetro padrão (Épico 11, RF16): todo parâmetro aparece com
 * rótulo, unidade e faixa válida visíveis, e com o selo "≈" quando o valor
 * de referência NÃO vem das fichas técnicas (fonte "aproximado"). Épico 17:
 * a unidade fica colada ao valor (caixa de valor do PropertyManager) e um
 * campo obrigatório vazio fica destacado.
 *
 * Usa `type="text" inputMode="decimal"` (não `type="number"`) pelo mesmo
 * motivo dos campos embutidos na cena (Task 9.2): o navegador sanitiza
 * valores intermediários como "8." quando o React os reaplica.
 */
export function CampoParametro({
  rotulo,
  unidade,
  valor,
  aoMudar,
  aoLimpar,
  min,
  max,
  casas = 2,
  aproximado = false,
  padrao = false,
  dica,
  desabilitado = false,
}: {
  rotulo: string
  unidade: string
  valor: number | null
  aoMudar: (valor: number) => void
  /** Presente → o campo pode ficar vazio (valor null = "não informado"). */
  aoLimpar?: () => void
  min?: number
  max?: number
  casas?: number
  aproximado?: boolean
  /** Valor preenchido com o padrão da Ribas (Épico 19) — selo "padrão". */
  padrao?: boolean
  dica?: string
  desabilitado?: boolean
}) {
  const id = useId()
  const idErro = `${id}-erro`
  const campo = useCampoNumericoSincronizado(valor, aoMudar, casas, aoLimpar, min, max)
  const faixa =
    min !== undefined && max !== undefined
      ? `${formatar(min, casas)}–${formatar(max, casas)} ${unidade}`
      : min !== undefined
        ? `≥ ${formatar(min, casas)} ${unidade}`
        : null

  return (
    <div className="campo-parametro">
      <label htmlFor={id} className="campo-parametro__rotulo">
        {rotulo} ({unidade})
        {aproximado && (
          <span className="selo-aproximado" title="Valor de referência aproximado — não consta nas fichas técnicas">
            ≈
          </span>
        )}
        {padrao && (
          <span className="selo-padrao" title="Valor padrão conservador da Ribas — edite para informar o valor real">
            padrão
          </span>
        )}
      </label>
      <div className={`campo-parametro__caixa ${campo.texto === '' && aoLimpar ? 'campo-parametro__caixa--vazia' : ''} ${campo.erro ? 'campo-parametro__caixa--erro' : ''}`}>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={campo.texto}
          placeholder={aoLimpar ? 'não informado' : undefined}
          disabled={desabilitado}
          aria-invalid={campo.erro ? true : undefined}
          aria-describedby={campo.erro ? idErro : undefined}
          onFocus={campo.onFocus}
          onBlur={campo.onBlur}
          onChange={campo.onChange}
        />
        <span className="campo-parametro__unidade" aria-hidden="true">
          {unidade}
        </span>
      </div>
      {campo.erro && (
        <span id={idErro} className="campo-parametro__erro" role="alert">
          {campo.erro} Mantido o valor anterior.
        </span>
      )}
      {(faixa || dica) && (
        <span className="campo-parametro__faixa">
          {faixa && <>faixa {faixa}</>}
          {faixa && dica && ' · '}
          {dica}
        </span>
      )}
    </div>
  )
}

function formatar(v: number, casas: number): string {
  return v.toLocaleString('pt-BR', { maximumFractionDigits: casas })
}
