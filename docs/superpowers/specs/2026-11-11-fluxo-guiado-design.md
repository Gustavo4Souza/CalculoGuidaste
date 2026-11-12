# Fluxo guiado simplificado (sem orçamento) — Design

Data: 11/11/2026 · Pedido do Gustavo

## Intenção e porquê

O fluxo atual (Épico 18: Início → Projeto → Carga → Guindaste → Simulação → Verificação → Relatório) exige preencher formulários demais antes de chegar na operação: um orçamento obrigatório, cerca de 17 campos na etapa Carga e uma simulação 3D cheia de parâmetros. O usuário focal é um **engenheiro**: ele sabe o que cada campo significa, mas precisa de um caminho **simples, guiado e padronizado** para obter uma visão confiável do cenário onde o guindaste vai operar. Detalhes finos continuam disponíveis em seções **"Avançado"**.

Princípio: **menos é mais**, sem abrir mão da precisão. O motor de cálculo e a regra de ouro (sempre a tabela real do fabricante) não mudam.

## Objetivos

1. Fluxo de 5 passos, sempre na mesma ordem: **① Projeto → ② Carga → ③ Local → ④ Guindaste → ⑤ Resultado**.
2. Só **peso** e **raio necessário** são obrigatórios. Todo o resto é opcional ou tem um valor padrão.
3. Retirar o **orçamento** de todo o sistema: a hierarquia passa a ser **Projeto → Operações** (cenários).
4. Valores que não constam nas fichas usam **padrões conservadores da Ribas**, declarados no resultado e no PDF.

## Fora do escopo

- Mudar o motor (`engine/*`), as tabelas ou os critérios de giro.
- Redesenho visual: usar o design atual (componentes, CSS, `BarraDeEtapas`, `CampoParametro`, cards da etapa Guindaste).
- Valores comerciais/preço (o "orçamento" de hoje já não tinha nenhum).

## Antiobjetivos (seria uma falha mesmo funcionando)

- Um padrão que deixe o cálculo **mais otimista** do que o dado real provável.
- Um padrão usado **sem aparecer** no resultado e no relatório.
- O engenheiro perder o acesso a algum parâmetro que existe hoje (tudo continua alcançável pelo Avançado ou pelo "Ajustar no 3D").
- Perder dados já salvos no IndexedDB ou em JSON exportado.

## Passos do fluxo

| Passo | Campos principais | Avançado (recolhido por padrão) |
|---|---|---|
| Início | Nova operação · Abrir projeto (recentes) | Importar JSON · Simulação livre · Consulta rápida por peso |
| ① Projeto | Projeto novo: Cliente*, Obra* · ou escolher um existente (e reabrir uma operação dele) | Local, Responsável técnico |
| ② Carga | Descrição, **Peso*** | Comprimento/largura/altura, CG dx/dy/dz, lingada (massa/altura), balancim, massa linear do cabo |
| ③ Local | **Raio necessário***, Altura de içamento necessária (opcional) | Limite de utilização, vento máx., pressão admissível do solo |
| ④ Guindaste | Cards sugeridos (`sugerirConfiguracoes`, como hoje); um clique escolhe e avança | Filtros/visão em tabela, reprovadas, "não alcança" |
| ⑤ Resultado | Veredito (verde/amarelo/vermelho), lista **"Valores padrão assumidos"**, **Salvar no projeto**, **Gerar PDF** | **Ajustar no 3D** → abre a simulação completa atual (lança, ângulo, giro, JIB, sapatas, pernas, moitão) |

(*) obrigatório. Os campos do Avançado de ② e ③ aparecem preenchidos com o padrão e com a marca "padrão".

- A **Simulação** deixa de ser uma etapa numerada: vira uma área acessada pelo "Ajustar no 3D" e pela simulação livre, com um botão para voltar ao Resultado. Ela continua montada/escondida como hoje (as capturas do PDF dependem disso).
- **Verificação + Relatório = Resultado.** O PDF pode ser gerado sem salvar antes. A tarja "OPERAÇÃO NÃO VALIDADA" do cenário "sem dado" continua.
- Liberação: ②, ③ e ④ dependem do projeto definido (ou do modo livre); ④ depende de peso e raio; ⑤ depende de uma configuração escolhida. Os motivos de bloqueio continuam sendo mostrados (`etapas.ts`).

## Valores padrão da Ribas

