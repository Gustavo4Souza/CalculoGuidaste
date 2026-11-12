---
tipo: projeto
status: concluido
criado: 2026-11-11
tags:
  - projeto
  - epico
epico: 19
concluido_em: 2026-11-11
---

# Épico 19 — Fluxo guiado ✅ Concluído (11/11/2026)

*Pedido do Gustavo:* o fluxo do [[Épico 18 — Fluxo de telas|Épico 18]] tinha parametrização demais e ficou confuso. Simplificar, **retirar o orçamento** e criar um fluxo guiado: o engenheiro informa o essencial de forma simples e padronizada, e os ajustes finos ficam no "Avançado". Menos é mais.

Design: `docs/superpowers/specs/2026-11-11-fluxo-guiado-design.md` · Plano: `docs/superpowers/plans/2026-11-11-fluxo-guiado.md`.

## Fluxo

```
Início ─▶ ① Projeto ─▶ ② Carga ─▶ ③ Local ─▶ ④ Guindaste ─▶ ⑤ Resultado   (+ "Ajustar no 3D")
```

| Passo | À vista | No Avançado |
|---|---|---|
| Início | Nova operação · Abrir projeto | Importar JSON, consulta rápida por peso, simulação livre |
| ① Projeto | Cliente*, Obra* (ou um projeto existente) | Local, responsável técnico |
| ② Carga | Descrição, **Peso*** | Dimensões, CG, lingada, balancim, cabo (com selo "padrão") |
| ③ Local | **Raio necessário***, altura de içamento | Limite de utilização, vento, solo |
| ④ Guindaste | Cards sugeridos, um clique escolhe | Filtros, tabela, reprovadas |
| ⑤ Resultado | Veredito, **Valores padrão assumidos**, Salvar no projeto, Gerar PDF (sem salvar antes), Ajustar no 3D, Nova operação | — |

## Decisões do Gustavo (11/11/2026)

1. **Sem orçamento:** a hierarquia passa a ser Projeto → Operações. Os **dados antigos são apagados** (banco recriado vazio, com um aviso único no Início); JSON da versão anterior é **recusado**.
2. **Valores padrão conservadores da Ribas** para o que a ficha não traz, sempre declarados no resultado e no PDF. O veredito **continua verde** quando passa com padrões.
3. **Pernas do cabo do TM-130 (LN 130 TM BR):** 7 na lança principal, 1 no JIB (3 roldanas na cabeça + 3 no moitão + ancoragem; 7 × 3,8 t = 26,6 t ≥ 26 t). Reverte o "vazio = sem dado" de 06/10.
4. Sapatas: mantidos os dados do fabricante.

## Valores padrão (`app/src/config/padroesRibas.ts`, `VERSAO_PADROES = 2026-11-11-1`)

| Campo | Valor | Por quê |
|---|---|---|
| Massa linear do cabo | 1,10 kg/m | Topo da faixa de mercado 0,95–1,10 |
| Massa da lingada | 150 kg | Referência pesada |
| Altura da lingada | 3,0 m | Referência longa |
| Altura da carga | 2,0 m | Sem ela o motor não calcula o cabo pendurado (achado na Task 6) |
| Moitão do TM-130 | 350 kg | A ficha não informa |
| Pernas do TM-130 | 7 (JIB: 1) | Informado pelo Gustavo |

Só preenchem campos `null`; valores da ficha nunca são sobrescritos. A origem de cada campo (`origens`) fica na store da simulação, e **toda escrita que muda o valor tira a marca**, inclusive pelo 3D/PropertyManager. A operação salva guarda `origens`, `raioNecessarioM` e `versaoPadroes`.

## Verificação (11/11/2026)

- 233 testes unitários (padrões, origens, `baseDoPedido` sem vazar pernas entre guindastes, banco v1 recriado com aviso único, JSON v2 recusado, etapas com motivos, rascunho antigo descartado, relatório com a lista de padrões).
- e2e reescritos para o fluxo novo: só peso e raio → Resultado verde com a lista de padrões → PDF sem salvar → salvar; "Ajustar no 3D" e voltar; limpar o cabo no Avançado → "não validada" + "Corrigir em…"; "Nova operação"; recarregar a página; JSON antigo recusado.
- Motor de cálculo (`engine/`) **não mudou**.

## Melhorias futuras

- Verificação do tiro por perna (3,8 t por perna do cabo 5/8").
- Trocar os padrões pelos dados reais da Ribas (ver [[❓ Pendências com a Ribas]]).

## Relacionado

- [[🗺️ Roadmap]]
- [[🖥️ Interface]]
- Anterior: [[Épico 18 — Fluxo de telas]]
