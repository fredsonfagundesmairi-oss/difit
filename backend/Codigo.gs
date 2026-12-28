/**
 * DiFit — backend Google Apps Script (sem conta nova, sem custo).
 *
 * Mesmo padrão do Tesouraria IPVP 2.0: PWA (difit.vercel.app) +
 * Apps Script publicado como web app + planilha no Google Drive do
 * dono + pasta no Drive para os comprovantes. Nenhum serviço novo:
 * usa a conta Google que o Fredson já tem.
 *
 * O que sincroniza entre aparelhos: contas de personal/aluno (senha
 * só como hash+salt, nunca em texto puro), treinos, histórico,
 * medidas, mensagens, cobranças Pix, comprovantes (arquivo no Drive
 * em "DiFit — Comprovantes/aluno/período/arquivo"), solicitações de
 * avaliação ("Quero começar") e pedidos de nova senha.
 *
 * Instalação (uma vez, ~2 minutos — ver INSTALACAO.md):
 *   1) criar projeto Apps Script, colar este arquivo;
 *   2) rodar configurarDiFit() e autorizar (cria a planilha
 *      "DiFit — Banco de dados" e a pasta de comprovantes);
 *   3) Implantar > Novo app da Web: executar como "Eu", acesso
 *      "Qualquer pessoa"; copiar a URL /exec para o app (constante
 *      BACKEND_URL no app.js) e republicar o DiFit.
 *
 * Segurança: o web app é "Qualquer pessoa" para o aluno entrar sem
 * conta Google (como no Tesouraria). Nenhum dado sai sem login +
 * token de sessão válido; cada personal só vê os próprios alunos e
 * cada aluno só vê o próprio. A URL /exec deve ser tratada como
 * segredo (não divulgar). Senhas: hash SHA-256 iterado + salt por
 * usuário, guardados na planilha (aba Usuarios), nunca devolvidos
 * ao app. Tentativas de login são limitadas.
 *
 * Limites honestos do Apps Script (conta comum): execução de até
 * 6 min por chamada, e-mail ~100/dia, Drive conforme o plano Google
 * do dono. Comprovante: até 10 MB por arquivo (o app limita 8 MB).
 * Não há notificação push na tela bloqueada (limite da plataforma);
 * avisos chegam dentro do app e, para o personal, também por e-mail.
 */

var PLANILHA_NOME = 'DiFit — Banco de dados';
var PASTA_COMPROVANTES = 'DiFit — Comprovantes';
var COLECOES = ['workouts', 'history', 'measures', 'messages', 'charges', 'customExercises', 'avaliacoes'];
var COMPROVANTE_MAX_BYTES = 10 * 1024 * 1024;
var SESSAO_DIAS_LEMBRAR = 90;
var SESSAO_HORAS = 24;

/* ---------------- instalação ---------------- */

function configurarDiFit() {
  var props = PropertiesService.getScriptProperties();
  var ss = null;
  var idSalvo = props.getProperty('PLANILHA_ID');
  if (idSalvo) { try { ss = SpreadsheetApp.openById(idSalvo); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create(PLANILHA_NOME);
    props.setProperty('PLANILHA_ID', ss.getId());
  }
  garantirAbas_(ss);
  var pasta = pastaComprovantes_();
  props.setProperty('PASTA_ID', pasta.getId());
  if (!props.getProperty('REVISAO')) props.setProperty('REVISAO', '1');
  Logger.log('DiFit configurado.');
  Logger.log('Planilha: ' + ss.getUrl());
  Logger.log('Pasta de comprovantes: ' + pasta.getUrl());
  Logger.log('Agora: Implantar > Novo app da Web (executar como Eu, acesso Qualquer pessoa) e copie a URL /exec.');
  return { planilha: ss.getUrl(), pasta: pasta.getUrl() };
}

function garantirAbas_(ss) {
  var abas = {
    Usuarios: ['id', 'email', 'papel', 'personalId', 'json', 'salt', 'hash', 'ativo', 'atualizadoEm'],
    Dados: ['colecao', 'id', 'alunoId', 'personalId', 'json', 'atualizadoEm', 'excluido'],
    Sessoes: ['tokenHash', 'userId', 'expiraEm', 'criadoEm'],
    Logs: ['em', 'acao', 'userId', 'detalhe']
  };
  Object.keys(abas).forEach(function (nome) {
    var sh = ss.getSheetByName(nome);
    if (!sh) sh = ss.insertSheet(nome);
    if (sh.getLastRow() === 0) sh.appendRow(abas[nome]);
  });
  var padrao = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
  if (padrao && ss.getSheets().length > 1 && padrao.getLastRow() <= 1) {
    try { ss.deleteSheet(padrao); } catch (e) {}
  }
}

function planilha_() {
  var id = PropertiesService.getScriptProperties().getProperty('PLANILHA_ID');
  if (!id) throw new Error('Backend não configurado: rode configurarDiFit() uma vez.');
  return SpreadsheetApp.openById(id);
}

function pastaComprovantes_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PASTA_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var it = DriveApp.getFoldersByName(PASTA_COMPROVANTES);
  var pasta = it.hasNext() ? it.next() : DriveApp.createFolder(PASTA_COMPROVANTES);
  props.setProperty('PASTA_ID', pasta.getId());
  return pasta;
}

