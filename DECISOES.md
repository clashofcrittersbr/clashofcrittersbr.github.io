# Decisões do projeto

## Conhecimento compartilhado · 28/12/2026

Manter contexto e decisões em Markdown versionado junto do código. O histórico de uma conversa pode ficar indisponível em outro dispositivo. A PR documenta a revisão de cada mudança e o [estado atual](STATUS.md) aponta a próxima ação.

## Experiência de leitura

- A última novidade vem antes do destaque principal da página inicial, com data, resumo e acesso ao histórico. Assim o leitor recorrente encontra atualizações rapidamente. [PR #8](https://github.com/clashofcrittersbr/clashofcrittersbr.github.io/pull/8)
- Usar imagens para identificar Tataris. Distinguir forma evolutiva T1–T4 da classificação de desempenho S, A ou B. Indicar modo e temporada quando relevantes. [PR #9](https://github.com/clashofcrittersbr/clashofcrittersbr.github.io/pull/9)
- Cruzar referências de evolução antes de preencher fichas. Lacunas devem ficar explícitas. Pyropup foi um dos primeiros exemplos. [PR #10](https://github.com/clashofcrittersbr/clashofcrittersbr.github.io/pull/10)

## Conta e eventos

- Exibir avatar, nick, nível e UID copiável junto ao GitHub, sem nome real. Manter a sessão ao navegar e permitir editar o nível no perfil independentemente dos times. Aceitar upload PNG, JPG ou WebP. [PR #49](https://github.com/clashofcrittersbr/clashofcrittersbr.github.io/pull/49)
- Manter a rotação automática dos seis eventos regulares a cada três dias, com virada às 00:00 UTC. Horda e Corrida do Ouro têm calendários próprios. Evitar reintroduzir o formulário manual ou calendários extras na tela de times. [Migração 006](supabase/006_event_rotation.sql)

## Como registrar outra decisão

Inclua data, escolha aprovada, motivo, consequência e referência pública. Se a decisão substituir outra, identifique a anterior e explique a mudança. Mantenha propostas em avaliação no plano de trabalho.
