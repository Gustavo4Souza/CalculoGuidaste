/**
 * Valores padrão da Ribas (Épico 19 — fluxo guiado).
 *
 * Preenchem SÓ os campos que a ficha do fabricante não informa (os que
 * seriam `null` → "sem dado"). Nunca sobrescrevem valor vindo de
 * `data/especificacoes/*.json`. Todos ficam do lado CONSERVADOR (mais massa
 * no somatório) e aparecem no resultado e no PDF como "valor padrão
 * assumido". Quando a Ribas mandar o dado real, troque o valor aqui e suba
 * `VERSAO_PADROES`.
 */
import { formatarNumero } from '../engine/texto'
import type { ParametrosDoCenario } from '../types/cenario'

export const VERSAO_PADROES = '2026-11-11-1'

export type CampoComPadrao =
  | 'cabo.massaLinearKgM'
  | 'cabo.numeroDePernas'
  | 'moitao.massaKg'
  | 'acessorios.massaLingadaKg'
  | 'acessorios.alturaLingadaM'
  | 'carga.alturaM'

/** Ausente = informado pelo engenheiro ou vindo da ficha. */
export type OrigensDosCampos = Partial<Record<CampoComPadrao, 'padrao'>>

export const CAMPOS_COM_PADRAO: readonly CampoComPadrao[] = [
  'cabo.massaLinearKgM',
  'cabo.numeroDePernas',
  'moitao.massaKg',
  'acessorios.massaLingadaKg',
  'acessorios.alturaLingadaM',
  'carga.alturaM',
]

export interface PadraoRibas {
  valor: number
  unidade: string
  casas: number
  rotulo: string
  justificativa: string
}

// Revisar com a Ribas: todos os valores abaixo.
const CABO: PadraoRibas = {
  valor: 1.1,
  unidade: 'kg/m',
  casas: 2,
  rotulo: 'Massa linear do cabo',
  justificativa: 'Topo da faixa de mercado do cabo 5/8" (0,95–1,10 kg/m); o certificado do cabo instalado ainda não veio.',
}
const LINGADA: PadraoRibas = {
  valor: 150,
  unidade: 'kg',
  casas: 0,
  rotulo: 'Massa da lingada',
  justificativa: 'Referência pesada para cintas/correntes e manilhas de um içamento típico.',
}
const ALTURA_LINGADA: PadraoRibas = {
  valor: 3,
  unidade: 'm',
  casas: 2,
  rotulo: 'Altura da lingada',
  justificativa: 'Referência longa (gancho até o topo da carga), que consome mais altura de içamento.',
}
const ALTURA_CARGA: PadraoRibas = {
  valor: 2,
  unidade: 'm',
  casas: 2,
  rotulo: 'Altura da carga',
  justificativa:
    'Sem a altura o motor não calcula o cabo pendurado. 2,0 m é conservador para a verificação de altura de içamento; no somatório a diferença do cabo é de poucos kg.',
}
const MOITAO_TM130: PadraoRibas = {
  valor: 350,
  unidade: 'kg',
  casas: 0,
  rotulo: 'Massa do moitão',
  justificativa: 'A ficha do TM-130 não informa o moitão; referência pesada para moitão de 3 roldanas.',
}
const PERNAS_TM130: PadraoRibas = {
  valor: 7,
  unidade: 'pernas',
  casas: 0,
  rotulo: 'Pernas do cabo',
  justificativa:
    'LN 130 TM BR: 3 roldanas na cabeça + 3 no moitão + ancoragem = até 7 pernas; 7 × 3,8 t = 26,6 t ≥ 26 t nominais (informado pelo Gustavo em 11/11/2026).',
}
const PERNAS_TM130_JIB: PadraoRibas = {
  ...PERNAS_TM130,
  valor: 1,
  justificativa: 'JIB do LN 130 TM BR com 1 roldana na ponta → 1 perna (informado pelo Gustavo em 11/11/2026).',
}

