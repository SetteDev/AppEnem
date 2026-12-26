---
name: verificar-projeto
description: Auditoria e limpeza do App ENEM — docs canônicos, duplicatas, contradições, obsolescência, pendências, limites de tamanho e aderência docs × código. Usar quando o dono pedir para verificar, auditar, revisar, enxugar, reorganizar ou limpar o projeto/documentação, achar inconsistências ou conferir se os docs refletem o código.
---

# Verificar projeto

Antes de executar, anuncie: skill `verificar-projeto` e comando
`node .qoder/skills/verificar-projeto/scripts/verificar-docs.mjs`.

## Modos

- **Verificar/auditar:** só relatório com achados e evidências (`arquivo:linha`); não editar sem pedido.
- **Enxugar/reorganizar/corrigir:** aplicar higiene e consistência sem criar decisão nova.
- **Código:** se o pedido incluir código, somar `npm run build` e `npm run lint` em `app/` e comparar tipos/repositório com `docs/modelo-de-dados.md`; revisão profunda usa o comando `code-review` como referência.
- `docs/historico/` só se o dono pedir arqueologia; nos demais casos é inerte, não é fonte de verdade.

## Antes de editar

Ler `AGENTS.md`, `documentacao.md`, `docs/estado-atual.md` e `docs/fases.md`; ler só os docs ativos do escopo. Conferir `git status --short` e preservar alterações/arquivos não relacionados. Sem commit, push ou publicação sem autorização.

## Fluxo

1. Rodar o script mecânico (não altera arquivos):
   ```sh
   node .qoder/skills/verificar-projeto/scripts/verificar-docs.mjs
   ```
   Ele checa limites (estado 12 KB, registro de telas 20 KB), índice de `documentacao.md`, caminhos citados, linhas longas repetidas, UTF-8, `TODO/FIXME/XXX` e referências ao histórico. Tratar avisos como pistas, não como erros automáticos.

2. Auditar semanticamente os docs ativos:
   - **Fonte única:** cada assunto tem um canônico pelo índice; regra copiada vira referência. Duplicata divergente não se resolve sozinha: apontar o conflito e a decisão registrada; se faltar decisão, classificar como **DECISÃO NECESSÁRIA** e perguntar.
   - **Obsolescência:** confrontar decisões atuais com docs, tipos, mock, telas e scripts; termos removidos não podem voltar como ativos (ex.: config de IA no cliente, chat, Keystore, Obsidian, Fase 9, `pt` em sessão/preferência). Confirmar sempre no canônico vigente.
   - **Estado e pendências:** `estado-atual.md`, `fases.md` e `pendencias.md` devem contar a mesma história; pendência de infra/UI/decisão no lugar certo; remover próximo passo vencido e o que já concluiu.
   - **Higiene:** `estado-atual.md` é estado atual, não diário (poucos bullets, sem relatórios/logs/listas); `registro-telas.md` só o necessário à próxima etapa. Ao compactar, mover detalhe para `docs/historico/` sem sobrescrever arquivo nem perder decisão; substituir/condensar entradas antigas, nunca criar bloco datado novo; detalhe já evidente no código/`DESIGN.md` fica fora.
   - **Código × canônico:** divergência clara é apontada com `arquivo:linha`; só alterar código se o pedido incluir correção ou se for mecânico e inequívoco. Qualquer regra nova de produto/dado exige decisão do dono registrada antes.

3. Classificar achados: **ERRO**, **DUPLICATA/CONFLITO**, **OBSOLETO**, **PENDÊNCIA** ou **DECISÃO NECESSÁRIA**. Se autorizada a faxina, corrigir só o inequívoco e listar o restante para o dono.

4. Fechar:
   - rodar o script de novo;
   - se mexeu em código, rodar `npm run build` e `npm run lint`; se mudou UI, seguir a verificação visual no aparelho de `AGENTS.md`;
   - se mudaram decisões, pendências ou próximo passo, atualizar `docs/estado-atual.md` com poucos bullets e data; em auditoria só leitura, não poluir;
   - inspecionar `git diff -- docs/` e relatar decisão restaurada/sobrescrita.

Relatório final: skill e comandos, arquivos alterados, regras checadas, achados por severidade, pendências e divergências prompt × docs. Sem commit/push sem autorização.
