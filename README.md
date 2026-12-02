# VIRALIZE ACADEMY

Plataforma responsiva inspirada em catálogos de streaming. HTML, CSS e JavaScript, sem dependências nem compilação. Funciona sem banco no modo público; Cloudflare Pages Functions + D1 adicionam contas e painel administrativo online.

## 1. Teste e publique (sem terminal)
1. Extraia o ZIP. Abra `public/index.html` no navegador para ver o visual (o modo de demonstração não necessita servidor).
2. Crie o repositório privado `viralize-academy` no GitHub. Envie o CONTEÚDO da pasta extraída: `public`, `functions`, `schema.sql`, `README.md` e `.gitignore` (se o Finder ocultar o último, pode ignorar no upload). Não envie o ZIP. Preserve as pastas.
3. Cloudflare > Workers & Pages > Create application > Pages > Connect to Git (ou Import an existing Git repository). Escolha o repositório. Framework preset: None. Branch: main (ou a branch padrão do GitHub). Build command: deixe em branco. Build output directory: `public`. Root directory: deixe em branco. Deploy.
4. Abra o endereço `*.pages.dev`. A plataforma pública já funciona. Os itens iniciais são exemplos, sem links reais. A administração em `/admin.html` permite editar e exportar `catalog.js` mesmo sem D1. Nesse modo, substitua `public/catalog.js` pelo exportado no GitHub para publicar suas alterações.

## 2. Ative o painel online, cadastro e progresso sincronizado
1. No Cloudflare, abra Storage & databases > D1 SQL Database e crie `viralize-academy`.
2. Abra a aba Console do banco e execute cada instrução do arquivo `schema.sql` (uma por vez, se necessário). São quatro tabelas e um índice; não há dados pessoais de exemplo.
3. Workers & Pages > projeto > Settings > Bindings > Add > D1 database. Nome da variável: `DB` (maiúsculo). Selecione `viralize-academy`.
4. Em Settings > Variables and Secrets, adicione uma variável do tipo Secret chamada `ADMIN_PASSWORD`. Use uma senha aleatória longa, com pelo menos 16 caracteres. Nunca coloque a senha no GitHub.
5. Faça um novo deploy (aba Deployments > Retry deployment, ou novo commit no GitHub). Aplique os bindings e secret ao ambiente Production. Se quiser testar preview, use um banco separado.
6. Abra `https://SEU-PROJETO.pages.dev/admin.html`, entre com a senha e edite os conteúdos. Clique Salvar conteúdo, depois Publicar alterações. O site público passa a usar o catálogo salvo no D1.
7. O ícone de perfil permite cadastro/login de aluno. O acesso aos cursos é público, a conta é opcional e serve para sincronizar progresso e lista. O aluno marca cada aula como concluída manualmente. Sem conta, o progresso fica no navegador.

## 3. Logo e capas
- Substitua `public/assets/logo.svg` pela logo em SVG (mesmo nome), ou coloque `logo.png` na pasta e troque as referências a `assets/logo.svg` em `index.html` e `admin.html` (inclusive favicon e rodapé).
- O banner principal é `public/assets/hero.svg`. Substitua por outro SVG ou troque o caminho em `style.css` para uma imagem própria. Texto do banner fica em `public/index.html`.
- As capas têm proporção 16:9 (recomendado 1280 × 720). Envie imagens para `public/assets/` e informe `assets/nome.jpg` no painel, ou use uma URL HTTPS de imagem acessível publicamente. Não use link de compartilhamento de Drive como URL de capa.
- A paleta é definida em `public/style.css` (`--yellow` e `--bg`). O selo Novidade é vermelho.

## 4. Adicione seus conteúdos
Em admin.html: Novo conteúdo > categoria Curso, IA, Sistema ou PDF. Preencha título, descrição, capa e link. Para cursos, adicione aulas na ordem desejada e cole os links individuais.
- Drive: compartilhe com qualquer pessoa com o link (visualizador). Cole o endereço `https://drive.google.com/file/d/ID/view`. A plataforma tenta exibir o preview incorporado e oferece link externo. O Drive pode limitar reprodução por volume de acesso.
- YouTube: suba como não listado, permita incorporação e cole o link. O player é exibido no próprio site quando permitido.
- PDF: link público de visualização do Drive ou outro HTTPS. Abre em nova aba.
- IA/sistema: link HTTPS real da sua ferramenta. Autenticação nessas ferramentas é independente.
- As capas e aulas demonstrativas estão sem links. Edite ou remova os exemplos antes de divulgar.

## Observações importantes
- O plano gratuito depende dos limites de Cloudflare e do armazenamento externo. Não há cobrança implementada.
- Não há recuperação de senha, confirmação de e-mail, upload de vídeos, certificados, rastreamento automático do tempo assistido ou painel analítico nesta versão. A senha de administração não é uma conta de aluno.
- Os links são públicos, mesmo com login: não é um sistema de proteção de vídeo. Não envie dados privados ou material sem autorização.
- Antes de abrir cadastro ao público, configure política de privacidade e canal de atendimento/exclusão de dados de acordo com sua operação. O projeto não foi submetido a auditoria de segurança; teste em ambiente de preview.
- O catálogo salvo em D1 tem prioridade sobre o arquivo `catalog.js`. O botão Exportar catálogo gera uma cópia de segurança. Excluir conteúdo não exclui automaticamente dados históricos de progresso dos alunos.

Documentação oficial: https://developers.cloudflare.com/pages/get-started/git-integration/ e https://developers.cloudflare.com/pages/functions/bindings/.
