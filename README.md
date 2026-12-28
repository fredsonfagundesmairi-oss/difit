# DiFit

Aplicativo web instalável (PWA) de treinos: o **personal trainer é o administrador**
(cadastra/edita/exclui alunos, monta e edita treinos, redefine senhas, cobra,
bloqueia/desbloqueia o uso) e o aluno vê só o próprio treino, progresso,
cobranças e mensagens.

- Pagamento por **Pix**: o personal cadastra a chave; o aluno copia a chave ou o
  Pix copia-e-cola (já com o valor), paga no banco dele e envia o comprovante
  (imagem ou PDF) no aplicativo. O app **lê o comprovante** (OCR na imagem,
  texto no PDF) e reconhece valor, destinatário, data e ID da transação: se
  conferir com a cobrança e o comprovante não tiver sido usado antes, baixa e
  libera o acesso pelo período correspondente; se divergir, cai para aprovação
  manual do personal (que pode desligar a liberação automática). É leitura do
  comprovante, **sem consulta ao banco** — não é confirmação bancária.
- **Atualização forçada com novidades (regra de toda versão):** ao abrir ou
  voltar ao app, ele confere o `version.json` publicado (sem cache) e, se
  houver versão nova, se atualiza sozinho — limpa os caches, desregistra o
  service worker se ele estiver preso e recarrega com `?v=N` na URL (correção
  para o iPhone com o app instalado, onde index/service worker podiam vir
  do cache HTTP) — e mostra uma telinha pequena dizendo o que atualizou, em
  tópicos, uma vez por versão. Se a troca automática travar, aparece a faixa
  “Atualizar agora”. Quem publicar versão nova precisa subir `APP_VERSION`,
  o cache do `sw.js`, o `?v=N` e o `version.json` juntos e preencher
  `NOVIDADES_ATUALIZACAO` no `app.js`.
- **Comprovantes por aluno/período/data:** cada comprovante é organizado em
  `DiFit — Comprovantes / aluno / período (ano-mês) / aluno_período_data_valor`
  e o personal baixa um zip já com essas pastas (ou compartilha para o Drive)
  no Financeiro. Com o servidor ligado, o comprovante enviado pelo aluno
  é arquivado direto no Drive do personal, nessa mesma estrutura.
- **Contato direto com dados ocultos:** botões “Falar no WhatsApp” e
  “Enviar e-mail” (entrada e tela Mais) abrem direto, sem mostrar número
  nem e-mail escritos na tela.
- **Nova logo do DiFit (v21):** D com silhueta feminina laranja levantando
  barra — horizontal na entrada e na barra superior (D branco no tema
  escuro, D preto no claro branco gelo), só o símbolo com fundo preto no
  ícone do aplicativo (512/192/180/favicon) e logo discreta no rodapé das
  artes de conquista e do Instagram.
- **Barra superior com busca rápida e menu ☰:** nas telas internas, logo
  horizontal pequeno, lupa de busca rápida (exercícios, alunos para o
  personal, treinos/fichas e telas do app, sem precisar de acento) e as
  3 barrinhas abrindo o menu lateral em liquid glass transparente, com os
  atalhos conforme o perfil (início, treinos, exercícios, progresso,
  música, financeiro/Pix, mensagens, alunos/solicitações do personal,
  compartilhar, instalar, contato oculto, tema e sair).
- Música para treino (rádios de academia e evangélicas, com filtro), botão
  Compartilhar (compartilhamento nativo ou copiar link/WhatsApp), animações
  dos exercícios, temas escuro (black) e claro (branco gelo com laranjas),
  liquid glass bem transparente.
- **Instalar em 2 cliques:** botão “Instalar aplicativo” na tela de entrada e
  na tela Mais. No Android/Chrome abre o prompt nativo de instalação; no
  iPhone/Safari (a Apple não permite instalar por botão) abre uma folha curta
  com os 2 passos (Compartilhar → Adicionar à Tela de Início). Já instalado,
  o botão mostra “Aplicativo instalado”.
- **Senha:** olho para ver/ocultar em todos os campos de senha; “Salvar para
  o próximo acesso” guarda e-mail/perfil e mantém a sessão neste aparelho
  (a senha nunca é guardada em texto puro pelo app — quem salva com
  segurança é o próprio celular, via autocomplete). “Esqueci minha senha”:
  o aluno solicita e o pedido chega ao personal (alerta no início dele e no
  cartão “Senha do aluno”), que redefine e passa a nova; o personal pede
  orientação pelos botões de contato, pois sem servidor não há e-mail
  automático de recuperação.
- **Quero começar (avaliação inicial):** na entrada, quem quer treinar
  preenche nome, WhatsApp, e-mail, idade, peso/altura, objetivo, nível,
  lesões/limitações, dias e horário, e solicita o acesso (senha desejada
  opcional). Fica como solicitação pendente para o personal (aviso no
  início, em Meus alunos e na tela Mais), que aprova, cria o aluno a partir
  da avaliação, define a senha inicial e envia o acesso (WhatsApp/copiar).
  Como os dados são locais, o interessado também pode enviar a avaliação
  pelos botões de contato (WhatsApp/e-mail ocultos).
- **Conquistas e redes sociais:** sequência de dias (🔥), meta da semana,
  medalhas e frase motivacional do dia no início do aluno; ao concluir o
  treino, celebração com confetes e **cartão de conquista** em imagem
  1080×1920 (stories) gerado no aparelho com a marca DiFit e o link, para
  compartilhar/baixar e postar no Instagram/WhatsApp; **Postar treino no
  Instagram** (ao concluir, no Progresso e em cada treino do histórico):
  arte stories 1080×1920 ou feed 1080×1350 com o levantamento do treino
  (exercícios, séries, duração, sequência/evolução), frase motivacional
  variada, logo DiFit discreto no rodapé, legenda pronta para copiar e
  compartilhamento nativo — o Instagram não aceita postagem automática
  de fora, então é compartilhar a arte e colar a legenda (2 toques);
  botão **Convidar um
  amigo** (início, progresso e tela Mais) com texto pronto e link.
- **Carga, séries, repetições, descanso e observação (v20):** ao adicionar
  um exercício à ficha, o personal define na hora séries × repetições
  (aceita faixa, ex.: 10-12, ou tempo, ex.: 40s/20 min), carga em kg,
  descanso em segundos (com atalhos 30–120s) e observação; na ficha,
  tudo continua editável, com o resumo do item. Na execução, o aluno vê
  o prescrito e a observação e registra, série a série, as repetições
  feitas e a carga usada; ao finalizar, volume, histórico, progresso e
  o levantamento do Instagram usam o que foi realmente feito.
- Contas de teste: `personal@difit.app` e `aluno@difit.app`, senha `difit123`.

**Servidor entre aparelhos (v18):** com a URL do Apps Script em
`BACKEND_URL` (topo do `app.js`), contas, treinos, histórico, medidas,
mensagens, cobranças, comprovantes (arquivo no Drive por
aluno/período/data), avaliações e pedidos de senha sincronizam entre
os aparelhos — backend em `../backend/Codigo.gs`, instalação em
`../backend/INSTALACAO.md` (conta Google do dono, sem conta nova e
sem custo; mesmo padrão do Tesouraria IPVP 2.0). Sem a URL, ou sem
internet, o app continua neste aparelho e sincroniza quando der.
Migração dos dados locais: Mais → Servidor e sincronização → enviar
dados deste aparelho (não duplica; contas de teste não migram).

Animações dos exercícios: Exercise data by [RepDB (repdb.co)](https://repdb.co).
