---
tipo: projeto
status: ativo
criado: 2026-10-07
tags:
  - projeto
aliases:
  - Próximos Passos
  - Pendências
---

# ✅ Próximos Passos

## Fluxo guiado (Épico 19)

- [x] Orçamento retirado; fluxo Projeto → Carga → Local → Guindaste → Resultado com "Avançado" → [[Épico 19 — Fluxo guiado]]
- [x] Valores padrão conservadores da Ribas, declarados no resultado e no PDF
- [ ] Verificação do tiro por perna (3,8 t por perna do cabo 5/8")
- [ ] Trocar os padrões pelos dados reais quando a Ribas mandar

## Fluxo de telas (Épico 18)

- [x] Store do fluxo + telas Início, Projeto, Carga, Guindaste, Verificação e Relatório → [[Épico 18 — Fluxo de telas]]
- [x] `sugerirConfiguracoes` no motor (usa `avaliarCenario`), com testes em valores reais
- [x] e2e do fluxo completo até o PDF

## Entregas acadêmicas (Épico 5)

- [ ] Atualizar o roteiro do vídeo pitch (`docs/Roteiro_Video_Pitch.md`), escrito antes dos Épicos 7–18 (o fluxo de telas é um bom roteiro de demonstração) → [[🖥️ Interface]]
- [ ] Gravar o vídeo pitch
- [ ] Atualizar o rascunho do artigo (`docs/Artigo_Secoes_Pendentes.md`): ainda fala de 28 testes e da interface antiga → [[📈 Indicadores]], [[🐛 Bugs e Lições Aprendidas]]
- [ ] Transcrever o artigo para o template (`docs/TEMPLATE - UniSENAI PR - Artigos.docx`)

## Publicação (v1.1)

- [ ] Deploy no Vercel (S1-01, em aberto desde a Sprint 1)
- [ ] CI no GitHub Actions: `npm run test` + `npm run build` + e2e
- [ ] Subir a versão do `package.json` (hoje `0.1.0`) conforme o [[🗺️ Roadmap#Versões]]

## Técnicas pequenas

- [ ] `npm audit fix` para a vulnerabilidade em `source-map-js` (ferramenta de build)
- [ ] Avisos do oxlint em `cena/primitivas.tsx` e `cena/MapaNoChao.tsx`
- [ ] Dica com a faixa típica de massa linear no campo do cabo (sem preencher valor)

## Dados da Ribas (v1.2)

- [ ] Massa linear do cabo instalado → [[❓ Pendências com a Ribas]]
- [ ] Nº de pernas do cabo do TM-130
- [ ] TM-130 tem JIB? (se sim, ligar `possuiJIB` e testar com valores reais)
- [ ] Direção do 0° do TM-130
- [ ] Medidas aproximadas (≈)

## Concluídos recentemente

- [x] Épicos 10–16 (simulador profissional) — 05 e 06/10/2026
- [x] Tabela polar do TM-130 conferida contra o PDF — 06/10/2026
- [x] Respostas do documento técnico aplicadas — 06/10/2026
- [x] Documentação migrada para o Obsidian — 07/10/2026
- [x] `.md` antigos incorporados às notas (`Épicos/`) e apagados — 07/10/2026
- [x] Épico 17 — visual SolidWorks — 07/10/2026
- [x] Épico 18 — fluxo de telas — 08/10/2026

- [x] Massa da lingada obrigatória (avaliação de UX, tarefa 1) — 04/11/2026
- [x] Medidas da carga sem valor presumido (tarefa 2) — 04/11/2026
- [x] Cartão não validado na etapa Guindaste (tarefa 3) — 04/11/2026
- [x] Margem nas configurações da etapa Guindaste (tarefa 4) — 04/11/2026
- [x] Status sem soar como aval técnico (tarefa 5) — 04/11/2026
- [x] Rascunho e aviso ao sair (tarefa 6) — 04/11/2026
- [x] Formato brasileiro nos campos numéricos (tarefa 7) — 04/11/2026
- [x] Erro visível em valor inválido (tarefa 8) — 04/11/2026
- [x] Motivo dos botões desabilitados (tarefa 9) — 04/11/2026
- [x] Foco, título e atalho de teclado (tarefa 10) — 04/11/2026
- [x] Mapa sem depender só de cor (tarefa 11) — 04/11/2026
- [x] Sem termos internos na tela (tarefa 12) — 04/11/2026
- [x] Filtros e tabela na etapa Guindaste (tarefa 13) — 04/11/2026
- [x] Cotas legíveis em qualquer tela (tarefa 14) — 04/11/2026
- [x] Descrição em texto da cena 3D (tarefa 15) — 04/11/2026
- [x] Tamanhos mínimos e movimento reduzido (tarefa 16) — 04/11/2026
- [x] Repetições removidas (tarefa 17) — 04/11/2026
- [x] Indicador de carregamento (tarefa 18) — 04/11/2026
- [x] Layout em telas estreitas (tarefa 19) — 04/11/2026

## Relacionado

- [[🗺️ Roadmap]]
- [[❓ Pendências com a Ribas]]
- [[🗓️ Log de Atualizações]]
- [[🗂️ Simulador Guindastes Ribas]]
