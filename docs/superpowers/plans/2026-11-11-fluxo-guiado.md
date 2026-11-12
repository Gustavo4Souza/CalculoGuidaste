# Fluxo guiado (sem orçamento) — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** trocar o fluxo de 6 etapas com orçamento por um fluxo guiado de 5 passos (Projeto → Carga → Local → Guindaste → Resultado), com padrões conservadores da Ribas e a simulação 3D como "Ajustar no 3D".

**Arquitetura:** os padrões ficam num módulo de configuração puro, aplicado nos parâmetros iniciais e em `baseDoPedido`. A origem de cada campo com padrão fica num mapa paralelo na store da simulação. A hierarquia de persistência perde o nível orçamento, e o banco é recriado vazio. As telas reaproveitam os componentes atuais.

**Stack:** React 19 + TypeScript + Vite, Zustand, idb, Vitest (+ fake-indexeddb), Playwright.

**Spec:** `docs/superpowers/specs/2026-11-11-fluxo-guiado-design.md`

## Restrições globais

- `app/src/engine/**` **não muda**, e os testes do motor não mudam.
- Nomes de domínio e comentários em português (CLAUDE.md).
- Nenhuma ocorrência de "orçamento"/"Orçamento" na interface ao final (`grep -ri "orçamento" app/src --include=*.tsx` vazio, exceto o texto do aviso de limpeza e a mensagem de recusa do JSON).
- Os padrões **nunca sobrescrevem** valor vindo de `especificacoes/*.json`. Só preenchem o que hoje seria `null`.
- Veredito com padrões: verde normal (não rebaixar status). A lista "Valores padrão assumidos" aparece abaixo do veredito e no PDF.
- A área de simulação continua montada e escondida (`visibility: hidden` + `inert`). Não desmontar, porque o PDF captura a cena.
- Toda dependência nova de runtime entra em `vite.config.ts > optimizeDeps.include` (não está prevista nenhuma).
- Rodar em `app/`: `npm run test`, `npm run typecheck` (ou `npx tsc -b`), `npm run lint`, `npm run test:e2e`.

## Foco da revisão

1. Editar no Avançado um campo com padrão e depois voltar ao valor igual ao padrão: a origem deve continuar `informado` (o engenheiro confirmou). Teste na Task 1.
2. Trocar de guindaste no passo ④ (TM-130 ↔ MD-300L): as pernas padrão do TM-130 (7) não podem vazar para o MD-300L, que usa as pernas da tabela. Teste na Task 1 (`baseDoPedido`).
3. Uma aba com rascunho antigo no `sessionStorage` (que tem `orcamentoAtivo` e não tem `projetoAtivo`/`origens`) recarrega sem quebrar: o rascunho é descartado e o app abre no Início. Teste na Task 3 (`rascunho.test.ts`).
4. Recarregar a página no passo ⑤: o rascunho (`sessionStorage`) restaura `projetoAtivo`, raio e origens. Teste na Task 3 (`rascunho.test.ts`).
5. Abrir o app pela primeira vez com um banco v1 existente: o aviso de limpeza aparece **uma vez** e o app não quebra. Teste na Task 2.

---

### Task 1: Padrões da Ribas e origem dos valores

**Arquivos:**
- Criar: `app/src/config/padroesRibas.ts`, `app/src/config/padroesRibas.test.ts`
- Modificar: `app/src/store/parametrosIniciais.ts`, `app/src/store/useFluxoStore.ts` (`baseDoPedido`), `app/src/store/useSimulacaoStore.ts`, `app/src/data/validarEspecificacao.ts` (nada se não houver campo novo na especificação)

