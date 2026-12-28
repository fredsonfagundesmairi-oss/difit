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
- Música para treino (rádios de academia e evangélicas, com filtro), botão
  Compartilhar (compartilhamento nativo ou copiar link/WhatsApp), animações
  dos exercícios, temas escuro (black) e claro (branco gelo com laranjas),
  liquid glass bem transparente.
- Abra o link publicado no navegador do celular. Para instalar: no iPhone
  (Safari), Compartilhar → Adicionar à Tela de Início. No Android (Chrome),
  menu → Instalar aplicativo / Adicionar à tela inicial.
- Contas de teste: `personal@difit.app` e `aluno@difit.app`, senha `difit123`.

**Limite desta versão:** os dados (inclusive comprovantes) ficam neste aparelho,
sem servidor. Para personal e alunos compartilharem em aparelhos diferentes,
será preciso ligar um backend depois.

Animações dos exercícios: Exercise data by [RepDB (repdb.co)](https://repdb.co).
