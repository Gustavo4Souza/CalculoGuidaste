/**
 * Etapas do fluxo guiado (Épico 19, sobre o fluxo do Épico 18) e a regra de
 * quando cada uma fica liberada. Módulo puro (sem React nem store): recebe o
 * estado e devolve, para cada etapa, se está liberada e — se não — o MOTIVO,
 * que a barra de etapas mostra para o engenheiro nunca ficar sem saber o que
 * falta. A simulação 3D não é um passo numerado: é o "Ajustar no 3D".
 */
import type { ParametrosDoCenario } from '../types/cenario'

export type Etapa = 'inicio' | 'projeto' | 'carga' | 'local' | 'guindaste' | 'resultado' | 'simulacao'

export const ETAPAS_NUMERADAS: { id: Exclude<Etapa, 'inicio' | 'simulacao'>; numero: number; rotulo: string }[] = [
  { id: 'projeto', numero: 1, rotulo: 'Projeto' },
  { id: 'carga', numero: 2, rotulo: 'Carga' },
  { id: 'local', numero: 3, rotulo: 'Local' },
  { id: 'guindaste', numero: 4, rotulo: 'Guindaste' },
  { id: 'resultado', numero: 5, rotulo: 'Resultado' },
]

export const ORDEM_ETAPAS: Etapa[] = ['inicio', ...ETAPAS_NUMERADAS.map((e) => e.id), 'simulacao']

export interface EstadoDoFluxo {
  /** Simulação livre: sem projeto definido de antemão (o projeto é criado ao salvar). */
  livre: boolean
  temProjetoAtivo: boolean
  raioNecessarioM: number | null
  configuracaoEscolhida: boolean
}

export interface SituacaoDaEtapa {
  liberada: boolean
  motivo?: string
}

export function situacaoDasEtapas(f: EstadoDoFluxo, cenario: ParametrosDoCenario): Record<Etapa, SituacaoDaEtapa> {
  const pedido: SituacaoDaEtapa =
    f.temProjetoAtivo || f.livre ? { liberada: true } : { liberada: false, motivo: 'Defina o projeto na etapa 1.' }
  const pedidoCompleto = cenario.carga.pesoKg > 0 && f.raioNecessarioM !== null && f.raioNecessarioM > 0
  const guindaste: SituacaoDaEtapa = !pedido.liberada
    ? pedido
    : pedidoCompleto
      ? { liberada: true }
      : { liberada: false, motivo: 'Informe o peso da carga (etapa 2) e o raio necessário (etapa 3).' }
  const resultado: SituacaoDaEtapa =
    f.configuracaoEscolhida || f.livre
      ? { liberada: true }
      : { liberada: false, motivo: 'Escolha uma configuração de guindaste na etapa 4.' }

  return {
    inicio: { liberada: true },
    projeto: { liberada: true },
    carga: pedido,
    local: pedido,
    guindaste,
    resultado,
    simulacao: resultado,
  }
}

/** Obrigatórios vazios do projeto novo, pelos nomes que aparecem na tela. */
export function camposFaltandoNoProjeto(d: { cliente: string; obra: string }): string[] {
  const campos: [string, string][] = [['Cliente', d.cliente], ['Obra', d.obra]]
  return campos.filter(([, valor]) => valor.trim() === '').map(([nome]) => nome)
}

export function tituloDaEtapa(etapa: Etapa): string {
  if (etapa === 'simulacao') return 'Ajustar no 3D — Guindastes Ribas'
  const numerada = ETAPAS_NUMERADAS.find((e) => e.id === etapa)
  return `${numerada ? `${numerada.numero}. ${numerada.rotulo}` : 'Início'} — Guindastes Ribas`
}
