# Pendências futuras

Itens em aberto que não bloqueiam o avanço das fases.

- Reaplicações e outras aplicações do ENEM: procurar fontes oficiais e incluir em uma versão futura, somente com identificação clara de ano e tipo de aplicação.
- Apostila de redação (~70 propostas) e texto completo das propostas: incluir em uma versão futura.
- "Cartões": entidade herdada do planejamento original, sem definição. Saiu da lista congelada de dados pessoais e não está na primeira versão utilizável. Só volta ao modelo quando a feature for descrita.
- Plugin de armazenamento seguro para as chaves (Keystore), a escolher antes da fase 9.
- Confirmar origem e licença da skill `ui-ux-polish-mobile` antes de redistribuir o conteúdo fora do repositório do projeto.
- Confirmar o nome exato de `react-best-practices` no ambiente do dono do projeto.
- Confirmar a licença das skills do cap-go antes de distribuir o APK.
- ~~Confirmar o evento `backButton` do `@capacitor/app` na versão do projeto.~~ Confirmado em 2026-12-10 na 2.3a.1: o log temporário `[nav][backButton]` apareceu no logcat nos dois modos de navegação e depois foi removido a pedido do dono (item encerrado, mantido como histórico).
- Confirmar as skills marcadas como "A verificar" na tabela de skills do `documentacao.md`.
- `mobile-app-design-standards`: testar os três scripts (`check-contrast.py`, `validate-touch-targets.sh`, `accessibility-audit.sh`) no Windows antes da Fase 11 — relataram precisar de ajuste.
- Remover o seletor temporário de cenários do Início (Vazio/Normal/Cheio) da tela Configurações ao construir a 2.3g; ele existe só para verificação rápida e está documentado em `docs/registro-telas.md`.
- Remover o controle temporário `DevEstadoEstudo` (carregando/skeleton e filtro sem resultado da tela Estudo) ao construir a 2.3g, junto com `setLatenciaMock`/`getLatenciaMock` e `setAcervoVazioMock`/`getAcervoVazioMock` de `data/mock-repository.ts`. Padrão de fábrica é desligado, então não altera o comportamento do APK enquanto existir.
- Replicar o Caveman no agente gratuito de outro aplicativo: no Qoder ele já está em `.qoder/skills/`; lá, usar `npx skills add JuliusBrussee/caveman -a <agente>` ou o instalador do repositório.
