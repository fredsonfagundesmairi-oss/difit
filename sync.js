'use strict';
/* DiFit — núcleo de sincronização (puro, testável fora do navegador).
   O app continua funcionando local/offline; quando há servidor
   (Apps Script), cada save() gera operações do que mudou em relação
   ao último estado confirmado pelo servidor, e o estado que volta
   do servidor é a verdade — sem apagar edições locais ainda não
   enviadas. Senha só viaja quando foi criada/alterada neste
   aparelho; o servidor guarda hash+salt e nunca devolve senha. */
(function (global) {
  const COLECOES = ['users', 'workouts', 'history', 'measures', 'messages',
    'charges', 'customExercises', 'avaliacoes'];
  const MARCA_SENHA = '•senha-no-servidor•';

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* Cópia comparável de um item: senha desejada nunca sai do aparelho
     na avaliação; texto OCR gigante é cortado igual ao servidor. */
  function comparavel(colecao, item) {
    const c = clone(item || {});
    if (colecao === 'avaliacoes') delete c.senhaDesejada;
    if (c.receiptCheck && c.receiptCheck.text) {
      c.receiptCheck.text = String(c.receiptCheck.text).slice(0, 4000);
    }
    return c;
  }

  function snapshot(db) {
    const snap = {};
    for (const colecao of COLECOES) {
      snap[colecao] = {};
      for (const item of (db && db[colecao]) || []) {
        if (!item || !item.id) continue;
        const c = comparavel(colecao, item);
        if (colecao === 'users' && c.pass) c.pass = MARCA_SENHA;
        snap[colecao][item.id] = JSON.stringify(c);
      }
    }
    return snap;
  }

  /* Operações para levar o servidor de `snap` até `db`. */
  function diff(db, snap) {
    const ops = [];
    for (const colecao of COLECOES) {
      const antes = (snap && snap[colecao]) || {};
      const agora = {};
      for (const item of (db && db[colecao]) || []) {
        if (!item || !item.id) continue;
        agora[item.id] = item;
        const c = comparavel(colecao, item);
        const comparacao = clone(c);
        if (colecao === 'users' && comparacao.pass) comparacao.pass = MARCA_SENHA;
        const senhaReal = colecao === 'users' && c.pass && c.pass !== MARCA_SENHA;
        if (antes[item.id] !== JSON.stringify(comparacao) || senhaReal) {
          /* senha real neste aparelho = criada/alterada aqui: vai uma
             vez; depois da confirmação o app troca pela marca */
          if (colecao === 'users' && !senhaReal) delete c.pass;
          ops.push({ colecao, id: item.id, acao: 'upsert', dados: c });
        }
      }
      for (const id of Object.keys(antes)) {
        if (!agora[id]) ops.push({ colecao, id, acao: 'delete' });
      }
    }
    return ops;
  }

  /* Aplica o estado do servidor sem perder edições locais pendentes:
     itens com operação pendente (em relação ao snapshot antigo)
     continuam como estão neste aparelho até o servidor confirmar. */
  function mesclarEstado(dbLocal, estadoServidor, snapAntigo, excluir) {
    const excluidas = new Set(excluir || []);
    /* Sem snapshot anterior (primeira sincronização deste aparelho):
       vale o servidor, preservando só criações/edições locais que
       ainda não estão lá — nunca exclusões. */
    const pendentes = (snapAntigo ? diff(dbLocal, snapAntigo)
      : diff(dbLocal, snapshot(estadoServidor)).filter(op => op.acao === 'upsert'))
      .filter(op => !excluidas.has(op.colecao + ':' + op.id));
    const novo = {};
    for (const colecao of COLECOES) novo[colecao] = clone((estadoServidor && estadoServidor[colecao]) || []);
    const porChave = {};
    for (const colecao of COLECOES) {
      porChave[colecao] = {};
      novo[colecao].forEach((item, i) => { porChave[colecao][item.id] = i; });
    }
    for (const op of pendentes) {
      const idx = porChave[op.colecao][op.id];
      if (op.acao === 'delete') {
        if (idx !== undefined) { novo[op.colecao].splice(idx, 1); porChave[op.colecao] = {}; novo[op.colecao].forEach((item, i) => { porChave[op.colecao][item.id] = i; }); }
      } else {
        const local = ((dbLocal && dbLocal[op.colecao]) || []).find(x => x.id === op.id);
        if (!local) continue;
        if (idx !== undefined) novo[op.colecao][idx] = clone(local);
        else novo[op.colecao].push(clone(local));
      }
    }
    return { db: novo, pendentes: pendentes.length };
  }

  const api = { COLECOES, MARCA_SENHA, clone, comparavel, snapshot, diff, mesclarEstado };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.DiFitSync = api;
})(typeof window !== 'undefined' ? window : globalThis);