/** Padrão de cada campo para o guindaste (mesmo que a ficha já tenha o valor — quem decide é `aplicarPadroes`). */
export function padroesDoGuindaste(guindasteId: string, jibAtivo: boolean): Record<CampoComPadrao, PadraoRibas> {
  const ehTM130 = guindasteId === 'TM-130'
  return {
    'cabo.massaLinearKgM': CABO,
    'cabo.numeroDePernas': ehTM130 ? (jibAtivo ? PERNAS_TM130_JIB : PERNAS_TM130) : PERNAS_TM130,
    'moitao.massaKg': MOITAO_TM130,
    'acessorios.massaLingadaKg': LINGADA,
    'acessorios.alturaLingadaM': ALTURA_LINGADA,
    'carga.alturaM': ALTURA_CARGA,
  }
}

export function lerCampo(p: ParametrosDoCenario, campo: CampoComPadrao): number | null {
  switch (campo) {
    case 'cabo.massaLinearKgM':
      // A sobrescrita manual da massa do cabo também conta como "informado".
      return p.cabo.massaSobrescritaKg !== null ? p.cabo.massaSobrescritaKg : p.cabo.massaLinearKgM
    case 'cabo.numeroDePernas':
      return p.cabo.numeroDePernas
    case 'moitao.massaKg':
      return p.moitao.massaKg
    case 'acessorios.massaLingadaKg':
      return p.acessorios.massaLingadaKg
    case 'acessorios.alturaLingadaM':
      return p.acessorios.alturaLingadaM
    case 'carga.alturaM':
      return p.carga.alturaM
  }
}

function escreverCampo(p: ParametrosDoCenario, campo: CampoComPadrao, valor: number): void {
  if (campo === 'cabo.massaLinearKgM') p.cabo.massaLinearKgM = valor
  else if (campo === 'cabo.numeroDePernas') p.cabo.numeroDePernas = valor
  else if (campo === 'moitao.massaKg') p.moitao.massaKg = valor
  else if (campo === 'acessorios.massaLingadaKg') p.acessorios.massaLingadaKg = valor
  else if (campo === 'acessorios.alturaLingadaM') p.acessorios.alturaLingadaM = valor
  else p.carga.alturaM = valor
}

/** Preenche só os campos `null`; devolve parâmetros novos e quais vieram do padrão. */
export function aplicarPadroes(entrada: ParametrosDoCenario): {
  parametros: ParametrosDoCenario
  origens: OrigensDosCampos
} {
  const parametros = structuredClone(entrada)
  const origens: OrigensDosCampos = {}
  const padroes = padroesDoGuindaste(parametros.guindasteId, parametros.jib.ativo)
  for (const campo of CAMPOS_COM_PADRAO) {
    if (lerCampo(parametros, campo) !== null) continue
    escreverCampo(parametros, campo, padroes[campo].valor)
    origens[campo] = 'padrao'
  }
  return { parametros, origens }
}

/** Para o resultado e o PDF: "Massa linear do cabo: 1,10 kg/m — valor padrão assumido". */
export function listarPadroesAssumidos(
  p: ParametrosDoCenario,
  origens: OrigensDosCampos,
): { rotulo: string; texto: string }[] {
  const padroes = padroesDoGuindaste(p.guindasteId, p.jib.ativo)
  return CAMPOS_COM_PADRAO.filter((c) => origens[c] === 'padrao').map((c) => {
    const valor = lerCampo(p, c) ?? padroes[c].valor
    return {
      rotulo: padroes[c].rotulo,
      texto: `${formatarNumero(valor, padroes[c].casas)} ${padroes[c].unidade} — valor padrão assumido`,
    }
  })
}

/** Campos cujo valor mudou entre dois cenários (para a store limpar a origem). */
export function camposAlterados(antes: ParametrosDoCenario, depois: ParametrosDoCenario): CampoComPadrao[] {
  return CAMPOS_COM_PADRAO.filter((c) => lerCampo(antes, c) !== lerCampo(depois, c))
}
