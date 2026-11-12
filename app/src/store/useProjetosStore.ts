/**
 * Projetos e operações salvas (Épicos 15 e 19, RF24) — estado do gerenciador
 * e da operação aberta. Fala só com a interface `RepositorioProjetos`
 * (persistencia/repositorio.ts), nunca com o IndexedDB direto. Abrir uma
 * operação carrega os parâmetros e as origens salvas na store da simulação
 * (estado único, Épico 11) — o resultado é recalculado na hora.
 */
import { create } from 'zustand'
import { ErroDeImportacao } from '../persistencia/arquivoDeProjeto'
import { montarDadosCenario } from '../persistencia/montarCenario'
import { repositorio } from '../persistencia/repositorio'
import type { ArquivoDeProjeto, CenarioSalvo, DadosProjeto, Projeto } from '../types/projeto'
import { useSimulacaoStore } from './useSimulacaoStore'

export interface CenarioAberto {
  cenario: CenarioSalvo
  projeto: Projeto
}

/**
 * O raio necessário do pedido vive na store do fluxo, que importa esta; para
 * não criar importação circular, o fluxo registra aqui como lê-lo.
 */
let lerRaioDoPedido: () => number | null = () => null
export function registrarLeitorDoRaio(ler: () => number | null): void {
  lerRaioDoPedido = ler
}

function dadosDaTela(projetoId: string, nome: string) {
  const { cenario, origens } = useSimulacaoStore.getState()
  return montarDadosCenario(projetoId, nome, cenario, { raioNecessarioM: lerRaioDoPedido(), origens })
}

interface ProjetosState {
  busca: string
  projetos: Projeto[]
  projetoId: string | null
  /** Operações do projeto selecionado no gerenciador. */
  cenarios: CenarioSalvo[]
  /** A operação em edição na tela, se ela veio de (ou foi salva em) um projeto. */
  aberto: CenarioAberto | null
  mensagem: { tipo: 'ok' | 'erro'; texto: string } | null

  carregarProjetos: (busca?: string) => Promise<void>
  selecionarProjeto: (id: string | null) => Promise<void>

  /** null = falhou (a mensagem de erro fica em `mensagem`). */
  criarProjeto: (dados: DadosProjeto) => Promise<Projeto | null>
  atualizarProjeto: (id: string, dados: DadosProjeto) => Promise<void>
  excluirProjeto: (id: string) => Promise<void>

  /** "Salvar como": grava a simulação atual como uma operação NOVA no projeto. true = salvo. */
  salvarComoNovo: (projetoId: string, nome: string) => Promise<boolean>
  /** "Salvar": sobrescreve a operação aberta com a simulação atual. */
  salvar: () => Promise<void>
  abrirCenario: (id: string) => Promise<void>
  duplicarCenario: (id: string, nome: string) => Promise<void>
  renomearCenario: (id: string, nome: string) => Promise<void>
  excluirCenario: (id: string) => Promise<void>
  /** "Novo": a simulação deixa de estar vinculada a uma operação salva. */
  desvincular: () => void

  exportarProjeto: (id: string) => Promise<ArquivoDeProjeto>
  importarTexto: (texto: string) => Promise<void>
  limparMensagem: () => void
}

