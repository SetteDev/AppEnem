# Pendências futuras

Itens em aberto que não bloqueiam o avanço das fases.

- Reaplicações e outras aplicações do ENEM: procurar fontes oficiais e incluir em uma versão futura, somente com identificação clara de ano e tipo de aplicação.
- Apostila de redação (~70 propostas) e texto completo das propostas: incluir em uma versão futura.
- "Cartões": entidade herdada do planejamento original, sem definição. Saiu da lista congelada de dados pessoais e não está na primeira versão utilizável. Só volta ao modelo quando a feature for descrita.
- Confirmar origem e licença da skill `ui-ux-polish-mobile` antes de redistribuir o conteúdo fora do repositório do projeto.
- Confirmar o nome exato de `react-best-practices` no ambiente do dono do projeto.
- Confirmar a licença das skills do cap-go antes de distribuir o APK.
- ~~Confirmar o evento `backButton` do `@capacitor/app` na versão do projeto.~~ Confirmado em 2026-12-10 na 2.3a.1: o log temporário `[nav][backButton]` apareceu no logcat nos dois modos de navegação e depois foi removido a pedido do dono (item encerrado, mantido como histórico).
- Confirmar as skills marcadas como "A verificar" na tabela de skills do `documentacao.md`.
- ~~Aplicar a migration de 2026-12-26 no Supabase~~ Aplicada pelo dono em 2026-12-26 no SQL Editor (`Success. No rows returned`): remove `configs_ia`, cria `chamadas_ia` e trava idioma `en`/`es`.
- Exibir nas Intros 5/6 da Redação (`RedacaoIntro.tsx`) os três avisos de `docs/ia-e-redacao.md`: limite de 1 correção/dia, uso de dados por provedores gratuitos e não incluir dados sensíveis; verificar no aparelho.
- Regra 7 (`documentacao.md`, referências externas via MCP/outros sites): ainda não acionada e **não é pendência** — é condicional e só entra quando surgir componente/parte visual sem definição suficiente em `DESIGN.md`/`docs/`. As telas atuais já têm referências aprovadas; não fazer varredura retroativa (decisão do dono, 2026-12-25).
- `mobile-app-design-standards`: testar os três scripts (`check-contrast.py`, `validate-touch-targets.sh`, `accessibility-audit.sh`) no Windows antes da Fase 11 — relataram precisar de ajuste.
- Controles temporários de cenário (`DevEstadoInicio`, `DevEstadoEstudo`, `DevEstadoErros`, `DevEstadoRedacao`) mantidos na 2.3g agrupados sob o botão “Testes temporários” (recolhido por padrão) no fim de Configurações; a remoção definitiva, junto com os helpers de simulação do `mock-repository.ts` (`aplicarCenarioInicio`/`getCenarioInicio`, `getCenarioCaderno`/`setCenarioCaderno`, `getCenarioRedacao`/`setCenarioRedacao`, `getLatenciaMock`/`setLatenciaMock`, `getAcervoVazioMock`/`setAcervoVazioMock`, `repetirCorretoresFalhantes`, `getUltimaTentativaAcerto`, `getUltimaTentativaErrada`, `simularAcertoElegibilidade`/`limparSimulacaoElegibilidade` e equivalentes), fica para a 2.6g, que confirma que não sobrou nenhum. Padrão de fábrica é desligado, então não altera o comportamento do APK enquanto existir.
- Testes automatizados de lógica pura (Vitest como devDependency, sem UI/CSS/E2E): a 2.6 não usa runner nem promete TDD formal; se o dono quiser adotar, decidir antes de executar a 2.6 ou na Fase 7.
- Replicar o Caveman no agente gratuito de outro aplicativo: no Qoder ele já está em `.qoder/skills/`; lá, usar `npx skills add JuliusBrussee/caveman -a <agente>` ou o instalador do repositório.
- **Pontos fortes/focos por tópico × disciplina (2.3h, Lote 2):** por ora manter por **disciplina** (amostra mínima de 8 questões é mais atingível e estável). Revisar depois com dados reais das Fases 6/7 se vale mostrar pontos fortes/focos por **tópico** ou oferecer um seletor `Disciplina | Tópico`; isso exigiria amostra mínima própria por tópico e suporte a pré-selecionar tópicos em “Estudar todos os focos”. Decisão adiada pelo dono em 2026-12-27.
