/**
 * Fluxo de trabalho (Épico 18): Início → ① Projeto → ② Carga → ③ Guindaste
 * → ④ Simulação → ⑤ Verificação → ⑥ Relatório. Etapas navegáveis: dá para
 * voltar e pular para qualquer etapa liberada (regra em `etapas.ts`).
 *
 * Não guarda dados do cenário: a carga e a configuração vivem na store da
 * simulação (estado único, Épico 11) e os projetos na de projetos (Épico 15).
 * Aqui ficam só o que é do fluxo — a etapa, o orçamento em que se está
 * trabalhando e o raio necessário do pedido (que não faz parte do cenário).
 */
import { create } from 'zustand'
import { aplicarPadroes, type OrigensDosCampos } from '../config/padroesRibas'
import { CATALOGO } from '../data/catalogo'
import type { ContextoDoGuindaste } from '../engine/avaliarCenario'
import type { ParametrosDoCenario } from '../types/cenario'
import type { Projeto } from '../types/projeto'
import { situacaoDasEtapas, type Etapa } from './etapas'
import { parametrosIniciais } from './parametrosIniciais'
import { lerRascunho, salvarRascunho } from './rascunho'
import { useInterfaceStore } from './useInterfaceStore'
import { registrarLeitorDoRaio, useProjetosStore } from './useProjetosStore'
import { useSimulacaoStore } from './useSimulacaoStore'

interface FluxoState {
  etapa: Etapa
  livre: boolean
  projetoAtivo: Projeto | null
  raioNecessarioM: number | null
  configuracaoEscolhida: boolean

  /** Vai para a etapa, se estiver liberada (devolve se foi). */
  irPara: (etapa: Etapa) => boolean
  /** Volta ao Início, sem projeto, sem configuração (o cenário recomeça). */
  reiniciar: () => void
  iniciarSimulacaoLivre: () => void
  definirProjetoAtivo: (projeto: Projeto) => void
  /** Passo ①: começa uma operação nova no projeto — o pedido recomeça já com os padrões da Ribas. */
  iniciarOperacao: (projeto: Projeto) => void
  definirRaioNecessario: (raioM: number | null) => void
  /** Passo ④: carrega a configuração sugerida (com as origens dos padrões) e vai ao Resultado. */
  escolherConfiguracao: (parametros: ParametrosDoCenario, origens: OrigensDosCampos) => void
  /** Resultado → simulação completa, e de volta. */
  ajustarNo3D: () => void
  voltarAoResultado: () => void
  /** Passo ⑤: começa outra operação no mesmo projeto, mantendo a carga. */
  novaOperacaoNoProjeto: () => void
}

/** Estado atual de liberação das etapas (lê as três stores). */
export function situacaoAtual() {
  const f = useFluxoStore.getState()
  return situacaoDasEtapas(
    {
      livre: f.livre,
      temProjetoAtivo: f.projetoAtivo !== null,
      raioNecessarioM: f.raioNecessarioM,
      configuracaoEscolhida: f.configuracaoEscolhida,
    },
    useSimulacaoStore.getState().cenario,
  )
}

/**
 * Cenário-base de um guindaste para o pedido: os valores iniciais do
 * guindaste (da ficha) com a carga, os acessórios, os limites, o ambiente e
 * a massa linear do cabo que o engenheiro informou na etapa ②.
 */
export function baseDoPedido(
  ctx: ContextoDoGuindaste,
  pedido: ParametrosDoCenario,
  origensDoPedido: OrigensDosCampos = {},
): { parametros: ParametrosDoCenario; origens: OrigensDosCampos } {
  const p = parametrosIniciais(ctx)
  p.carga = structuredClone(pedido.carga)
  p.acessorios = structuredClone(pedido.acessorios)
  p.alturaIcamentoNecessariaM = pedido.alturaIcamentoNecessariaM
  p.limiteUtilizacaoPercentual = pedido.limiteUtilizacaoPercentual
  p.ambiente = structuredClone(pedido.ambiente)
  p.cabo.massaLinearKgM = pedido.cabo.massaLinearKgM
  // Campos copiados do pedido herdam a origem do pedido; pernas e moitão dependem
  // do guindaste e recebem o padrão sobre a ficha DESTE guindaste.
  const herdadas: OrigensDosCampos = {}
  for (const c of ['cabo.massaLinearKgM', 'acessorios.massaLingadaKg', 'acessorios.alturaLingadaM', 'carga.alturaM'] as const) {
    if (origensDoPedido[c]) herdadas[c] = 'padrao'
  }
  const { parametros, origens } = aplicarPadroes(p)
  return { parametros, origens: { ...herdadas, ...origens } }
}

