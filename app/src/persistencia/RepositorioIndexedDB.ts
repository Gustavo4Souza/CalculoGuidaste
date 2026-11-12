/**
 * Implementação de `RepositorioProjetos` no IndexedDB do navegador (Épico 15,
 * RF25), via a lib `idb` (~1 kB, só uma camada de Promises sobre a API
 * nativa). Funciona offline, sem servidor e sem login; o contra é que os
 * dados ficam presos àquele navegador — o exportar/importar JSON resolve o
 * backup e a troca entre máquinas.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type {
  ArquivoDeProjeto,
  CenarioSalvo,
  DadosCenario,
  DadosProjeto,
  Projeto,
} from '../types/projeto'
import { FORMATO_ARQUIVO, SCHEMA_VERSION, validarArquivoDeProjeto } from './arquivoDeProjeto'
import type { RepositorioProjetos } from './RepositorioProjetos'

interface EsquemaBanco extends DBSchema {
  projetos: { key: string; value: Projeto }
  cenarios: { key: string; value: CenarioSalvo; indexes: { porProjeto: string } }
  /** `limpeza`: true enquanto o aviso de banco antigo apagado não foi mostrado. */
  meta: { key: string; value: boolean }
}

export const NOME_BANCO = 'guindastes-ribas'
/** Versão do banco IndexedDB (estrutura das "tabelas"), independente do schemaVersion dos dados. */
const VERSAO_BANCO = 2

function agora(): string {
  return new Date().toISOString()
}

function novoId(): string {
  return crypto.randomUUID()
}

/** Busca sem diferenciar maiúsculas nem acentos. */
function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function maisRecentePrimeiro<T extends { atualizadoEm: string }>(a: T, b: T): number {
  return b.atualizadoEm.localeCompare(a.atualizadoEm)
}

export class RepositorioIndexedDB implements RepositorioProjetos {
  private readonly banco: Promise<IDBPDatabase<EsquemaBanco>>
  private readonly guindastesConhecidos: readonly string[]

  constructor(guindastesConhecidos: readonly string[], nomeBanco = NOME_BANCO) {
    this.guindastesConhecidos = guindastesConhecidos
    this.banco = openDB<EsquemaBanco>(nomeBanco, VERSAO_BANCO, {
      upgrade(db, versaoAntiga, _nova, tx) {
        // Épico 19: o nível orçamento saiu e os dados antigos são APAGADOS (decisão do Gustavo, sem migração).
        const bruto = db as unknown as IDBPDatabase
        for (const nome of ['projetos', 'orcamentos', 'cenarios']) {
          if (bruto.objectStoreNames.contains(nome)) bruto.deleteObjectStore(nome)
        }
        db.createObjectStore('projetos', { keyPath: 'id' })
        db.createObjectStore('cenarios', { keyPath: 'id' }).createIndex('porProjeto', 'projetoId')
        db.createObjectStore('meta')
        if (versaoAntiga >= 1) void tx.objectStore('meta').put(true, 'limpeza')
      },
    }).catch((e: unknown) => {
      // Ex.: janela anônima com armazenamento bloqueado, ou cota esgotada.
      throw new Error(
        'Não foi possível abrir o armazenamento do navegador (IndexedDB) — os projetos não podem ser salvos ' +
          `nesta janela. Detalhe: ${e instanceof Error ? e.message : String(e)}`,
      )
    })
    // Sem isto, uma falha ao abrir vira "Uncaught (in promise)" no console mesmo antes de alguém usar o
    // repositório; cada método continua recebendo o erro ao aguardar `this.banco`.
    this.banco.catch(() => undefined)
  }

  // ------------------------------------------------------------- projetos

  async listarProjetos(busca = ''): Promise<Projeto[]> {
    const todos = await (await this.banco).getAll('projetos')
    const termo = normalizar(busca.trim())
    return todos
      .filter((p) => !termo || normalizar(`${p.cliente} ${p.obra} ${p.local} ${p.responsavel}`).includes(termo))
      .sort(maisRecentePrimeiro)
  }

  async obterProjeto(id: string): Promise<Projeto | null> {
    return (await (await this.banco).get('projetos', id)) ?? null
  }

  async criarProjeto(dados: DadosProjeto): Promise<Projeto> {
    const quando = agora()
    const projeto: Projeto = { ...dados, id: novoId(), criadoEm: quando, atualizadoEm: quando }
    await (await this.banco).add('projetos', projeto)
    return structuredClone(projeto)
  }

