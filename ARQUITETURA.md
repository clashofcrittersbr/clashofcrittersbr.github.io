# Arquitetura da wiki

O MkDocs Material transforma o conteúdo de docs/ em páginas estáticas. O GitHub Pages entrega o site. Os módulos JavaScript no navegador usam o Supabase para as funções de conta e comunidade.

| Área | Pontos de entrada |
| --- | --- |
| Tema, navegação, busca e ordem dos estilos | [mkdocs.yml](mkdocs.yml), [CSS geral](docs/assets/wiki.css), [estilos específicos](docs/stylesheets/) |
| Início e última novidade | [Página inicial](docs/index.md), [novidades](docs/novidades.md), [geração do resumo](hooks/novidade.py) |
| Catálogo | [Página](docs/tataris.md), [geração das fichas](hooks/tataris.py), [estilos](docs/assets/tataris.css) |
| Sessão e perfil | [Autenticação](docs/javascripts/site-auth.mjs), [cabeçalho](docs/javascripts/site-header.mjs), [conta](docs/conta.md) |
| Comunidade | [Diretório](docs/javascripts/member-directory.mjs), [times](docs/javascripts/event-groups.mjs) |
| Validação e publicação | [Workflow Wiki](.github/workflows/wiki.yml), [scripts](scripts/) |

## Banco de dados

As [migrações SQL](supabase/) cobrem contas (001), diretório (002), planejamento de coleção (003), times (004), perfis de participantes (005), rotação de eventos (006) e avatares (007). O guia da 004 descreve o calendário manual da época. Para a rotação atual, consultar a 006 e o módulo de times.

A publicação pelo Pages não executa essas migrações. Conferir o estado do ambiente antes de qualquer alteração no banco. Manter operações privilegiadas fora do navegador e revisar as políticas de acesso ao mudar dados públicos ou privados.

## Entrega

O workflow valida as PRs para main. A publicação ocorre a partir da main após validação. Uma compilação local não atesta o estado do Supabase nem a disponibilidade de serviços externos. Veja [Rotinas](ROTINAS.md).
