# Complemento seguro — Central de roteiros v2.0.1

Este pacote **não substitui** a fábrica de publicação existente. Ele adiciona uma interface editorial **separada**, acessível em `https://vitorgames23.github.io/fabrica-pixel-prosa/app.html` após o envio para a branch publicada no GitHub Pages.

Contém `app.html`, `app.css`, `app.js`, `service-worker.js`, `manifest.webmanifest` e ícones. **Não contém `index.html`, `privacidade.html`, `termos.html` nem `.nojekyll`.** Nenhum arquivo da branch `main` identificado durante a verificação será sobrescrito.

## Recursos do complemento
Painel de projetos, edição de roteiros, metas por canal, biblioteca local, agenda manual, exportação de TXT/JSON e backup. O complemento **não altera nem configura** OAuth, tokens ou o sistema de upload de vídeos do aplicativo original. O conteúdo criado no complemento permanece no navegador até ser exportado.

## Instalação
1. Extraia o ZIP.
2. No GitHub, abra `Vitorgames23/fabrica-pixel-prosa` e use Add file → Upload files.
3. Envie **somente os arquivos deste ZIP**, sem apagar os existentes. Confira a comparação antes de confirmar o commit.
4. Em Settings → Pages, confirme que a branch de publicação inclui os novos arquivos.
5. Acesse `https://vitorgames23.github.io/fabrica-pixel-prosa/app.html`.

## Limites
Não é um novo mecanismo de envio ao YouTube; a integração operacional existente não foi localizada no código da branch `main` durante a inspeção. O código da branch continha apenas `.nojekyll`, `index.html`, `privacidade.html`, `termos.html`. Esta interface **não deve ser usada como substituta** da fábrica que já publica vídeos.

## Segurança
O service worker trata somente os recursos do próprio painel. Não faz cache nem intercepta outras páginas da fábrica; não contém chaves e não gerencia tokens de terceiros.