  async atualizarProjeto(id: string, dados: DadosProjeto): Promise<Projeto> {
    const db = await this.banco
    const atual = await db.get('projetos', id)
    if (!atual) throw new Error('Projeto não encontrado.')
    const projeto: Projeto = { ...atual, ...dados, atualizadoEm: agora() }
    await db.put('projetos', projeto)
    return structuredClone(projeto)
  }

  async excluirProjeto(id: string): Promise<void> {
    const db = await this.banco
    const tx = db.transaction(['projetos', 'cenarios'], 'readwrite')
    const cenarios = await tx.objectStore('cenarios').index('porProjeto').getAllKeys(id)
    for (const cenarioId of cenarios) await tx.objectStore('cenarios').delete(cenarioId)
    await tx.objectStore('projetos').delete(id)
    await tx.done
  }

  // ------------------------------------------------------------- cenários

  async listarCenarios(projetoId: string): Promise<CenarioSalvo[]> {
    const lista = await (await this.banco).getAllFromIndex('cenarios', 'porProjeto', projetoId)
    return lista.sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))
  }

  async obterCenario(id: string): Promise<CenarioSalvo | null> {
    return (await (await this.banco).get('cenarios', id)) ?? null
  }

  async criarCenario(dados: DadosCenario): Promise<CenarioSalvo> {
    const db = await this.banco
    if (!(await db.get('projetos', dados.projetoId))) throw new Error('Projeto não encontrado.')
    const quando = agora()
    const cenario: CenarioSalvo = { ...structuredClone(dados), id: novoId(), criadoEm: quando, atualizadoEm: quando }
    await db.add('cenarios', cenario)
    await this.tocarProjeto(dados.projetoId)
    return structuredClone(cenario)
  }

  async atualizarCenario(id: string, dados: Partial<DadosCenario>): Promise<CenarioSalvo> {
    const db = await this.banco
    const atual = await db.get('cenarios', id)
    if (!atual) throw new Error('Cenário não encontrado.')
    const cenario: CenarioSalvo = { ...atual, ...structuredClone(dados), id, atualizadoEm: agora() }
    await db.put('cenarios', cenario)
    await this.tocarProjeto(cenario.projetoId)
    return structuredClone(cenario)
  }

  async duplicarCenario(id: string, novoNome: string): Promise<CenarioSalvo> {
    const original = await this.obterCenario(id)
    if (!original) throw new Error('Cenário não encontrado.')
    const { id: _id, criadoEm: _c, atualizadoEm: _a, ...dados } = original
    return this.criarCenario({ ...dados, nome: novoNome })
  }

  async excluirCenario(id: string): Promise<void> {
    await (await this.banco).delete('cenarios', id)
  }

  // ------------------------------------------------- exportar / importar

  async exportarProjeto(id: string): Promise<ArquivoDeProjeto> {
    const projeto = await this.obterProjeto(id)
    if (!projeto) throw new Error('Projeto não encontrado.')
    const cenarios = await this.listarCenarios(id)
    return {
      formato: FORMATO_ARQUIVO,
      schemaVersion: SCHEMA_VERSION,
      exportadoEm: agora(),
      projeto,
      cenarios,
    }
  }

  async importarProjeto(bruto: unknown): Promise<Projeto> {
    const arquivo = validarArquivoDeProjeto(bruto, this.guindastesConhecidos)
    const db = await this.banco
    const quando = agora()
    // Sempre como cópia: IDs novos, operações religadas ao projeto novo.
    const projeto: Projeto = { ...arquivo.projeto, id: novoId(), atualizadoEm: quando }
    const tx = db.transaction(['projetos', 'cenarios'], 'readwrite')
    await tx.objectStore('projetos').add(projeto)
    for (const c of arquivo.cenarios) {
      await tx.objectStore('cenarios').add({ ...c, id: novoId(), projetoId: projeto.id })
    }
    await tx.done
    return structuredClone(projeto)
  }

  // ---------------------------------------------------------------- apoio

  /** Atualiza a data do projeto quando algo dentro dele muda (ordem "mais recente primeiro"). */
  private async tocarProjeto(projetoId: string): Promise<void> {
    const db = await this.banco
    const projeto = await db.get('projetos', projetoId)
    if (projeto) await db.put('projetos', { ...projeto, atualizadoEm: agora() })
  }

  async consumirAvisoDeLimpeza(): Promise<boolean> {
    const db = await this.banco
    if (!(await db.get('meta', 'limpeza'))) return false
    await db.delete('meta', 'limpeza')
    return true
  }
}