function subpasta_(pai, nome) {
  nome = String(nome || 'Sem nome').replace(/[\\/:*?"<>|]/g, '-').trim() || 'Sem nome';
  var it = pai.getFoldersByName(nome);
  return it.hasNext() ? it.next() : pai.createFolder(nome);
}

/* ---------------- utilidades ---------------- */

function agora_() { return Date.now(); }
function uid_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 16); }
function emailNorm_(e) { return String(e || '').trim().toLowerCase(); }
function texto_(v, max) { return String(v == null ? '' : v).slice(0, max || 500); }

function hashTexto_(texto) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}
function hashSenha_(salt, senha) {
  var h = salt + ':' + senha;
  for (var i = 0; i < 500; i++) h = hashTexto_(h);
  return h;
}
function comparacaoSegura_(a, b) {
  a = String(a || ''); b = String(b || '');
  var dif = a.length ^ b.length;
  for (var i = 0; i < Math.max(a.length, b.length); i++) {
    dif |= a.charCodeAt(i % Math.max(1, a.length)) ^ b.charCodeAt(i % Math.max(1, b.length));
  }
  return dif === 0;
}

function revisao_() {
  return parseInt(PropertiesService.getScriptProperties().getProperty('REVISAO') || '1', 10);
}
function subirRevisao_() {
  var r = revisao_() + 1;
  PropertiesService.getScriptProperties().setProperty('REVISAO', String(r));
  return r;
}

function log_(acao, userId, detalhe) {
  try {
    planilha_().getSheetByName('Logs').appendRow(
      [new Date().toISOString(), acao, userId || '', texto_(detalhe, 300)]);
  } catch (e) {}
}

function avisarPersonal_(personal, assunto, corpo) {
  try {
    if (!personal || personal.notifyEmail === false) return;
    var email = emailNorm_(personal.email);
    if (!email || /@difit\.app$/.test(email)) return; // conta de teste não recebe e-mail
    MailApp.sendEmail(email, '[DiFit] ' + assunto, corpo + '\n\nAbra o DiFit: https://difit.vercel.app');
  } catch (e) { /* cota de e-mail ou erro: o aviso dentro do app continua valendo */ }
}

/* ---------------- armazenamento (planilha como banco) ----------------
 * Cada linha guarda o objeto inteiro em JSON. Volume do DiFit é
 * pequeno (um personal e seus alunos), então ler as abas inteiras
 * por chamada é simples e rápido o bastante. */

function lerAba_(nome) {
  var sh = planilha_().getSheetByName(nome);
  var valores = sh.getDataRange().getValues();
  var cab = valores[0] || [];
  var linhas = [];
  for (var i = 1; i < valores.length; i++) {
    var o = { _linha: i + 1 };
    for (var j = 0; j < cab.length; j++) o[cab[j]] = valores[i][j];
    linhas.push(o);
  }
  return { sheet: sh, cabecalho: cab, linhas: linhas };
}

function gravarLinha_(aba, linha, objeto) {
  var valores = aba.cabecalho.map(function (c) {
    var v = objeto[c];
    return v === undefined || v === null ? '' : v;
  });
  aba.sheet.getRange(linha, 1, 1, valores.length).setValues([valores]);
}
function acrescentarLinha_(aba, objeto) {
  var valores = aba.cabecalho.map(function (c) {
    var v = objeto[c];
    return v === undefined || v === null ? '' : v;
  });
  aba.sheet.appendRow(valores);
  objeto._linha = aba.sheet.getLastRow();
  aba.linhas.push(objeto);
  return objeto;
}

function carregar_() {
  var usuarios = lerAba_('Usuarios');
  var dados = lerAba_('Dados');
  var porId = {}, porEmail = {};
  usuarios.linhas.forEach(function (l) {
    try { l.obj = JSON.parse(l.json || '{}'); } catch (e) { l.obj = {}; }
    porId[l.id] = l;
    porEmail[emailNorm_(l.email)] = l;
  });
  var dadosPorChave = {};
  dados.linhas.forEach(function (l) {
    try { l.obj = JSON.parse(l.json || '{}'); } catch (e) { l.obj = {}; }
    dadosPorChave[l.colecao + ':' + l.id] = l;
  });
  return { usuarios: usuarios, dados: dados, porId: porId, porEmail: porEmail, dadosPorChave: dadosPorChave };
}

function usuarioPublico_(linha) {
  var u = JSON.parse(JSON.stringify(linha.obj || {}));
  delete u.pass;
  u.id = linha.id; u.email = linha.email; u.role = linha.papel;
  if (linha.papel === 'aluno') u.personalId = linha.personalId || '';
  return u;
}

function salvarUsuario_(banco, linha) {
  linha.email = emailNorm_(linha.obj.email || linha.email);
  linha.papel = linha.obj.role || linha.papel;
  linha.personalId = linha.obj.personalId || '';
  var copia = JSON.parse(JSON.stringify(linha.obj));
  delete copia.pass;
  linha.json = JSON.stringify(copia);
  linha.ativo = linha.ativo === '' || linha.ativo === undefined ? true : linha.ativo;
  linha.atualizadoEm = agora_();
  if (linha._linha) gravarLinha_(banco.usuarios, linha._linha, linha);
  else acrescentarLinha_(banco.usuarios, linha);
  banco.porId[linha.id] = linha;
  banco.porEmail[emailNorm_(linha.email)] = linha;
}

function definirSenha_(linha, senha) {
  linha.salt = Utilities.getUuid();
  linha.hash = hashSenha_(linha.salt, senha);
}
function senhaConfere_(linha, senha) {
  if (!linha || !linha.salt || !linha.hash) return false;
  return comparacaoSegura_(hashSenha_(linha.salt, String(senha || '')), linha.hash);
}

