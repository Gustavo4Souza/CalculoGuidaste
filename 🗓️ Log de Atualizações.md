---
tipo: projeto
status: ativo
criado: 2026-10-07
tags:
  - projeto
aliases:
  - Log de Atualizações
  - Changelog
---

# 🗓️ Log de Atualizações

Uma linha por marco, da mais recente para a mais antiga.

| Data | O que aconteceu |
|---|---|
| 2026-11-11 | **Épico 19** — fluxo guiado: orçamento retirado (Projeto → Operações, banco antigo apagado), 5 passos com "Avançado", valores padrão conservadores da Ribas declarados no resultado e no PDF, pernas do TM-130 = 7. 233 unitários |
| 2026-10-08 | **Épico 18** — fluxo de telas: Início → Projeto → Carga → Guindaste (sugestões pelo motor) → Simulação → Verificação → Relatório, com tarja "não validada" no PDF. 173 unitários + 26 e2e |
| 2026-10-07 | **Épico 17** — visual SolidWorks: barra de título com menu Arquivo e acesso rápido, CommandManager, FeatureManager/PropertyManager com ✔/✖, barra de vista, veredito em frase. 161 unitários + 23 e2e |
| 2026-10-07 | Plano do fluxo de telas (Épico 18) aprovado: etapas navegáveis, começa pela carga, orçamento técnico |
| 2026-10-07 | `ARQUITETURA.md`, `REQUISITOS_TECNICOS.md`, `BACKLOG.md` e `ROADMAP.md` incorporados: uma nota por épico em `Épicos/`; arquivos antigos apagados |
| 2026-10-07 | Documentação migrada do Notion para o **Obsidian** (este cofre, na raiz do repositório) |
| 2026-10-07 | Resposta genérica sobre as pendências avaliada: nenhuma fecha (ver [[❓ Pendências com a Ribas]]) |
| 2026-10-06 | Respostas do documento técnico aplicadas: ±55° confirmado, 85° da ficha, nº de pernas do TM-130 vazio, aviso do 0° do TM-130, JIB 20 m/25° mantido. 152 unitários + 22 e2e |
| 2026-10-06 | Tabela polar da lança principal do TM-130 (Task 10.1) e busca reversa com ela (Task 10.7). 3 células da planilha corrigidas pelo PDF |
| 2026-10-06 | **Épico 16** — relatório PDF por cenário e por orçamento. 139 unitários + 22 e2e |
| 2026-10-06 | Correção dos erros 504 / WebSocket do Vite (`optimizeDeps.include`) |
| 2026-10-05 | Correção da **tela branca**: limites de erro e validação dos dados antes do app. 128 + 20 |
| 2026-10-05 | **Épico 15** — projetos, orçamentos e cenários no IndexedDB, exportar/importar JSON. 125 + 19 |
| 2026-10-05 | **Épico 14** — mapa da área de operação no chão. 117 + 16 |
| 2026-10-05 | **Épico 13** — modelo 3D fiel às fichas, origem no centro de giro, arrasto de tudo. 108 + 15 |
| 2026-10-05 | **Épico 12** — interface estilo SolidWorks, tema claro. 102 + 12 |
| 2026-10-05 | **Épico 11** — cenário como único estado; `frameloop="demand"`. 102 + 11 |
| 2026-10-05 | **Épico 10** (motor v3) iniciado; descoberta de que a tabela zona × ângulo do TM-130 é a do JIB. Plano dos Épicos 10–16 (RF16–RF26) |
| 2026-09-14 | **Épicos 8 e 9** — UI industrial, arrasto do comprimento, guindaste 3D realista, campos na cena. 54 + 9 |
| 2026-09-13 | **Épico 7** — cena 3D com react-three-fiber e tela cheia |
| 2026-09-13 | **Épicos 1–4** — dados reais digitalizados (extração mecânica das planilhas), motor v2, interface de produção, busca reversa, indicador de status |
| 2026-09-13 | Ribas enviou a planilha de cálculo e as fichas do MD-300L e do TM-130 |
| 2026-08-20 | POC apresentado e aprovado pela turma; decisão por **web app** |

- **04/11/2026** — Avaliação de UX/acessibilidade: tarefa 1 aplicada. Massa da lingada passa a ser obrigatória (`null` → `sem_dado`; schema 2). 180 unitários + 26 e2e.
- **04/11/2026** — Tarefa 2: medidas da carga e da lingada sem valor presumido. 183 unitários + 26 e2e.
- **04/11/2026** — Tarefa 3: somatório e utilização marcados como parciais e botão "Completar dados" quando falta dado.
- **04/11/2026** — Tarefa 4: margem nos cartões e ordenação por maior margem.
- **04/11/2026** — Tarefa 5: novos nomes de status na interface e no PDF.
- **04/11/2026** — Tarefa 6: rascunho da sessão, etapa mantida ao recarregar e aviso ao sair.
- **04/11/2026** — Tarefa 7: campos numéricos mostram vírgula decimal e aceitam vírgula, ponto e milhar com vírgula.
- **04/11/2026** — Tarefa 8: validação visível nos campos numéricos.
- **04/11/2026** — Tarefa 9: pendências visíveis nas etapas Projeto, Carga e Verificação; botão principal desabilitado agora parece desabilitado.
- **04/11/2026** — Tarefa 10: foco no título da etapa, título da aba por etapa e link para pular a navegação.
- **04/11/2026** — Tarefa 11: trama em X nas posições NOK e resumo em texto do mapa na legenda.
- **04/11/2026** — Tarefa 12: códigos de requisito, nomes de componentes e caminhos de arquivo saíram da interface.
- **04/11/2026** — Tarefa 13: filtro por guindaste, opção de só ver as configurações com todos os dados e visão em tabela.
- **04/11/2026** — Tarefa 14: rótulos da cena 3D com tamanho fixo, sem encolher com a distância da câmera.
- **04/11/2026** — Tarefa 15: leitor de tela recebe a descrição do guindaste, da lança e do resultado.
- **04/11/2026** — Tarefa 16: seletor kg/t com 24 px, texto mínimo de 12 px e inércia da câmera desligada com movimento reduzido.
- **04/11/2026** — Tarefa 17: aba Guindaste vira Equipamento, Avançar some na última etapa e o contexto não se repete com cenário salvo.
- **04/11/2026** — Tarefa 18: aviso de carregamento enquanto o aplicativo abre.
- **04/11/2026** — Tarefa 19: layout empilhado em telas estreitas. 213 unitários + 35 e2e.

## Relacionado

- [[🗺️ Roadmap]]
- [[🗳️ Decisões e Configuração]]
- [[✅ Próximos Passos]]
- [[🗂️ Simulador Guindastes Ribas]]