export const useFluxoStore = create<FluxoState>((set, get) => ({
  etapa: 'inicio',
  livre: false,
  projetoAtivo: null,
  raioNecessarioM: null,
  configuracaoEscolhida: false,

  irPara: (etapa) => {
    if (!situacaoAtual()[etapa].liberada) return false
    if (etapa !== 'simulacao') useInterfaceStore.getState().confirmarEdicao()
    set({ etapa })
    return true
  },
  reiniciar: () => {
    useInterfaceStore.getState().confirmarEdicao()
    useProjetosStore.getState().desvincular()
    useSimulacaoStore.getState().selecionarGuindaste(useSimulacaoStore.getState().cenario.guindasteId)
    set({ etapa: 'inicio', livre: false, projetoAtivo: null, raioNecessarioM: null, configuracaoEscolhida: false })
  },
  iniciarSimulacaoLivre: () => set({ livre: true, etapa: 'simulacao' }),
  definirProjetoAtivo: (projetoAtivo) => set({ projetoAtivo }),
  iniciarOperacao: (projeto) => {
    useInterfaceStore.getState().confirmarEdicao()
    useProjetosStore.getState().desvincular()
    const sim = useSimulacaoStore.getState()
    sim.selecionarGuindaste(sim.cenario.guindasteId)
    const { parametros, origens } = aplicarPadroes(useSimulacaoStore.getState().cenario)
    useSimulacaoStore.getState().carregarCenario(parametros, origens)
    set({ projetoAtivo: projeto, livre: false, raioNecessarioM: null, configuracaoEscolhida: false, etapa: 'carga' })
  },
  definirRaioNecessario: (raioNecessarioM) => set({ raioNecessarioM }),
  escolherConfiguracao: (parametros, origens) => {
    useProjetosStore.getState().desvincular()
    useSimulacaoStore.getState().carregarCenario(parametros, origens)
    set({ configuracaoEscolhida: true })
    get().irPara('resultado')
  },
  ajustarNo3D: () => void get().irPara('simulacao'),
  voltarAoResultado: () => void get().irPara('resultado'),
  novaOperacaoNoProjeto: () => {
    useProjetosStore.getState().desvincular()
    set({ configuracaoEscolhida: false })
    get().irPara(get().raioNecessarioM !== null ? 'guindaste' : 'carga')
  },
}))

// Abrir um cenário salvo (gerenciador, Início) ou salvar um novo define o orçamento em que se
// está trabalhando; abrir a partir das etapas iniciais leva direto à simulação.
useProjetosStore.subscribe((s, anterior) => {
  if (!s.aberto || s.aberto.cenario.id === anterior.aberto?.cenario.id) return
  const fluxo = useFluxoStore.getState()
  const vindoDoInicio = ['inicio', 'projeto', 'carga', 'local', 'guindaste'].includes(fluxo.etapa)
  useFluxoStore.setState({
    projetoAtivo: s.aberto.projeto,
    livre: false,
    configuracaoEscolhida: true,
    ...(vindoDoInicio ? { etapa: 'resultado' as Etapa, raioNecessarioM: s.aberto.cenario.raioNecessarioM } : {}),
  })
})

registrarLeitorDoRaio(() => useFluxoStore.getState().raioNecessarioM)

/** Guindastes da frota com tabela da lança principal, para a sugestão de configurações. */
export function frotaParaSugestao(): ContextoDoGuindaste[] {
  return Object.values(CATALOGO).filter(
    (c) => c.tabelas.principalVarianteA !== undefined || c.tabelas.principalZonaRaio !== undefined,
  )
}

// Recarregar a página não perde o trabalho: restaura o rascunho desta aba e o mantém atualizado.
if (typeof sessionStorage !== 'undefined') {
  const rascunho = lerRascunho(sessionStorage)
  if (rascunho) {
    const { cenario, origens, ...fluxo } = rascunho
    useSimulacaoStore.getState().carregarCenario(cenario, origens)
    useFluxoStore.setState(fluxo)
  }
  const guardar = () => {
    const { etapa, livre, projetoAtivo, raioNecessarioM, configuracaoEscolhida } = useFluxoStore.getState()
    salvarRascunho(
      { etapa, livre, projetoAtivo, raioNecessarioM, configuracaoEscolhida, cenario: useSimulacaoStore.getState().cenario, origens: useSimulacaoStore.getState().origens },
      sessionStorage,
    )
  }
  useFluxoStore.subscribe(guardar)
  useSimulacaoStore.subscribe(guardar)
}