**Interfaces (produz):**
```ts
export type CampoComPadrao =
  | 'cabo.massaLinearKgM' | 'cabo.numeroDePernas' | 'moitao.massaKg'
  | 'acessorios.massaLingadaKg' | 'acessorios.alturaLingadaM'
export type OrigensDosCampos = Partial<Record<CampoComPadrao, 'padrao'>>   // ausente = informado/da ficha
export const VERSAO_PADROES = '2026-11-11-1'
export interface PadraoRibas { valor: number; unidade: string; rotulo: string; justificativa: string }
export function padroesDoGuindaste(guindasteId: string, jibAtivo: boolean): Record<CampoComPadrao, PadraoRibas>
/** Preenche só os campos null; devolve parâmetros novos + quais vieram do padrão. */
export function aplicarPadroes(p: ParametrosDoCenario): { parametros: ParametrosDoCenario; origens: OrigensDosCampos }
export function listarPadroesAssumidos(p: ParametrosDoCenario, origens: OrigensDosCampos): { rotulo: string; texto: string }[]
// ex.: { rotulo: 'Massa linear do cabo', texto: '1,10 kg/m — valor padrão assumido' }
```
Store da simulação: `origens: OrigensDosCampos`; `carregarCenario(p, origens = {})` passa a aceitar as origens. **A limpeza da origem fica dentro da store:** toda ação que escreve um dos 5 caminhos (os campos do fluxo guiado **e** os do PropertyManager/3D, por exemplo pernas, cabo e moitão) remove a chave correspondente de `origens`. As telas não chamam nada à parte.

`baseDoPedido` passa a devolver as origens: `baseDoPedido(ctx, pedido, origensDoPedido: OrigensDosCampos): { parametros; origens }`. Os campos copiados do pedido (cabo kg/m, lingada) **herdam** `origensDoPedido`. Os campos que dependem do guindaste (pernas, moitão) recebem a origem de `aplicarPadroes` sobre os parâmetros iniciais **daquele** guindaste. `sugerirConfiguracoes` recebe os parâmetros (sem mexer no motor), e `escolherConfiguracao(parametros, origens)` grava as origens mescladas.

**Valores (fixos, cada um com `justificativa` no arquivo e um comentário "revisar com a Ribas"):**
- `cabo.massaLinearKgM`: 1,10 kg/m (topo da faixa 0,95–1,10).
- `cabo.numeroDePernas`: TM-130 = 7 na lança principal, 1 com JIB (LN 130 TM BR: 3 roldanas na cabeça + 3 no moitão + ancoragem; 7 × 3,8 t = 26,6 t ≥ 26 t; informado pelo Gustavo em 11/11/2026). MD-300L: sem padrão (vem da tabela).
- `moitao.massaKg`: TM-130 = 350 kg (referência pesada, sem dado na ficha). MD-300L: sem padrão (235/67 da ficha).
- `acessorios.massaLingadaKg`: 150 kg. `acessorios.alturaLingadaM`: 3,0 m.

- [ ] **Passo 1: testes que falham** em `padroesRibas.test.ts`:
  - `aplicarPadroes(parametrosIniciais(CATALOGO['tm-130']))` → `cabo.numeroDePernas === 7`, `cabo.massaLinearKgM === 1.1`, `moitao.massaKg === 350`, `massaLingadaKg === 150`, `alturaLingadaM === 3`, e `origens` com as 5 chaves.
  - MD-300L: `numeroDePernas` e `moitao.massaKg` iguais aos de `parametrosIniciais` (não sobrescreve), e `origens` **sem** essas chaves.
  - Valor já informado (`massaLinearKgM = 0.98`) não é trocado, e a chave não entra em `origens`.
  - `padroesDoGuindaste('tm-130', true)['cabo.numeroDePernas'].valor === 1` (o JIB do TM-130 continua desligado no app; o valor fica pronto para quando a Ribas confirmar).
  - `avaliarCenario(aplicarPadroes(parametrosIniciais(tm130) com peso 5000 kg e altura 1 m).parametros).status === 'ok'`, e o mesmo para o MD-300L (conferido com sonda em 11/11/2026: os dois dão `ok`).
  - store: `definirMassaLinearCabo(…)` (e as ações de pernas/moitão/lingada usadas pelo PropertyManager) removem a chave de `origens`.
  - `listarPadroesAssumidos` devolve `'1,10 kg/m — valor padrão assumido'` (formato pt-BR).
  - Editar pela ação da store para o mesmo valor do padrão continua `informado` (Foco 1).
  - `baseDoPedido(ctxMD300L, pedidoVindoDoTM130)` não carrega 7 pernas (Foco 2).
- [ ] **Passo 2:** `npx vitest run src/config/padroesRibas.test.ts` → FAIL (módulo não existe).
- [ ] **Passo 3:** implementar `padroesRibas.ts`. Em `parametrosIniciais` **não** aplicar (continua puro, igual à ficha). Aplicar em `baseDoPedido` (por guindaste, depois de copiar o pedido; as pernas vêm de `parametrosIniciais(ctx)`, nunca do pedido) e no início do fluxo guiado (Task 3). `selecionarGuindaste` na simulação livre **não** aplica padrões (a simulação livre mantém o comportamento "sem dado").
- [ ] **Passo 4:** `npm run test` → todos passam (os testes existentes do motor sem alteração).
- [ ] **Passo 5:** commit `feat: padroes conservadores da Ribas com origem dos valores`.