function donoDoDado_(banco, colecao, obj) {
  /* alunoId/personalId de cada coleção, derivados com segurança. */
  var alunoId = obj.alunoId || '';
  var personalId = obj.personalId || '';
  if (colecao === 'messages') {
    var de = banco.porId[obj.from], para = banco.porId[obj.to];
    if (de && de.papel === 'aluno') { alunoId = de.id; personalId = de.personalId; }
    else if (para && para.papel === 'aluno') { alunoId = para.id; personalId = para.personalId; }
    else if (de) personalId = de.id;
  } else if (colecao === 'customExercises') {
    personalId = personalId || '';
  } else if (colecao === 'avaliacoes') {
    personalId = personalId || '';
  } else if (alunoId && banco.porId[alunoId]) {
    personalId = banco.porId[alunoId].personalId || personalId;
  }
  return { alunoId: alunoId, personalId: personalId };
}

function salvarDado_(banco, colecao, obj) {
  var chave = colecao + ':' + obj.id;
  var linha = banco.dadosPorChave[chave];
  var dono = donoDoDado_(banco, colecao, obj);
  var copia = JSON.parse(JSON.stringify(obj));
  if (colecao === 'avaliacoes') delete copia.senhaDesejada; // nunca guardar senha desejada
  if (copia.receiptCheck && copia.receiptCheck.text) {
    copia.receiptCheck.text = String(copia.receiptCheck.text).slice(0, 4000);
  }
  if (!linha) {
    linha = { colecao: colecao, id: obj.id };
    banco.dadosPorChave[chave] = linha;
  }
  linha.alunoId = dono.alunoId; linha.personalId = dono.personalId;
  linha.json = JSON.stringify(copia); linha.obj = copia;
  linha.atualizadoEm = agora_(); linha.excluido = '';
  if (linha._linha) gravarLinha_(banco.dados, linha._linha, linha);
  else acrescentarLinha_(banco.dados, linha);
  return linha;
}

function excluirDado_(banco, colecao, id) {
  var linha = banco.dadosPorChave[colecao + ':' + id];
  if (!linha || linha.excluido) return false;
  linha.excluido = 'sim'; linha.atualizadoEm = agora_();
  gravarLinha_(banco.dados, linha._linha, linha);
  return true;
}

/* ---------------- sessões ---------------- */

function criarSessao_(userId, lembrar) {
  var token = Utilities.getUuid() + Utilities.getUuid();
  var expira = agora_() + (lembrar ? SESSAO_DIAS_LEMBRAR * 864e5 : SESSAO_HORAS * 36e5);
  var aba = lerAba_('Sessoes');
  acrescentarLinha_(aba, {
    tokenHash: hashTexto_(token), userId: userId,
    expiraEm: expira, criadoEm: agora_()
  });
  return token;
}

function usuarioDaSessao_(banco, token) {
  if (!token) return null;
  var aba = lerAba_('Sessoes');
  var th = hashTexto_(String(token));
  for (var i = 0; i < aba.linhas.length; i++) {
    var s = aba.linhas[i];
    if (s.tokenHash === th && Number(s.expiraEm) > agora_()) {
      var u = banco.porId[s.userId];
      return u && u.ativo !== false && u.ativo !== 'false' ? u : null;
    }
  }
  return null;
}

function encerrarSessao_(token) {
  if (!token) return;
  var aba = lerAba_('Sessoes');
  var th = hashTexto_(String(token));
  aba.linhas.forEach(function (s) {
    if (s.tokenHash === th) { s.expiraEm = 0; gravarLinha_(aba, s._linha, s); }
  });
}

function derrubarSessoesDoUsuario_(userId, excetoToken) {
  var aba = lerAba_('Sessoes');
  var th = excetoToken ? hashTexto_(String(excetoToken)) : '';
  aba.linhas.forEach(function (s) {
    if (s.userId === userId && s.tokenHash !== th && Number(s.expiraEm) > 0) {
      s.expiraEm = 0; gravarLinha_(aba, s._linha, s);
    }
  });
}

/* ---------------- estado visível para cada perfil ---------------- */

function estadoPara_(banco, eu) {
  var users = [], estado = {
    users: users, workouts: [], history: [], measures: [], messages: [],
    charges: [], customExercises: [], avaliacoes: []
  };
  var meusAlunos = {};
  if (eu.papel === 'personal') {
    users.push(usuarioPublico_(eu));
    banco.usuarios.linhas.forEach(function (l) {
      if (l.papel === 'aluno' && l.personalId === eu.id && l.ativo !== false && l.ativo !== 'false') {
        users.push(usuarioPublico_(l)); meusAlunos[l.id] = true;
      }
    });
  } else {
    users.push(usuarioPublico_(eu));
    var personal = banco.porId[eu.personalId];
    if (personal) users.push(usuarioPublico_(personal));
    meusAlunos[eu.id] = true;
  }
  banco.dados.linhas.forEach(function (l) {
    if (l.excluido) return;
    var visivel = false;
    if (eu.papel === 'personal') {
      visivel = l.personalId === eu.id || meusAlunos[l.alunoId] ||
        (l.colecao === 'avaliacoes' && !l.personalId);
    } else {
      visivel = l.alunoId === eu.id ||
        (l.colecao === 'customExercises' && l.personalId === eu.personalId) ||
        (l.colecao === 'messages' && (l.obj.from === eu.id || l.obj.to === eu.id));
    }
    if (visivel && estado[l.colecao]) estado[l.colecao].push(l.obj);
  });
  return estado;
}

