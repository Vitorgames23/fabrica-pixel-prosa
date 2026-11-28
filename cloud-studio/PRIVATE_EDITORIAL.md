# Produção privada
Rotação sugerida: teoria segunda/quinta; mistério terça/sexta; gameplay real quarta/sábado; revisão domingo. Mantém execução 12h17 de Brasília e meta editorial 15h.
Entrada: cloud-studio/approved/AAAA-MM-DD.json com date, channel (Pixel Prosa), approved (true), privacy (private), format (teoria/misterio/gameplay), title, description, script (330–390 palavras), sources (URLs HTTPS), confirmed_facts e hypotheses.
Gameplays exigem gravação real, origem e direitos verificados. O renderizador de cartões recusa esse formato até integração de gravações reais. Sem partidas inventadas.
Não tornar arquivos públicos para importar no vidIQ. Revisão humana e aprovação exata do vídeo antes de qualquer envio privado. Sem credenciais no repositório, sem publicação automática. Transferência vidIQ ainda não comprovada.

## Dois vídeos por pauta
Longo: 1920×1080, 16:9, 330–390 palavras, duração 2:40–2:55. Short: 1080×1920, 9:16, 75–120 palavras, duração 35–60 segundos. Incluir short_title, short_script e short_description no mesmo JSON. Os dois roteiros são independentes, com fatos e hipóteses consistentes. Saídas e relatórios separados em cloud-output/long e cloud-output/short. Prévia fora da duração é bloqueada para revisão. Teste técnico curto comprova renderização e dimensões, não duração editorial. Gameplays reais ainda exigem integração de filmagem. Nenhum upload automático.

**Separação de ambientes:** este repositório público contém código e testes sintéticos sem artefatos. A execução editorial e os arquivos de produção estão no repositório privado separado; nunca adicionar roteiros reais, mídia ou credenciais aqui.