export const useProjetosStore = create<ProjetosState>((set, get) => {
  const erro = (e: unknown) =>
    set({ mensagem: { tipo: 'erro', texto: e instanceof Error ? e.message : 'Erro inesperado ao acessar os dados salvos.' } })

  const recarregarCenarios = async () => {
    const { projetoId } = get()
    set({ cenarios: projetoId ? await repositorio.listarCenarios(projetoId) : [] })
  }

  return {
    busca: '',
    projetos: [],
    projetoId: null,
    cenarios: [],
    aberto: null,
    mensagem: null,

    carregarProjetos: async (busca = get().busca) => {
      try {
        set({ busca, projetos: await repositorio.listarProjetos(busca) })
      } catch (e) {
        erro(e)
      }
    },

    selecionarProjeto: async (id) => {
      set({ projetoId: id, cenarios: [] })
      try {
        await recarregarCenarios()
      } catch (e) {
        erro(e)
      }
    },

    criarProjeto: async (dados) => {
      try {
        const projeto = await repositorio.criarProjeto(dados)
        await get().carregarProjetos()
        await get().selecionarProjeto(projeto.id)
        return projeto
      } catch (e) {
        erro(e)
        return null
      }
    },

    atualizarProjeto: async (id, dados) => {
      try {
        const projeto = await repositorio.atualizarProjeto(id, dados)
        const { aberto } = get()
        if (aberto?.projeto.id === id) set({ aberto: { ...aberto, projeto } })
        await get().carregarProjetos()
      } catch (e) {
        erro(e)
      }
    },

    excluirProjeto: async (id) => {
      try {
        await repositorio.excluirProjeto(id)
        if (get().aberto?.projeto.id === id) set({ aberto: null })
        if (get().projetoId === id) await get().selecionarProjeto(null)
        await get().carregarProjetos()
      } catch (e) {
        erro(e)
      }
    },

    salvarComoNovo: async (projetoId, nome) => {
      try {
        const cenario = await repositorio.criarCenario(dadosDaTela(projetoId, nome))
        const projeto = (await repositorio.obterProjeto(projetoId))!
        set({ aberto: { cenario, projeto }, mensagem: { tipo: 'ok', texto: `Operação "${nome}" salva.` } })
        await get().selecionarProjeto(projetoId)
        await get().carregarProjetos()
        return true
      } catch (e) {
        erro(e)
        return false
      }
    },

    salvar: async () => {
      const { aberto } = get()
      if (!aberto) return
      try {
        const cenario = await repositorio.atualizarCenario(aberto.cenario.id, dadosDaTela(aberto.projeto.id, aberto.cenario.nome))
        set({ aberto: { ...aberto, cenario }, mensagem: { tipo: 'ok', texto: `Operação "${cenario.nome}" salva.` } })
        await recarregarCenarios()
      } catch (e) {
        erro(e)
      }
    },

    abrirCenario: async (id) => {
      try {
        const cenario = await repositorio.obterCenario(id)
        if (!cenario) throw new Error('Operação não encontrada.')
        const projeto = (await repositorio.obterProjeto(cenario.projetoId))!
        useSimulacaoStore.getState().carregarCenario(cenario.parametros, cenario.origens ?? {})
        set({ aberto: { cenario, projeto }, mensagem: null })
      } catch (e) {
        erro(e)
      }
    },

    duplicarCenario: async (id, nome) => {
      try {
        await repositorio.duplicarCenario(id, nome)
        await recarregarCenarios()
      } catch (e) {
        erro(e)
      }
    },

    renomearCenario: async (id, nome) => {
      try {
        const cenario = await repositorio.atualizarCenario(id, { nome })
        const { aberto } = get()
        if (aberto?.cenario.id === id) set({ aberto: { ...aberto, cenario } })
        await recarregarCenarios()
      } catch (e) {
        erro(e)
      }
    },

    excluirCenario: async (id) => {
      try {
        await repositorio.excluirCenario(id)
        if (get().aberto?.cenario.id === id) set({ aberto: null })
        await recarregarCenarios()
      } catch (e) {
        erro(e)
      }
    },

    desvincular: () => set({ aberto: null }),

    exportarProjeto: (id) => repositorio.exportarProjeto(id),

    importarTexto: async (texto) => {
      try {
        let bruto: unknown
        try {
          bruto = JSON.parse(texto)
        } catch {
          throw new ErroDeImportacao('O arquivo não é um JSON válido.')
        }
        const projeto = await repositorio.importarProjeto(bruto)
        await get().carregarProjetos('')
        await get().selecionarProjeto(projeto.id)
        set({ mensagem: { tipo: 'ok', texto: `Projeto "${projeto.cliente} — ${projeto.obra}" importado (como cópia).` } })
      } catch (e) {
        erro(e)
      }
    },

    limparMensagem: () => set({ mensagem: null }),
  }
})