### Task 2: Persistência sem orçamento

**Arquivos:**
- Modificar: `app/src/types/projeto.ts`, `persistencia/RepositorioProjetos.ts`, `persistencia/RepositorioIndexedDB.ts` (+ `.test.ts`), `persistencia/arquivoDeProjeto.ts` (+ `.test.ts`), `persistencia/montarCenario.ts`

**Interfaces (produz):**
- `CenarioSalvo`: `orcamentoId` → `projetoId: string`; novos `raioNecessarioM: number | null`, `origens: OrigensDosCampos`, `versaoPadroes: string`. Remover `Orcamento`, `DadosOrcamento`. `ArquivoDeProjeto` sem `orcamentos`.
- `RepositorioProjetos`: remove os 5 métodos de orçamento; `listarCenarios(projetoId: string)`; `excluirProjeto` exclui os cenários em cascata; novo `consumirAvisoDeLimpeza(): Promise<boolean>` (true só na primeira chamada depois da recriação do banco).
- `montarDadosCenario(projetoId: string, nome: string, parametros: ParametrosDoCenario, extras: { raioNecessarioM: number | null; origens: OrigensDosCampos }): DadosCenario`.
- `SCHEMA_VERSION = 3` (hoje já é 2). `validarArquivoDeProjeto` recusa `schemaVersion < 3` com a mensagem exata: `Arquivo de uma versão anterior (com orçamentos) não é mais aceito.` e remove `migrarArquivo` das versões antigas.
- `VERSAO_BANCO = 2`. `upgrade(db, versaoAntiga)`: se `versaoAntiga >= 1`, apaga as stores `projetos`, `orcamentos` e `cenarios` e grava a flag `limpezaPendente` (store `meta`, chave `limpeza`). Cria `projetos` e `cenarios` (índice `porProjeto`).

- [ ] **Passo 1: testes que falham** (`fake-indexeddb`): CRUD de cenário por projeto; excluir projeto apaga os cenários; **abrir sobre um banco v1 com dados** (criado com `openDB(nome, 1, …)` no próprio teste) → `listarProjetos()` vazio e `consumirAvisoDeLimpeza()` true, depois false (Foco 5); banco novo → aviso false; ida e volta do JSON v3 preserva `origens`, `raioNecessarioM` e `versaoPadroes`; JSON `schemaVersion: 2` recusado com a mensagem exata.
- [ ] **Passo 2:** `npx vitest run src/persistencia` → FAIL.
- [ ] **Passo 3:** implementar. Ajustar os testes antigos de orçamento (remover os casos de orçamento, mantendo os de busca, cópias, cascata e arquivo inválido).
- [ ] **Passo 4:** correções **mínimas** de compilação em todos os consumidores do orçamento (`useProjetosStore`, `useFluxoStore`, `components/projetos/*`, `BarraDeTitulo`, `relatorio/*`, telas): trocar `orcamentoId` por `projetoId` e remover a coluna/seletor de orçamento. O redesenho fica nas Tasks 4–5. `npm run test` e `npx tsc -b` → limpos.
- [ ] **Passo 5:** commit `feat: persistencia Projeto -> Operacoes e banco recriado vazio`.

### Task 3: Etapas e stores do fluxo guiado

**Arquivos:** `store/etapas.ts` (+ test), `store/useFluxoStore.ts`, `store/useProjetosStore.ts`, `store/rascunho.ts` (+ test), `components/fluxo/useSincronizarUrl.ts`, `components/fluxo/useSituacaoDasEtapas.ts`

