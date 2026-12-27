# OMNI-IA — contrato da interface pública

Este repositório é público e contém o site institucional e componentes públicos de prévia. Ele não deve hospedar credenciais, mídia privada, roteiros não aprovados, estado operacional secreto ou acesso direto ao Ollama da produção.

## Integração prevista
- O aplicativo OMNI-IA e sua implementação do modo local ficam no repositório separado: https://github.com/Vitorgames23/OMNI-ia
- A branch validada do app é `integracao/providers-local-api`; PR de referência: https://github.com/Vitorgames23/OMNI-ia/pull/1
- O runtime textual usa Ollama local, com padrão `http://localhost:11434` e `qwen2.5:0.5b`.
- A interface pública pode apontar para o runtime local do próprio usuário, mas não deve assumir acesso ao Ollama hospedado em outro dispositivo.
- A rotina `cloud-studio/worker.py` continua sendo prévia técnica independente; não é substituída pelo OMNI-IA nem recebe autorização de publicação.

## Restrições
- Não colocar chaves de provedores ou secrets Supabase no frontend, no histórico Git ou em arquivos públicos.
- Não criar proxy público para a porta 11434, nem encaminhar o Ollama de um telefone pela internet.
- Não adicionar upload ao YouTube, automação de publicação, novos serviços pagos ou deploy por causa desta integração.
- Não copiar aqui arquivos, roteiros, mídia ou resultados do repositório privado.
- Busca web, geração de imagem/vídeo e voz não são declaradas disponíveis pelo modo local textual do OMNI-IA.

## Critérios de aceite
- [ ] App OMNI-IA abre no navegador e conversa com Ollama acessível no mesmo dispositivo/rede privada.
- [ ] CORS permite somente a origem necessária; o serviço Ollama permanece restrito à rede confiável.
- [ ] Teste de interface e regressão aprovado.
- [ ] Nenhuma credencial, mídia privada ou publicação é acionada.