function respostaEstado_(banco, eu, extra) {
  var r = { ok: true, revision: revisao_(), user: usuarioPublico_(eu), state: estadoPara_(banco, eu) };
  if (extra) Object.keys(extra).forEach(function (k) { r[k] = extra[k]; });
  return r;
}

/* ---------------- permissões da sincronização ----------------
 * O app envia operações (criar/editar/excluir) do que mudou no
 * aparelho. O servidor confere cada uma: personal só mexe nos
 * próprios alunos e dados deles; aluno só mexe no próprio, e nunca
 * se desbloqueia, muda mensalidade ou apaga cobrança. */

function alunoMeu_(banco, eu, alunoId) {
  var a = banco.porId[alunoId];
  return !!(a && a.papel === 'aluno' && a.personalId === eu.id);
}

function validarCobrancaPagaPeloAluno_(banco, eu, nova, antiga) {
  /* Liberação automática: o aluno só baixa a própria cobrança se a
     leitura do comprovante conferir de verdade (valor, destino,
     data no período, sem reuso). Senão, volta para "aguardando". */
  var personal = banco.porId[eu.personalId];
  var check = nova.receiptCheck || {};
  var checks = check.checks || {};
  var ok = personal && personal.obj.autoApprove !== false &&
    nova.receipt && (nova.receipt.driveId || nova.receipt.id) &&
    checks.valor === true && checks.destino === true &&
    checks.data === true && checks.reuso === true &&
    Number(check.value) >= Number(nova.value) - 0.005;
  if (ok && (check.e2e || (nova.receipt && nova.receipt.hash))) {
    /* reuso: mesmo ID/hash não baixa duas cobranças */
    banco.dados.linhas.forEach(function (l) {
      if (l.colecao !== 'charges' || l.excluido || l.id === nova.id) return;
      var c = l.obj;
      if (c.status !== 'pago' || !c.receiptCheck) return;
      if (check.e2e && c.receiptCheck.e2e === check.e2e) ok = false;
      if (nova.receipt.hash && c.receipt && c.receipt.hash === nova.receipt.hash) ok = false;
    });
  }
  if (!ok) {
    nova.status = 'aguardando'; nova.paid = false;
    if (nova.receiptCheck) nova.receiptCheck.autoApproved = false;
  }
  return ok;
}

function aplicarOperacao_(banco, eu, op) {
  var colecao = op.colecao, id = String(op.id || ''), dados = op.dados || {};
  if (!id) return 'sem id';
  if (colecao === 'users') return aplicarUsuario_(banco, eu, op, id, dados);
  if (COLECOES.indexOf(colecao) < 0) return 'coleção desconhecida';

  var existente = banco.dadosPorChave[colecao + ':' + id];
  var antigo = existente && !existente.excluido ? existente.obj : null;

  if (op.acao === 'delete') {
    if (eu.papel !== 'personal') return 'aluno não exclui';
    if (!antigo) return null; // já não existe: ok
    if (colecao === 'avaliacoes') {
      if (antigo.personalId && antigo.personalId !== eu.id) return 'solicitação de outro personal';
    } else if (colecao === 'customExercises') {
      if (antigo.personalId !== eu.id) return 'exercício de outro personal';
    } else if (!alunoMeu_(banco, eu, antigo.alunoId) &&
               !(colecao === 'messages' && (antigo.from === eu.id || alunoMeu_(banco, eu, antigo.to)))) {
      return 'dado de aluno de outro personal';
    }
    excluirDado_(banco, colecao, id);
    return null;
  }

  /* upsert */
  dados.id = id;
  if (eu.papel === 'personal') {
    if (colecao === 'avaliacoes') {
      if (antigo && antigo.personalId && antigo.personalId !== eu.id) return 'solicitação de outro personal';
      dados.personalId = eu.id; // aprovar/recusar assume a solicitação
    } else if (colecao === 'customExercises') {
      if (antigo && antigo.personalId && antigo.personalId !== eu.id) return 'exercício de outro personal';
      dados.personalId = eu.id;
    } else if (colecao === 'messages') {
      if (antigo) return null; // mensagem não se edita
      if (dados.from !== eu.id || !alunoMeu_(banco, eu, dados.to)) return 'mensagem fora dos seus alunos';
    } else {
      if (!alunoMeu_(banco, eu, dados.alunoId)) return 'aluno não é seu';
      if (colecao === 'workouts') dados.personalId = eu.id;
    }
  } else { /* aluno */
    if (eu.obj.blocked && ['history', 'measures'].indexOf(colecao) >= 0) return 'acesso bloqueado';
    if (colecao === 'workouts' || colecao === 'customExercises' || colecao === 'avaliacoes') {
      return 'aluno não altera isto';
    }
    if (colecao === 'messages') {
      if (antigo) return null;
      if (dados.from !== eu.id || dados.to !== eu.personalId) return 'mensagem só para o seu personal';
    } else if (colecao === 'charges') {
      if (!antigo || antigo.alunoId !== eu.id) return 'cobrança não é sua';
      /* aluno só anexa comprovante/leitura e pede baixa; valor,
         vencimento e descrição continuam os do personal */
      var mesclada = JSON.parse(JSON.stringify(antigo));
      ['receipt', 'receiptCheck', 'status', 'paid', 'paidAt', 'method', 'accessUntil', 'rejectReason']
        .forEach(function (k) { if (dados[k] !== undefined) mesclada[k] = dados[k]; });
      if (mesclada.receipt && antigo.receipt && !mesclada.receipt.driveId &&
          antigo.receipt.driveId &&
          (mesclada.receipt.hash === antigo.receipt.hash || mesclada.receipt.id === antigo.receipt.id)) {
        mesclada.receipt.driveId = antigo.receipt.driveId;
        mesclada.receipt.driveUrl = antigo.receipt.driveUrl;
        mesclada.receipt.drivePath = antigo.receipt.drivePath;
      }
      if (mesclada.status === 'pago' && antigo.status !== 'pago') {
        validarCobrancaPagaPeloAluno_(banco, eu, mesclada, antigo);
        if (mesclada.status === 'pago') {
          var a = banco.porId[eu.id];
          if (a && mesclada.accessUntil) { a.obj.accessUntil = mesclada.accessUntil; salvarUsuario_(banco, a); }
          avisarPersonal_(banco.porId[eu.personalId] && banco.porId[eu.personalId].obj,
            'Pagamento reconhecido: ' + eu.obj.name,
            'O comprovante de ' + eu.obj.name + ' (' + mesclada.desc + ') foi reconhecido e a cobrança baixada. Confira no seu banco quando puder — é leitura do comprovante, sem consulta bancária.');
        }
      } else if (mesclada.status !== 'pago') {
        mesclada.paid = false;
        if (['aguardando', 'pendente'].indexOf(mesclada.status) < 0) mesclada.status = 'aguardando';
      }
      salvarDado_(banco, colecao, mesclada);
      return null;
    } else {
      if (dados.alunoId !== eu.id) return 'dado não é seu';
      if (antigo && antigo.alunoId !== eu.id) return 'dado não é seu';
    }
  }
  salvarDado_(banco, colecao, dados);
  return null;
}