**Interfaces (produz):**
- `type Etapa = 'inicio' | 'projeto' | 'carga' | 'local' | 'guindaste' | 'resultado' | 'simulacao'`
- `ETAPAS_NUMERADAS`: projeto 1 "Projeto", carga 2 "Carga", local 3 "Local", guindaste 4 "Guindaste", resultado 5 "Resultado". `simulacao` não é numerada.
- `EstadoDoFluxo = { livre; temProjetoAtivo; raioNecessarioM; configuracaoEscolhida }` (sai `cenarioSalvo`).
- Regras: carga/local → projeto ativo ou livre (motivo `'Defina o projeto na etapa 1.'`); guindaste → peso > 0 **e** raio > 0 (motivo `'Informe o peso da carga (etapa 2) e o raio necessário (etapa 3).'`); resultado e simulacao → configuração escolhida ou livre (motivo `'Escolha uma configuração de guindaste na etapa 4.'`).
- `camposFaltandoNoProjeto({ cliente, obra })` (sai o nome do orçamento). `dadosFaltandoNoPedido` sai (os padrões cobrem).
- `useFluxoStore`: `projetoAtivo: Projeto | null`, `definirProjetoAtivo(p: Projeto)`, `escolherConfiguracao(p)` vai para **`resultado`** (não mais `simulacao`), `ajustarNo3D()` → `simulacao`, `voltarAoResultado()` → `resultado`, `novaOperacaoNoProjeto()` (substitui `novoCenarioNoOrcamento`). Ao definir o projeto de uma operação nova, aplicar `aplicarPadroes` no cenário da simulação e gravar as origens.
- `useProjetosStore.aberto: { projeto: Projeto; cenario: CenarioSalvo } | null`. Abrir uma operação carrega parâmetros + origens + raio e vai para `resultado`.
- Rascunho guarda `projetoAtivo`, `raioNecessarioM` e `origens` (Foco 4).

- [ ] **Passo 1: testes que falham** em `etapas.test.ts` (as 3 regras com os motivos exatos); `rascunho.test.ts` (ida e volta com `projetoAtivo` + `origens`; rascunho antigo com `orcamentoAtivo` é descartado, Foco 3); e `useFluxoStore` (depois de definir o projeto e escolher o card do TM-130 vindo de `baseDoPedido`, `useSimulacaoStore.getState().origens` tem as 5 chaves).
- [ ] **Passo 2:** `npx vitest run src/store` → FAIL.
- [ ] **Passo 3:** implementar. Na URL: `#/local`, `#/resultado`; `#/simulacao` continua abrindo a simulação livre (e2e). Hashes antigos `#/verificacao` e `#/relatorio` → `#/resultado`.
- [ ] **Passo 4:** `npx vitest run src/store` → PASS.
- [ ] **Passo 5:** commit `feat: etapas do fluxo guiado`.

### Task 4: Telas do fluxo guiado

**Arquivos:**
- Criar: `components/fluxo/SecaoAvancado.tsx` (`<details>` com o título "Avançado", recolhido por padrão, e a classe CSS existente de seção), `components/fluxo/TelaLocal.tsx`, `components/fluxo/TelaResultado.tsx`
- Modificar: `TelaInicio.tsx`, `TelaProjeto.tsx`, `TelaCarga.tsx`, `TelaGuindaste.tsx`, `BarraDeEtapas.tsx`, `App.tsx`, `App.css` (só o necessário)
- Apagar: `TelaVerificacao.tsx`, `TelaRelatorio.tsx` (o conteúdo vai para `TelaResultado`)

Conteúdo (ver a tabela "Passos do fluxo" da spec):
- **Início:** botões "Nova operação" e "Abrir projeto" + recentes. Em `SecaoAvancado`: Importar JSON, Simulação livre, Consulta rápida por peso. Na montagem, se `consumirAvisoDeLimpeza()` → aviso "Os projetos salvos na versão anterior foram apagados para evitar divergências com o novo fluxo."
- **① Projeto:** Cliente*, Obra*; Avançado: Local, Responsável técnico. Ou escolher um projeto existente e reabrir uma operação dele.
- **② Carga:** Descrição, Peso*; Avançado: C×L×A, CG dx/dy/dz, lingada (massa/altura), balancim, massa linear do cabo. Campo com origem `padrao` mostra o selo **"padrão"** (a limpeza da origem é feita pela store).
- **③ Local (novo):** Raio necessário*, Altura de içamento necessária; Avançado: Limite de utilização, Vento máx., Pressão admissível do solo.
- **④ Guindaste:** como hoje; clicar num card chama `escolherConfiguracao` → Resultado.
- **⑤ Resultado:** `Veredito` + `PainelResultado` (o mesmo da Verificação) + bloco **"Valores padrão assumidos"** (`listarPadroesAssumidos`; some quando vazio) + botões **Salvar no projeto**, **Gerar PDF** (sem precisar salvar), **Ajustar no 3D**, **Nova operação**. "Corrigir em ‹nó›" continua levando à simulação com o nó aberto.
- **Simulação:** quando aberta pelo fluxo (não livre), o `CommandManager` mostra o botão "Voltar ao resultado".