- Arquivo único e versionado: `app/src/config/padroesRibas.ts`, com cada valor, a unidade, a justificativa e a fonte, e uma `versaoPadroes`.
- Os padrões entram nos **parâmetros iniciais** só onde hoje o valor seria `null` por falta de dado na ficha. Um valor vindo da especificação nunca é sobrescrito.
- Todos ficam no **lado conservador**, isto é, no que mais pesa ou menos capacidade dá:
  - Massa linear do cabo: **1,10 kg/m** (topo da faixa de mercado 0,95–1,10, ver `❓ Pendências com a Ribas.md`).
  - Massa da lingada e altura da lingada: valor de referência pesado (o valor fica para o construtor; ver "Decisões minhas").
  - Moitão do TM-130 (ficha sem dado): massa de referência pesada.
  - Nº de pernas do cabo do TM-130 (LN 130 TM BR): **7 na lança principal** e **1 no JIB** (informado pelo Gustavo em 11/11/2026: 3 roldanas na cabeça + 3 no moitão + ancoragem = até 7 pernas; cabo de 5/8" com 100 m e 3,8 t por perna, 7 × 3,8 = 26,6 t ≥ 26 t nominais; JIB com 1 roldana). Reverte a decisão de 06/10 de "vazio = sem dado". Registrar a fonte no arquivo de padrões e em `❓ Pendências com a Ribas.md`. A verificação de tiro por perna (3,8 t) **não** entra agora, porque o motor não muda; fica anotada como melhoria futura.
- Os padrões de cada guindaste também entram em `sugerirConfiguracoes` (via `baseDoPedido`), para que os cards e o Resultado deem o mesmo veredito (decisão minha).
- Cada parâmetro precisa guardar a **origem** (`informado` | `padrao`), num mapa paralelo `origens` salvo junto com o cenário, **sem** mexer em `ParametrosDoCenario` nem no motor (decisão minha). O resultado e o PDF listam os assumidos, por exemplo "Massa linear do cabo: 1,10 kg/m — valor padrão assumido". Quando o engenheiro edita o campo, ele passa a `informado`.
- **Veredito:** se a operação passa com padrões, o veredito é **verde** ("dentro da capacidade da tabela") e a lista de padrões aparece logo abaixo. A cor não muda por causa dos padrões (decisão do Gustavo).
- O cenário salvo guarda `versaoPadroes`, assim como já guarda `versaoTabelas`.

## Retirada do orçamento

- `types/projeto.ts`: `CenarioSalvo.orcamentoId` → `projetoId`; remover `Orcamento`/`DadosOrcamento`.
- **Operações antigas são apagadas** (decisão do Gustavo, para não haver divergência). `RepositorioIndexedDB` sobe a versão do banco, recria as stores `projetos` e `cenarios` vazias e remove `orcamentos`. Não há migração de dados. Na primeira abertura depois da mudança, um aviso único informa que os projetos salvos anteriormente foram apagados.
- Arquivo de projeto: `schemaVersion` 3 sem orçamentos (o código já está na 2). Arquivos v1/v2 são **recusados** na importação, com a mensagem "Arquivo de uma versão anterior (com orçamentos) não é mais aceito."
- O cenário salvo passa a guardar também o **raio necessário** e a **altura de içamento** do pedido, para que reabrir uma operação volte ao Resultado com o mesmo pedido (decisão minha).
- Interface: remover o orçamento de `TelaProjeto`, `DialogoProjetos` (que passa de 3 para 2 colunas), `DialogoSalvarCenario`, `CenarioAberto`, `BarraDeEtapas`, relatório/PDF ("Orçamento" sai do cabeçalho; o PDF de "orçamento inteiro" vira "projeto inteiro") e `useFluxoStore` (`orcamentoAtivo` → `projetoAtivo`).
- Atualizar textos: "orçamento" não deve aparecer mais em nenhum lugar da interface.

## Testes

- Unitários: `etapas.ts` com o novo fluxo, padrões aplicados só onde falta dado, origem `padrao`/`informado`, banco recriado vazio, JSON v1 recusado.
- E2E: refazer o fluxo completo Início → PDF com só peso e raio preenchidos (veredito + lista de padrões); "Ajustar no 3D" e voltar; importar um JSON v1 é recusado com a mensagem. Os testes que abrem `#/simulacao` continuam valendo.
- Os testes do motor não devem mudar.

## Decisões minhas (para o Gustavo conferir)

- Os nomes dos passos ("Local", "Resultado") e a ordem Carga → Local.
- A Simulação 3D sai da sequência e vira "Ajustar no 3D".
- O PDF é liberado sem salvar.
- Origem dos valores num mapa paralelo `origens`; raio e altura salvos com a operação; padrões aplicados também nas sugestões.
- Os valores exatos da lingada e do moitão de referência ficam com o construtor: conservadores, justificados no arquivo e marcados para revisão da Ribas.
- Documentação: atualizar `🖥️ Interface.md`, `🗳️ Decisões e Configuração.md` e um novo `Épicos/Épico 19 — Fluxo guiado.md`, seguindo o padrão do projeto.