function aplicarUsuario_(banco, eu, op, id, dados) {
  var existente = banco.porId[id];
  if (op.acao === 'delete') {
    if (eu.papel !== 'personal' || !existente || !alunoMeu_(banco, eu, id)) {
      return 'só o personal exclui o próprio aluno';
    }
    existente.ativo = false;
    salvarUsuario_(banco, existente);
    derrubarSessoesDoUsuario_(id);
    banco.dados.linhas.forEach(function (l) {
      if (!l.excluido && l.alunoId === id) excluirDado_(banco, l.colecao, l.id);
    });
    log_('excluir-aluno', eu.id, existente.email);
    return null;
  }
  var senhaNova = dados.pass ? String(dados.pass) : '';
  var obj = JSON.parse(JSON.stringify(dados));
  delete obj.pass;
  obj.id = id;

  if (!existente) {
    /* personal cadastra aluno novo */
    if (eu.papel !== 'personal') return 'aluno não cadastra conta';
    if (obj.role !== 'aluno' || obj.personalId !== eu.id) return 'cadastro inválido';
    if (!emailNorm_(obj.email) || emailNorm_(obj.email).indexOf('@') < 0) return 'e-mail inválido';
    if (banco.porEmail[emailNorm_(obj.email)]) return 'este e-mail já tem conta';
    if (senhaNova.length < 6) return 'defina a senha inicial com 6+ letras';
    var linha = { id: id, email: emailNorm_(obj.email), papel: 'aluno', personalId: eu.id, obj: obj, ativo: true };
    definirSenha_(linha, senhaNova);
    salvarUsuario_(banco, linha);
    log_('criar-aluno', eu.id, linha.email);
    return null;
  }

  var ehEu = id === eu.id;
  var ehMeuAluno = eu.papel === 'personal' && alunoMeu_(banco, eu, id);
  if (!ehEu && !ehMeuAluno) return 'usuário fora do seu alcance';
  if (obj.role !== existente.papel) return 'perfil não muda';
  if (existente.papel === 'aluno' && obj.personalId !== existente.personalId) return 'personal não muda';

  if (ehEu && eu.papel === 'aluno') {
    /* aluno edita só os próprios dados simples */
    ['name', 'whats', 'goal'].forEach(function (k) {
      if (obj[k] !== undefined) existente.obj[k] = obj[k];
    });
    if (senhaNova) return 'troque a senha em Minha senha';
  } else {
    var emailNovo = emailNorm_(obj.email || existente.email);
    var donoEmail = banco.porEmail[emailNovo];
    if (donoEmail && donoEmail.id !== id) return 'este e-mail já tem conta';
    var preservados = { passRequestAt: existente.obj.passRequestAt };
    existente.obj = obj;
    if (ehEu && senhaNova) return 'troque a senha em Minha senha';
    if (ehMeuAluno && senhaNova) {
      if (senhaNova.length < 6) return 'senha com 6+ letras';
      definirSenha_(existente, senhaNova);
      existente.obj.passRequestAt = 0;
      derrubarSessoesDoUsuario_(id);
      log_('redefinir-senha-aluno', eu.id, existente.email);
    } else if (preservados.passRequestAt && !obj.passRequestAt) {
      /* não apagar pedido de senha sem redefinir */
      if (!(ehMeuAluno && senhaNova)) existente.obj.passRequestAt = preservados.passRequestAt;
    }
  }
  salvarUsuario_(banco, existente);
  return null;
}

/* ---------------- ações públicas ---------------- */

function primeiroPersonal_(banco) {
  var personais = banco.usuarios.linhas.filter(function (l) {
    return l.papel === 'personal' && l.ativo !== false && l.ativo !== 'false';
  });
  /* a primeira conta personal criada é a dona do DiFit: avaliações
     sem convite vão para ela */
  return personais.length ? personais[0] : null;
}

