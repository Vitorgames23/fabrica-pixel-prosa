# Pixel Dot — integração editorial e coordenação de vídeo

Status: especificação integrada em branch de revisão; não altera produção.

## Papel
Este repositório é a interface editorial complementar. O Pixel Dot coordena tarefas e valida pacotes; o TinyFish pode apoiar pesquisa pública quando autorizado. Nenhum dos dois é, por si só, um renderizador de vídeo.

## Fluxo proposto
1. Criar/editar roteiro e plano de cenas no painel.
2. Validar tema, fontes, direitos, duração e canal.
3. Exportar pacote editorial (JSON/Markdown) para a fábrica privada.
4. Renderização e narração só ocorrem no executor autorizado da fábrica.
5. Revisar MP4, áudio, legendas e metadados antes de qualquer upload.
6. Manter saída privada durante testes; publicação exige autorização separada.

## Limites de integração
- Não inserir tokens, cookies, OAuth, chaves nem credenciais no painel ou neste repositório.
- Não chamar serviços pagos nem consumir créditos automaticamente.
- Não habilitar upload/publicação ou alterar privacidade.
- Não copiar mídia, voz, modelos ou artefatos privados para este repositório público.
- Não sobrescrever arquivos da interface existente; esta especificação é aditiva.

## Contrato de pacote
Campos recomendados: `task_id`, `channel`, `topic`, `script`, `scene_plan`, `source_urls`, `rights_notes`, `target_duration_seconds`, `audio_requirements`, `privacy` (sempre `private` em testes), `approval_required`.

## Estado real
A integração documenta a coordenação. Não afirma que o painel já renderiza vídeo nem que TinyFish gera MP4. A execução depende de um renderizador disponível na fábrica e de validação explícita.
