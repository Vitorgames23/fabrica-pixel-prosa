# NVIDIA Agent Skills — integração mobile-first

**Projeto:** `fabrica-pixel-prosa`  
**Papel neste repositório:** Fábrica de conteúdo Pixel Prosa: pesquisa, preparação de roteiro, análise de mídia, validação audiovisual e organização de entregas.

Esta alteração adiciona o mapa de integração e as regras de compatibilidade. Ela **não instala** software NVIDIA, não ativa computação em nuvem e não muda o runtime da aplicação.

## Estado atual
- Catálogo NVIDIA referenciado: sim.
- Skills copiadas para este repositório: não; são referenciadas no repositório oficial.
- Skills instaladas/executáveis neste projeto: não confirmado.
- Execução Android nativa de CUDA/TensorRT: não suportada como premissa.
- GPU remota: não configurada nem autorizada.
- Integração de runtime: pendente de testes específicos e revisão.

## Skills prioritárias
- `vss-summarize-video`
- `vss-search-archive`
- `deepstream-dev`
- `nemo-retriever`
- `rag-blueprint`

Consulte [skills-catalog.json](./skills-catalog.json) para IDs e requisitos e [MOBILE-COMPATIBILITY.md](./MOBILE-COMPATIBILITY.md) para as regras de operação.

## Limites por projeto
Usar skills de vídeo apenas como planejamento até existir um executor NVIDIA remoto aprovado. A validação de áudio/vídeo e o fluxo de upload permanecem independentes desta documentação.

## Política de alterações
Esta integração foi preparada em branch isolada. Não fazer merge, deploy, alteração de canal, treinamento remoto, instalação ou gasto sem autorização explícita.


## Painel para celular
Abra [mobile.html](./mobile.html) no navegador para consultar a matriz de compatibilidade e os links oficiais das skills NVIDIA. É uma página estática, sem login, sem chamadas automáticas e sem execução de modelos.