function acaoLogin_(banco, dados) {
  var email = emailNorm_(dados.email);
  var cache = CacheService.getScriptCache();
  var chave = 'login-' + hashTexto_(email).slice(0, 24);
  var tentativas = parseInt(cache.get(chave) || '0', 10);
  if (tentativas >= 10) return { ok: false, erro: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' };
  var u = banco.porEmail[email];
  if (!u || u.ativo === false || u.ativo === 'false' || !senhaConfere_(u, dados.pass)) {
    cache.put(chave, String(tentativas + 1), 900);
    return { ok: false, erro: 'E-mail ou senha incorretos' };
  }
  cache.remove(chave);
  var token = criarSessao_(u.id, !!dados.lembrar);
  return respostaEstado_(banco, u, { token: token });
}

function acaoCadastrar_(banco, dados) {
  var email = emailNorm_(dados.email), senha = String(dados.pass || '');
  var nome = texto_(dados.name, 120).trim();
  if (!nome || email.indexOf('@') < 0 || senha.length < 6) {
    return { ok: false, erro: 'Preencha nome, e-mail válido e senha com 6+ letras' };
  }
  if (banco.porEmail[email]) return { ok: false, erro: 'Este e-mail já tem conta' };
  var convite = dados.convite ? banco.porId[dados.convite] : null;
  var papel = convite && convite.papel === 'personal' ? 'aluno' : 'personal';
  var obj = {
    id: uid_(), name: nome, email: email, role: papel,
    whats: texto_(dados.whats, 40), personalId: papel === 'aluno' ? convite.id : ''
  };
  if (papel === 'personal') {
    obj.pixKey = ''; obj.pixName = nome; obj.pixCity = ''; obj.autoApprove = true;
  } else {
    obj.blocked = false; obj.monthlyValue = 0; obj.dueDay = 10; obj.goal = '';
  }
  var linha = { id: obj.id, email: email, papel: papel, personalId: obj.personalId, obj: obj, ativo: true };
  definirSenha_(linha, senha);
  salvarUsuario_(banco, linha);
  subirRevisao_();
  log_('cadastrar', linha.id, email + ' (' + papel + ')');
  var token = criarSessao_(linha.id, !!dados.lembrar);
  return respostaEstado_(banco, linha, { token: token });
}

function acaoSolicitarSenha_(banco, dados) {
  /* Resposta sempre genérica (não revela se o e-mail existe). */
  var u = banco.porEmail[emailNorm_(dados.email)];
  if (u && u.papel === 'aluno' && u.ativo !== false && u.ativo !== 'false') {
    u.obj.passRequestAt = agora_();
    salvarUsuario_(banco, u);
    var msg = {
      id: uid_(), from: u.id, to: u.personalId,
      text: '🔑 Esqueci minha senha do DiFit. Pode redefinir e me passar a nova, por favor?',
      at: agora_()
    };
    salvarDado_(banco, 'messages', msg);
    subirRevisao_();
    var personal = banco.porId[u.personalId];
    avisarPersonal_(personal && personal.obj, 'Pedido de nova senha: ' + u.obj.name,
      u.obj.name + ' esqueceu a senha do DiFit e pediu uma nova pelo aplicativo. Redefina no painel (Meus alunos) e passe a nova para ele(a).');
    log_('solicitar-senha', u.id, u.email);
  }
  return { ok: true, mensagem: 'Se o e-mail tiver conta de aluno, o pedido chegou ao personal.' };
}

function acaoEnviarAvaliacao_(banco, dados) {
  var nome = texto_(dados.nome, 120).trim();
  var email = emailNorm_(dados.email);
  var whats = texto_(dados.whats, 40);
  if (!nome || whats.replace(/\D/g, '').length < 10 || email.indexOf('@') < 0) {
    return { ok: false, erro: 'Preencha nome, WhatsApp e e-mail válido' };
  }
  if (banco.porEmail[email]) return { ok: false, erro: 'Esse e-mail já tem conta no DiFit. Entre ou use Esqueci minha senha.' };
  var personal = null;
  if (dados.personalId && banco.porId[dados.personalId] &&
      banco.porId[dados.personalId].papel === 'personal') {
    personal = banco.porId[dados.personalId];
  } else personal = primeiroPersonal_(banco);
  var avaliacao = {
    id: uid_(), nome: nome, whats: whats, email: email,
    idade: texto_(dados.idade, 10), peso: dados.peso || '', altura: dados.altura || '',
    objetivo: texto_(dados.objetivo, 120), nivel: texto_(dados.nivel, 60),
    lesoes: texto_(dados.lesoes, 500),
    dias: Array.isArray(dados.dias) ? dados.dias.slice(0, 7) : [],
    horario: texto_(dados.horario, 80), obs: texto_(dados.obs, 500),
    personalId: personal ? personal.id : '', status: 'pendente', createdAt: agora_()
  };
  /* a senha desejada NÃO é guardada: o personal define a inicial
     ao aprovar e envia ao aluno (mais seguro) */
  var existente = null;
  banco.dados.linhas.forEach(function (l) {
    if (l.colecao === 'avaliacoes' && !l.excluido && l.obj.email === email && l.obj.status === 'pendente') {
      existente = l;
    }
  });
  if (existente) { avaliacao.id = existente.id; avaliacao.createdAt = existente.obj.createdAt || avaliacao.createdAt; }
  salvarDado_(banco, 'avaliacoes', avaliacao);
  subirRevisao_();
  avisarPersonal_(personal && personal.obj, 'Nova avaliação inicial: ' + nome,
    nome + ' quer começar no DiFit e enviou a avaliação inicial.\n' +
    'WhatsApp: ' + whats + '\nE-mail: ' + email +
    (avaliacao.objetivo ? '\nObjetivo: ' + avaliacao.objetivo : '') +
    '\nAprove no aplicativo (Solicitações) para criar o acesso e enviar a senha inicial.');
  log_('avaliacao', '', email);
  return { ok: true, mensagem: 'Avaliação enviada ao personal.' };
}

/* ---------------- comprovantes no Drive ---------------- */

function acaoEnviarComprovante_(banco, eu, dados) {
  var linha = banco.dadosPorChave['charges:' + dados.chargeId];
  if (!linha || linha.excluido) return { ok: false, erro: 'Cobrança não encontrada' };
  var cobranca = linha.obj;
  var pode = (eu.papel === 'aluno' && cobranca.alunoId === eu.id) ||
             (eu.papel === 'personal' && alunoMeu_(banco, eu, cobranca.alunoId));
  if (!pode) return { ok: false, erro: 'Cobrança fora do seu alcance' };
  var base64 = String(dados.base64 || '');
  var bytes = Utilities.base64Decode(base64);
  if (!bytes.length) return { ok: false, erro: 'Arquivo vazio' };
  if (bytes.length > COMPROVANTE_MAX_BYTES) return { ok: false, erro: 'Arquivo muito grande (máximo 10 MB)' };
  var tipo = texto_(dados.tipo, 80) || 'application/octet-stream';
  if (!/^(image\/|application\/pdf)/.test(tipo)) return { ok: false, erro: 'Envie imagem ou PDF' };

  var aluno = banco.porId[cobranca.alunoId];
  var periodo = texto_(dados.periodo, 7) || String(cobranca.due || '').slice(0, 7) || 'sem-periodo';
  var nomeArquivo = texto_(dados.nomeArquivo, 160).replace(/[\\/:*?"<>|]/g, '-') || 'comprovante';
  var pastaAluno = subpasta_(pastaComprovantes_(), aluno ? aluno.obj.name : 'Aluno');
  var pastaPeriodo = subpasta_(pastaAluno, periodo);
  var blob = Utilities.newBlob(bytes, tipo, nomeArquivo);
  var arquivo = pastaPeriodo.createFile(blob);

  if (cobranca.receipt && cobranca.receipt.driveId && cobranca.receipt.driveId !== arquivo.getId()) {
    try { DriveApp.getFileById(cobranca.receipt.driveId).setTrashed(true); } catch (e) {}
  }
  cobranca.receipt = cobranca.receipt || {};
  cobranca.receipt.driveId = arquivo.getId();
  cobranca.receipt.driveUrl = arquivo.getUrl();
  cobranca.receipt.drivePath = PASTA_COMPROVANTES + '/' + (aluno ? aluno.obj.name : 'Aluno') +
    '/' + periodo + '/' + nomeArquivo;
  cobranca.receipt.name = cobranca.receipt.name || nomeArquivo;
  cobranca.receipt.type = tipo;
  cobranca.receipt.size = bytes.length;
  salvarDado_(banco, 'charges', cobranca);
  subirRevisao_();
  log_('comprovante-drive', eu.id, cobranca.receipt.drivePath);
  return { ok: true, revision: revisao_(), charge: cobranca };
}

function acaoBaixarComprovante_(banco, eu, dados) {
  var linha = banco.dadosPorChave['charges:' + dados.chargeId];
  if (!linha || linha.excluido) return { ok: false, erro: 'Cobrança não encontrada' };
  var cobranca = linha.obj;
  var pode = (eu.papel === 'aluno' && cobranca.alunoId === eu.id) ||
             (eu.papel === 'personal' && alunoMeu_(banco, eu, cobranca.alunoId));
  if (!pode) return { ok: false, erro: 'Comprovante fora do seu alcance' };
  if (!cobranca.receipt || !cobranca.receipt.driveId) {
    return { ok: false, erro: 'Comprovante ainda não está no Drive' };
  }
  var arquivo = DriveApp.getFileById(cobranca.receipt.driveId);
  var blob = arquivo.getBlob();
  var bytes = blob.getBytes();
  if (bytes.length > COMPROVANTE_MAX_BYTES) return { ok: false, erro: 'Arquivo muito grande para baixar pelo app' };
  return {
    ok: true, nome: arquivo.getName(), tipo: blob.getContentType(),
    base64: Utilities.base64Encode(bytes)
  };
}

/* ---------------- migração dos dados locais ----------------
 * O personal envia o banco que estava só no aparelho dele. Alunos
 * são criados com a senha que já tinham (guardada como hash),
 * treinos/cobranças/etc. são remapeados. Rodar de novo não duplica:
 * e-mail já existente é reaproveitado e dado com mesmo id é
 * atualizado. Contas de teste (@difit.app) não migram. */

function acaoMigrar_(banco, eu, dados) {
  if (eu.papel !== 'personal') return { ok: false, erro: 'Só o personal migra os dados' };
  var local = dados.db || {};
  var relatorio = { alunosCriados: 0, alunosReaproveitados: 0, ignorados: [], dados: 0 };
  var mapaIds = {};
  (local.users || []).forEach(function (u) {
    if (!u || !u.email) return;
    var email = emailNorm_(u.email);
    if (/@difit\.app$/.test(email)) { relatorio.ignorados.push(email + ' (teste)'); return; }
    if (u.role === 'personal') {
      if (email === emailNorm_(eu.email)) {
        mapaIds[u.id] = eu.id;
        ['pixKey', 'pixName', 'pixCity', 'whats'].forEach(function (k) {
          if (u[k] && !eu.obj[k]) eu.obj[k] = u[k];
        });
        if (u.autoApprove !== undefined) eu.obj.autoApprove = u.autoApprove;
        salvarUsuario_(banco, eu);
      } else relatorio.ignorados.push(email + ' (outro personal)');
      return;
    }
    var existente = banco.porEmail[email];
    if (existente) {
      if (existente.papel === 'aluno' && existente.personalId === eu.id) {
        mapaIds[u.id] = existente.id; relatorio.alunosReaproveitados++;
      } else relatorio.ignorados.push(email + ' (já tem conta)');
      return;
    }
    var obj = JSON.parse(JSON.stringify(u));
    delete obj.pass;
    obj.id = banco.porId[u.id] ? uid_() : u.id;
    obj.role = 'aluno'; obj.personalId = eu.id; obj.email = email;
    var linha = { id: obj.id, email: email, papel: 'aluno', personalId: eu.id, obj: obj, ativo: true };
    definirSenha_(linha, String(u.pass || '').length >= 6 ? String(u.pass) : 'difit123');
    salvarUsuario_(banco, linha);
    mapaIds[u.id] = obj.id;
    relatorio.alunosCriados++;
  });
  var remapear = function (obj) {
    var copia = JSON.parse(JSON.stringify(obj));
    ['alunoId', 'personalId', 'from', 'to'].forEach(function (k) {
      if (copia[k] && mapaIds[copia[k]]) copia[k] = mapaIds[copia[k]];
    });
    return copia;
  };
  COLECOES.forEach(function (colecao) {
    (local[colecao] || []).forEach(function (item) {
      if (!item || !item.id) return;
      var copia = remapear(item);
      if (colecao === 'customExercises') copia.personalId = eu.id;
      if (colecao === 'avaliacoes' && !copia.personalId) copia.personalId = eu.id;
      if (colecao !== 'customExercises' && colecao !== 'avaliacoes' &&
          copia.alunoId && !alunoMeu_(banco, eu, copia.alunoId) &&
          !(colecao === 'messages' && (copia.from === eu.id || copia.to === eu.id))) return;
      salvarDado_(banco, colecao, copia);
      relatorio.dados++;
    });
  });
  subirRevisao_();
  log_('migrar', eu.id, JSON.stringify(relatorio).slice(0, 300));
  return respostaEstado_(banco, eu, { relatorio: relatorio });
}

/* ---------------- entrada HTTP ---------------- */

function responder_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return responder_({ ok: true, app: 'DiFit', revision: revisao_() });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var corpo = {};
    try { corpo = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
    var acao = corpo.action || '';
    var dados = corpo.data || {};
    var banco = carregar_();

    if (acao === 'saude') return responder_({ ok: true, app: 'DiFit', revision: revisao_() });
    if (acao === 'login') return responder_(acaoLogin_(banco, dados));
    if (acao === 'cadastrar') return responder_(acaoCadastrar_(banco, dados));
    if (acao === 'solicitarSenha') return responder_(acaoSolicitarSenha_(banco, dados));
    if (acao === 'enviarAvaliacao') return responder_(acaoEnviarAvaliacao_(banco, dados));

    var eu = usuarioDaSessao_(banco, corpo.token);
    if (!eu) return responder_({ ok: false, erro: 'Sessão expirada. Entre de novo.', sessaoExpirada: true });

    if (acao === 'sair') { encerrarSessao_(corpo.token); return responder_({ ok: true }); }
    if (acao === 'estado') return responder_(respostaEstado_(banco, eu));
    if (acao === 'sincronizar') {
      var ops = Array.isArray(dados.ops) ? dados.ops.slice(0, 500) : [];
      var recusadas = [], aplicadas = 0;
      ops.forEach(function (op) {
        var motivo = aplicarOperacao_(banco, eu, op || {});
        if (motivo) recusadas.push({ colecao: op.colecao, id: op.id, motivo: motivo });
        else aplicadas++;
      });
      if (aplicadas) subirRevisao_();
      return responder_(respostaEstado_(banco, eu, { aplicadas: aplicadas, recusadas: recusadas }));
    }
    if (acao === 'trocarSenha') {
      if (!senhaConfere_(eu, dados.atual)) return responder_({ ok: false, erro: 'Senha atual incorreta' });
      if (String(dados.nova || '').length < 6) return responder_({ ok: false, erro: 'Nova senha com 6+ letras' });
      definirSenha_(eu, String(dados.nova));
      eu.obj.passRequestAt = 0;
      salvarUsuario_(banco, eu);
      derrubarSessoesDoUsuario_(eu.id, corpo.token);
      subirRevisao_();
      return responder_({ ok: true, revision: revisao_() });
    }
    if (acao === 'enviarComprovante') return responder_(acaoEnviarComprovante_(banco, eu, dados));
    if (acao === 'baixarComprovante') return responder_(acaoBaixarComprovante_(banco, eu, dados));
    if (acao === 'migrar') return responder_(acaoMigrar_(banco, eu, dados));
    return responder_({ ok: false, erro: 'Ação desconhecida: ' + acao });
  } catch (err) {
    return responder_({ ok: false, erro: 'Erro no servidor DiFit: ' + (err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}
