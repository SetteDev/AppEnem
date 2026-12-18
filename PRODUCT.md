# Product

&lt;!-- impeccable:product-schema 1 --&gt;

## Platform

web

Plataforma real: **web app na WebView do Capacitor, no Android** — não é app nativo (Kotlin/Compose) e não é iOS. As referências `android.md`, `ios.md` e `*.native.md` do Impeccable não se aplicam. O APK é um app Android de verdade para instalar, testar com adb e distribuir; a interface, porém, é HTML/CSS dentro da WebView, e a tela deve parecer tela de app. Regras de insets, teclado e botão voltar vêm de `safe-area-handling`, `capacitor-keyboard` e `android-design-guidelines` (ver `docs/interface-e-android.md`).

## Stack

Front-end: React + Vite + TypeScript, rodando dentro do Capacitor. Confirmado pelo dono do projeto em 2026-12-07. Back-end: Supabase (plano Free, região São Paulo `sa-east-1`) para banco, Auth com cadastro aberto e recuperação de senha por e-mail, Realtime e Edge Functions, com RLS por usuário (`usuario_id = auth.uid()`) e apenas dados pessoais e referências do acervo no Postgres; acervo compartilhado versionado no GitHub Releases (repositório público, tags `acervo-vX`). Cliente offline-first: Dexie (IndexedDB) + sistema de arquivos do Capacitor (`navigator.storage.persist()`), com leitura local e envio incremental em lotes pela `fila_sync` (Fase 5).

## Users

- Duas versões no mesmo repositório (open source): a **versão pública**, com cadastro aberto no Supabase Auth, e a **versão completa com IA**. Ambas compartilham o mesmo código e o mesmo backend.
- Candidatos ao ENEM 2027, estudando pelo celular Android.
- O app entregue exige login para abrir; durante o desenvolvimento abre sem login, para a casca e os testes não dependerem do Auth.
- Vários aparelhos por conta, sincronizados pela mesma conta; exportação dos dados do usuário e exclusão completa da conta/dados (LGPD) pelo app.

## Product Purpose

App de organização de estudos para o ENEM: questões oficiais offline, sessões de estudo com filtros, Prova Inteira no formato do dia de prova e a Vingança de Erros (revisão espaçada dos erros). Redação com correção por banca de IAs entra em fase posterior.

Sucesso da primeira versão utilizável (questões offline, sessões, Prova Inteira e Vingança de Erros): **uso real no estudo até o ENEM 2027**, substituindo o estudo de questões do grupo no dia a dia, sem depender de internet.

## Positioning

O mecanismo que sustenta o produto e não se copia por vizinho de categoria: acervo oficial do ENEM empacotado e versionado para uso **100% offline**, combinado com revisão espaçada dos erros em intervalos de 21 → 45 → 90 dias, Chute Certo com carência de 14 dias, Modo Sobrevivência (5 questões por dia) e — na fase posterior — correção de redação por uma banca de IAs configurada com as chaves da própria pessoa.

## Operating Context

- Uso no celular Android (aparelho de teste: moto g35 5G, Android 15, 1080×2400, densidade 400), frequentemente sem internet; o que depende de rede não pode bloquear a sessão.
- Sessões de estudo com filtros, rascunho retomável, conclusão e abandono; Prova Inteira por dia de prova, com tempo e ordem padrão do caderno azul; modo Semana Tranquila ↔ Modo Sobrevivência alternado por toggle no Início.
- Erros viram marcações no caderno de erros, com sugestão da IA; a fila de revisão alimenta lembretes locais (diário às 18h quando houver revisões vencidas).
- Acervo extraído de dados públicos do ENEM (2009–2023), na ordem do caderno azul, com variantes de inglês e espanhol, taxonomia fechada pela Matriz de Referência do INEP, imagens WebP e status de anulada por questão.
- Desenvolvimento no Windows, com verificação visual no aparelho real: APK de debug, prints via `adb exec-out screencap -p`, botão voltar via `adb shell input keyevent 4`, erros via `adb logcat`; geometria por elemento vem do DOM (`chrome://inspect`), não do `uiautomator`.
- O navegador embutido do Qoder não substitui o aparelho.

## Capabilities and Constraints

- **Primeira versão utilizável:** questões offline, sessões, Prova Inteira e Vingança de Erros.
- **Fases posteriores:** redação (Esqueleto Guiado e Redação Completa), banca de IAs com média, Memória Dinâmica e Radar; notificações locais; exportação para `Desempenho ENEM.md`; configuração de modelos e armazenamento das chaves no Keystore.
- **Fora de escopo na primeira versão:** reaplicações do ENEM, apostila de redação e texto completo das propostas, "cartões" (feature não definida).
- **Distribuição:** APK, com versão pública de cadastro aberto e versão completa com IA no mesmo repositório open source. Sem MVP formal e sem prazo; construção incremental.
- **Android:** widget de tela inicial e modo Não Perturbe fora do escopo. Vibração discreta via Haptics.
- **Botão voltar:** primeiro fecha modal/folha/painel, depois volta uma tela, só então sai do app; confirmar saída apenas quando houver entrada não salva.
- **Área segura e edge-to-edge:** conteúdo sempre com espaçamento para as barras do sistema, testado com navegação por gestos e por três botões.
- **Teclado:** campos longos (redação, cadastro, chat com IA) nunca podem ficar escondidos pelo teclado.
- **Plataforma:** não reproduzir componente nativo em HTML; quando o `android.md` conflitar com o comportamento da WebView, vale a WebView.
- **Sincronização:** envio de tentativas só por inserção, edição por `updated_at`, fila offline, aviso de pendência; gravação local imediata no Dexie e envio agrupado/debounced ao Supabase com `Prefer: return=minimal`.

## Brand Commitments

- "App ENEM" é **nome de trabalho**, pode mudar antes da distribuição; não tratar como compromisso de marca.
- Interface em português (Brasil).

## Evidence on Hand

- `documentacao.md` e `docs/` — decisões de produto, modelo de dados aprovado, fases e regras de execução.
- Acervo real de questões oficiais do ENEM 2009–2023 (fonte pública `yunger7/enem-api`), a ser processado na Fase 4.
- `docs/interface-e-android.md` — como usar o Impeccable no projeto e a rotina de verificação no aparelho.
- Não há depoimentos, clientes, imprensa, benchmarks nem preços. Não inventar nenhum desses.

## Product Principles

1. **Estudo não para por falta de rede.** Acervo, sessões e revisão funcionam offline; o que depende de rede falha sem bloquear a tarefa.
2. **O erro vira material de estudo.** Fechar o ciclo estudar → errar → revisar é o valor central, não um extra.
3. **Registrar e avançar na hora.** Resposta tátil imediata, atualização otimista e continuidade (rascunho retomável) valem mais que telas de carregamento.
4. **Dados por conta, cadastro aberto e LGPD.** Isolamento por usuário via RLS (`usuario_id = auth.uid()`), sincronização entre vários aparelhos, exportação de dados e exclusão completa da conta pelo app.
5. **Documentação vence suposição.** Decisão que não está em `docs/` não existe: parar e perguntar em vez de inventar.

## Accessibility & Inclusion

- Alvos de toque de no mínimo 48dp.
- Auditoria de contraste prevista (Fase 11) com `mobile-app-design-standards`.
- Conteúdo respeita área segura e barras do sistema (gestos e três botões).
- Teclado virtual nunca esconde campo em edição.
- Navegação previsível pelo botão voltar do Android.