- [ ] **Passo 1:** implementar as telas e o `App.tsx` (`TELAS` com `local` e `resultado`).
- [ ] **Passo 2:** `npx tsc -b` e `npm run lint` → sem erros novos.
- [ ] **Passo 3:** `npm run dev` + verificação visual do fluxo completo nos dois guindastes, só com peso 5.000 kg e raio 7 m: o Resultado lista os padrões e o TM-130 não fica "sem dado".
- [ ] **Passo 4:** commit `feat: telas do fluxo guiado com secoes Avancado`.

### Task 5: Projetos, relatório e shell sem orçamento

**Arquivos:** `components/projetos/DialogoProjetos.tsx` (2 colunas: projetos | operações), `DialogoSalvarCenario.tsx` (escolhe/cria só o projeto; rótulo "Operação"), `CenarioAberto.tsx` (projeto › operação), `DialogoExportarPdf.tsx` ("operação" ou "projeto inteiro"), `components/shell/BarraDeTitulo.tsx`, `relatorio/modeloRelatorio.ts` (+ test), `relatorio/gerarPdf.ts`, `relatorio/emitirRelatorio.ts`

**Interfaces:** `modeloRelatorio` ganha `padroesAssumidos: { rotulo: string; texto: string }[]` (de `listarPadroesAssumidos`), desenhado em `gerarPdf` numa tabela "Valores padrão assumidos" logo abaixo do status. O cabeçalho sai de "Orçamento" e passa a "Projeto"/"Operação". O relatório de "orçamento inteiro" vira de "projeto inteiro".

- [ ] **Passo 1: testes que falham** em `modeloRelatorio.test.ts`: com origens de padrão → `padroesAssumidos` contém `'Massa linear do cabo'`; sem origens → vazio; o cabeçalho não contém "Orçamento"; a tarja de "sem dado" continua.
- [ ] **Passo 2:** `npx vitest run src/relatorio` → FAIL.
- [ ] **Passo 3:** implementar.
- [ ] **Passo 4:** `npm run test`, `npx tsc -b`, `npm run lint`, `npm run build` → limpos; o grep de "orçamento" das restrições globais vazio.
- [ ] **Passo 5:** commit `feat: projetos, relatorio e menus sem orcamento`.

### Task 6: E2E e documentação

**Arquivos:** `app/e2e/simulador.spec.ts`; notas `Épicos/Épico 19 — Fluxo guiado.md` (nova), `🗺️ Roadmap.md`, `🖥️ Interface.md`, `🗳️ Decisões e Configuração.md`, `🗓️ Log de Atualizações.md`, `❓ Pendências com a Ribas.md` (pernas do TM-130 respondidas com a fonte; cabo/lingada/moitão "padrão conservador em uso"), `✅ Próximos Passos.md` (+ "verificação de 3,8 t por perna" como melhoria futura), `CLAUDE.md` (resumo do Épico 19 e a regra dos padrões).

- [ ] **Passo 1:** reescrever os 3 e2e do fluxo (Épico 18):
  - Início → Nova operação → Cliente/Obra → peso 5.000 → raio 7 → card TM-130 → Resultado mostra o veredito verde e a lista com "1,10 kg/m — valor padrão assumido" → Gerar PDF sem salvar → Salvar no projeto → Voltar do navegador percorre as etapas.
  - "Ajustar no 3D" → simulação → "Voltar ao resultado"; "Corrigir em…" a partir do Resultado.
  - Importar um JSON `schemaVersion: 2` → mensagem `Arquivo de uma versão anterior (com orçamentos) não é mais aceito.`
  - Os testes que abrem `/#/simulacao` continuam como estão. Nos seletores CSS do Resultado, usar `.area-tela`.
- [ ] **Passo 2:** `npm run test:e2e` **2 vezes seguidas** → tudo passa.
- [ ] **Passo 3:** atualizar as notas (padrão do cofre: frontmatter, `## Relacionado`).
- [ ] **Passo 4:** commit `test+docs: e2e e notas do fluxo guiado (Epico 19)`.
