# Rotinas de manutenção

## Pesquisa diária

O fluxo histórico usava Gemini para pesquisar os últimos sete dias e gerar um relatório Markdown no Meu Drive, com o nome “Pesquisa Diária — DD/MM/AAAA.md”. O relatório também registrava dias sem novidades confiáveis. Consulte [STATUS.md](STATUS.md) antes de presumir que o agendamento está ativo.

1. Procurar o relatório do dia na pasta configurada e na raiz do Drive. Se faltar, registrar a ausência. Diferenciar uma falha de coleta de um dia sem novidades.
2. Conferir links, datas, versões, modo e servidor. Separar Pioneer de Global, anúncios de alterações já disponíveis e opiniões da comunidade de informações oficiais.
3. Comparar com o conteúdo publicado para evitar duplicatas. Em caso de conflito, indicar a incerteza e buscar evidência adicional antes de mudar fichas ou guias.
4. Preparar uma PR apenas com alterações verificadas. Preservar as referências públicas e atualizar o histórico quando houver mudança para os leitores.

## Validação

A partir da raiz, com Python 3.12 em ambiente virtual, seguir o [README](README.md) e o [workflow](.github/workflows/wiki.yml).

~~~sh
python -m pip install -r requirements.txt
python -m mkdocs build --strict
python scripts/check_site.py
python scripts/check_catalog.py
python scripts/check_translations.py
~~~

Para testar a prévia, execute `python -m mkdocs serve`. Em mudanças de interface, confira celular, teclado, temas, pesquisa com acentos, filtros sem resultados, formas T1–T4 e simulador. Para alterações de conta, teste navegação com sessão ativa, edição de nível, cópia do UID e times com uma conta de teste autorizada.

Os testes do site gerado não cobrem todos os documentos da raiz. Confira também os caminhos e as âncoras dos links Markdown alterados.

## Revisão e publicação

- Criar commits pequenos e usar o [modelo de PR](.github/pull_request_template.md). Identificar limitações dos testes.
- Antes da troca de dispositivo, enviar o trabalho em andamento à branch e registrar o próximo passo. Não enviar segredos nem capturas com dados pessoais.
- Após aprovação e integração, conferir os jobs Validar wiki e Publicar wiki em [Actions](https://github.com/clashofcrittersbr/clashofcrittersbr.github.io/actions/workflows/wiki.yml). Abrir as páginas afetadas e conferir o registro datado das mudanças visíveis no [histórico](CHANGELOG.md).
