# Redação Fatec: temas e análise didática

## O que está pronto

A área de redação tem duas abas: **Escolher tema** e **Escrever**. Cada tema histórico mostra resumos didáticos dos textos motivadores e um link para a coletânea completa no caderno da prova; os temas autorais têm apoios criados para treino e leituras de referência. O gênero disponível acompanha o comando de cada edição: em 2025/1, que pediu somente dissertação, a narrativa fica bloqueada. O botão flutuante **Regras** abre um guia com as estruturas dissertativa e narrativa, além dos critérios e regras de avaliação Fatec. Há temas históricos de 2024, 2025 e 2026 e propostas inéditas marcadas claramente como **“criado para treino — não caiu na prova”**. A prova Fatec é estadual, comum às unidades; os temas não são exclusivos do campus Praia Grande. Consulte os cadernos no [arquivo oficial Fatec](https://vestibular.fatec.sp.gov.br/provas-gabaritos/).

O lembrete **TEMA** significa: **T**ema e gênero; **E**squeleto do texto; **M**otivos e argumentos; **A**juste final. A nota da IA é uma estimativa didática de 0 a 100: até 50 para conteúdo/desenvolvimento e até 50 para escrita. Não é nota oficial. Rascunho e histórico ficam no armazenamento local do navegador, sem banco de dados.

## Publicação e análise por IA

O GitHub Pages publica apenas a interface. O Worker do Cloudflare mantém a chave protegida e encaminha a redação para o Gemini. Siga estes passos:

O backend já está publicado no Cloudflare Workers, a chave está cadastrada como segredo e o site aponta para o endpoint. Não coloque a chave Gemini em arquivos deste repositório.

Para alterar o backend futuramente:

1. Instale o Node.js, abra um terminal na pasta `worker` e faça login com `npx wrangler login`.
2. Confira `ALLOWED_ORIGINS` em `worker/wrangler.toml`. O domínio público atual é `https://nicolasngr.github.io`; não inclua o caminho do repositório nessa variável. Em hospedagem diferente, troque pelo domínio da página.
3. Para atualizar o código do Worker, rode `npx wrangler deploy`.
4. Para cadastrar ou substituir a chave, rode `npx wrangler secret put GEMINI_API_KEY` e cole a chave no prompt do terminal. O segredo não é exibido nem salvo nos arquivos do site.

O endpoint configurado em `essay-config.js` é `https://fatec-essay-review.nicolas-ruizgomes.workers.dev/analyze`. Se recriar o Worker com outro endereço, atualize esse arquivo e publique novamente o site.

**Importante:** o texto só é enviado ao serviço externo quando a pessoa clica em **“Analisar com IA · enviar texto”**. O Worker não salva redações. Consulte as condições de uso e limites atuais do Gemini; a disponibilidade e os limites do plano gratuito podem mudar, e o Google informa como os dados da modalidade gratuita podem ser tratados. [Preços e condições do Gemini API](https://ai.google.dev/gemini-api/docs/pricing).

## Referências dos critérios

- [Manual do candidato Fatec 2º semestre de 2024](https://fatweb.s3.amazonaws.com/vestibularfatec/documentos/2SEM-24/ManualCandidato.pdf?id=202422#page=53)
- [Manual do candidato Fatec 1º semestre de 2026](https://fatweb.s3.amazonaws.com/vestibularfatec/documentos/1SEM-26/ManualCandidato.pdf?id=202611#page=30)
- [Documentação oficial do Wrangler: deploy e secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
