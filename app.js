'use strict';
/* DiFit — personal administrador + alunos. Com o servidor ligado
   (BACKEND_URL abaixo, Apps Script + planilha no Drive do dono),
   personal e alunos compartilham tudo entre aparelhos; sem ele,
   ou sem internet, o app continua funcionando neste aparelho e
   sincroniza quando a conexão voltar.

   REGRA DE ATUALIZAÇÃO (pedido do Fredson, vale para TODA versão nova):
   1) subir APP_VERSION, o cache do sw.js (difit-vN), o ?v=N e o
      version.json juntos (é ele que o app confere, sem cache, ao
      abrir/voltar para saber se há versão nova publicada);
   2) preencher NOVIDADES_ATUALIZACAO com o que mudou, em tópicos curtos;
   3) o app força a atualização sozinho ao abrir/voltar (verificador de
      versão + service worker novo assume e a página recarrega) e mostra
      a telinha de novidades uma vez por versão. Nunca publicar versão
      nova sem os tópicos e sem subir o version.json. */
const APP_VERSION='35';
const NOVIDADES_ATUALIZACAO=[
 'Arte do Instagram com seleção de estilo: foto cheia, foto com faixa, fundo escuro ou fundo claro — e dá para usar foto da galeria ou tirar foto na hora como fundo da arte.',
 'Correção: as animações dos exercícios agora se movem em looping automático na lista e na tela ampliada, igual a GIF — antes podiam ficar paradas em alguns aparelhos.',
 'Todos os exercícios agora têm movimento na lista: quem ainda não tem vídeo da Diana mostra animação ilustrada em looping; toque para ver maior. Os vídeos da Diana vão substituindo as animações aos poucos.',
 'Busca de exercícios por Grupos musculares e Categorias, em dois seletores lado a lado que combinam entre si — Peito, Dorsal, Bíceps, Tríceps, Inferiores, Ombros, Abdômen e Antebraço; Musculação, Aeróbico, Funcional, Alongamento, Em casa, Mobilidade, Elástico, MAT Pilates e Laboral.',
 'Biblioteca bem maior: novos exercícios de Alongamento, Mobilidade, MAT Pilates, Laboral, Elástico, Funcional, Aeróbico e Em casa, em máquinas e livres, para montar fichas mais completas.',
 'Novos vídeos de Cardio com a Diana — esteira inclinada, bicicleta ergométrica, elíptico e remo — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'Novos vídeos de Glúteos com a Diana — elevação pélvica e cadeira abdutora — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'Novos vídeos de Abdômen com a Diana — prancha, abdominal supra e elevação de pernas — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'Novos vídeos de Tríceps com a Diana — tríceps na polia, tríceps testa e mergulho no banco — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'Novos vídeos com a Diana — Ombros (desenvolvimento, elevação lateral e elevação frontal), Bíceps (rosca direta, alternada e martelo) e agachamento sumô refeito mostrando o posicionamento do corpo — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'Novos vídeos com a Diana — stiff, agachamento sumô e levantamento terra sumô — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'Novos vídeos de Pernas com a Diana — leg press 45°, cadeira extensora, mesa flexora, afundo com halteres e panturrilha — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'Biblioteca de exercícios bem maior: muitas variações novas em todos os grupos musculares para montar fichas mais completas.',
 'Novos vídeos de Costas com a Diana — puxada frontal, remada curvada, remada baixa e levantamento terra — visíveis de cara na lista de exercícios; toque para assistir maior.',
 'O Agachamento livre também ganhou o vídeo da Diana, visível de cara na lista de exercícios — toque para assistir maior.',
 'Os exercícios de Peito agora mostram o vídeo da Diana direto na lista, substituindo as animações antigas — toque para assistir em tela maior.',
 'Novos vídeos dos exercícios de Peito com a personagem da personal Diana, logo do DiFit na blusa e músculos trabalhados em destaque: toque no exercício para assistir.',
 'A opção de testar foi retirada da tela de entrada — agora é só entrar com sua conta ou iniciar uma avaliação.',
 'Nova logo do DiFit — o D com a silhueta laranja — na entrada, na barra superior, no ícone do aplicativo e nas artes de conquista e do Instagram.',
 'A logo se adapta ao tema: D branco no escuro, D preto no claro. Todo o resto continua como estava.',
 'Ao adicionar um exercício à ficha, o personal já define séries, repetições, carga (kg), descanso e observação — e pode editar depois na ficha.',
 'Na execução, o aluno registra em cada série as repetições feitas e a carga usada; isso alimenta o progresso e o levantamento do Instagram.',
 'Novo: postar o treino no Instagram direto do DiFit — arte pronta com o levantamento do treino, frase motivacional e legenda para copiar, em 2 toques.',
 'Agora o DiFit funciona entre aparelhos: treino que o personal monta aparece no celular do aluno, e o que o aluno faz aparece para o personal.',
 'Comprovante Pix enviado pelo aluno chega ao personal e fica arquivado no Google Drive, por aluno, período e data.',
 'Avaliação de quem quer começar e pedido de nova senha chegam ao personal de verdade, com aviso dentro do app e por e-mail.',
 'Sem internet, continua funcionando neste aparelho e sincroniza sozinho quando a conexão voltar. Todo o resto continua como estava.'
];
/* Servidor do DiFit (Google Apps Script na conta do dono, sem custo
   e sem conta nova). Quem publicar cola aqui a URL /exec da
   implantação — ver backend/INSTALACAO.md. Vazio = só neste aparelho. */
const BACKEND_URL='https://script.google.com/macros/s/AKfycbxCfiwKdz7dLWXVl1qru6hS3Xbz69h4GsoLyU64UkmPEvqkReeYIhDxK9MgWEYGqoY/exec';
/* Contato de suporte: os dados NÃO aparecem escritos na tela,
   só os botões que abrem direto. */
const CONTATO_WHATS='https://wa.me/5574999679797';
const CONTATO_EMAIL='mailto:abdosmairi@hotmail.com';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const today=()=>new Date().toISOString().slice(0,10);
const fmtDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('pt-BR'):'';


/* Grupos musculares e categorias (padrão de busca pedido pelo Fredson em
   29/12/2026, como nas imagens de referência): dois seletores suspensos
   combináveis — Grupos musculares e Categorias — além da busca por nome.
   Dorsal = Costas; Inferiores = Pernas + Glúteos. Cardio e Corpo todo
   ficam como grupos extras para não esconder exercícios. */
const GRUPOS_MFIT=['Peito','Dorsal','Bíceps','Tríceps','Inferiores','Ombros','Abdômen','Antebraço','Cardio','Corpo todo'];
const CATEGORIAS=['Musculação','Aeróbico','Funcional','Alongamento','Em casa','Mobilidade','Elástico','MAT Pilates','Laboral'];
const grupoMFIT=g=>g==='Costas'?'Dorsal':(g==='Pernas'||g==='Glúteos')?'Inferiores':g;
const tipoExercicio=equip=>['Máquina','Polia','Smith','Esteira','Bike'].includes(equip)?'Máquina':'Livre';
function categoriasPadrao(name,group,equip){
  const cats=new Set();
  if(group==='Cardio')cats.add('Aeróbico');
  else if(group==='Corpo todo')cats.add('Funcional');
  else cats.add('Musculação');
  if(equip==='Elástico')cats.add('Elástico');
  if(equip==='Kettlebell'||equip==='Trenó'||equip==='Bola')cats.add('Funcional');
  if(/corda naval|burpee|polichinelo|joelho alto|chute no glúteo|corrida estacionária|escalador|caminhada do urso|passada|afundo|subida no banco|caminhada do fazendeiro|landmine/i.test(name))cats.add('Funcional');
  if(equip==='Peso corporal'&&!/barra fixa|paralelas|suspensa|suspensão|hiperextensão/i.test(name))cats.add('Em casa');
  if(/caminhada ao ar livre|pular corda/i.test(name))cats.add('Em casa');
  return [...cats];
}

const EXERCISES=[
 ['Supino reto com barra','Peito','Barra','bench-press',2],['Supino inclinado com halteres','Peito','Halteres','incline-db-press',2],['Crucifixo no voador','Peito','Máquina','pec-deck',2],['Flexão de braço','Peito','Peso corporal','push-up',2],
 ['Puxada frontal','Costas','Polia','lat-pulldown',2],['Remada curvada','Costas','Barra','barbell-row',2],['Remada baixa','Costas','Polia','seated-cable-row',2],['Levantamento terra','Costas','Barra','deadlift',2],
 ['Agachamento livre','Pernas','Barra','squat',2],['Leg press 45°','Pernas','Máquina','leg-press',2],['Cadeira extensora','Pernas','Máquina','leg-extension',2],['Mesa flexora','Pernas','Máquina','leg-curl',2],['Afundo com halteres','Pernas','Halteres','db-lunge',2],['Elevação de panturrilha','Pernas','Máquina','standing-calf-raise',2],
 ['Desenvolvimento com halteres','Ombros','Halteres','dumbbell-shoulder-press',2],['Elevação lateral','Ombros','Halteres','lateral-raise',2],['Elevação frontal','Ombros','Halteres','dumbbell-front-raise',2],
 ['Rosca direta','Bíceps','Barra','barbell-curl',2],['Rosca alternada','Bíceps','Halteres','bicep-curl',2],['Rosca martelo','Bíceps','Halteres','hammer-curl',2],
 ['Tríceps na polia','Tríceps','Polia','tricep-pushdown',2],['Tríceps testa','Tríceps','Barra','skull-crusher',2],['Mergulho no banco','Tríceps','Peso corporal','bench-dips',2],
 ['Prancha abdominal','Abdômen','Peso corporal','plank',1],['Abdominal supra','Abdômen','Peso corporal','crunches',2],['Elevação de pernas','Abdômen','Peso corporal','lying-leg-raise',2],
 ['Esteira caminhada inclinada','Cardio','Esteira','incline-treadmill-walk',1],['Bicicleta ergométrica','Cardio','Bike','stationary-bike',1],['Elíptico','Cardio','Máquina','elliptical-trainer',1],
 ['Stiff','Glúteos','Barra','romanian-deadlift',2],['Elevação pélvica','Glúteos','Barra','hip-thrust',2],['Cadeira abdutora','Glúteos','Máquina','hip-abduction',2],
 ['Spinning intervalado','Cardio','Bike','cycling',1],['Remo ergômetro','Cardio','Máquina','rowing-machine',2],
 /* Variações acrescentadas em 29/12/2026 a pedido do Fredson (lista
    expandida para aprovação dele antes de publicar). Ficam no fim da
    lista para NÃO mudar os ids ex0–ex33 já usados nas fichas salvas.
    Sem vídeo ainda: a miniatura mostra ▶ até o vídeo da Diana ser
    gerado, aprovado e o slug entrar em VIDEO_EX. */
 ['Supino reto com halteres','Peito','Halteres','db-bench-press',2],['Supino inclinado com barra','Peito','Barra','incline-barbell-press',2],['Crucifixo com halteres','Peito','Halteres','db-fly',2],['Crossover na polia','Peito','Polia','cable-crossover',2],
 ['Puxada pegada neutra','Costas','Polia','neutral-grip-pulldown',2],['Puxada pegada supinada','Costas','Polia','underhand-pulldown',2],['Remada unilateral com halter','Costas','Halteres','one-arm-db-row',2],['Remada cavalinho','Costas','Barra','t-bar-row',2],['Pullover na polia','Costas','Polia','cable-pullover',2],
 ['Agachamento búlgaro','Pernas','Halteres','bulgarian-split-squat',2],['Hack machine','Pernas','Máquina','hack-squat',2],['Agachamento sumô','Pernas','Halteres','sumo-squat',2],['Cadeira flexora','Pernas','Máquina','seated-leg-curl',2],['Cadeira adutora','Pernas','Máquina','hip-adduction',2],['Panturrilha sentado','Pernas','Máquina','seated-calf-raise',2],
 ['Desenvolvimento com barra','Ombros','Barra','barbell-shoulder-press',2],['Elevação lateral na polia','Ombros','Polia','cable-lateral-raise',2],['Crucifixo inverso','Ombros','Máquina','reverse-fly',2],['Encolhimento com halteres','Ombros','Halteres','db-shrug',2],
 ['Rosca Scott','Bíceps','Barra','preacher-curl',2],['Rosca inclinada','Bíceps','Halteres','incline-db-curl',2],['Rosca concentrada','Bíceps','Halteres','concentration-curl',2],
 ['Tríceps francês','Tríceps','Halteres','overhead-tricep-extension',2],['Tríceps coice','Tríceps','Halteres','tricep-kickback',2],['Paralelas','Tríceps','Peso corporal','parallel-bar-dips',2],
 ['Abdominal infra','Abdômen','Peso corporal','reverse-crunch',2],['Prancha lateral','Abdômen','Peso corporal','side-plank',1],['Abdominal na polia','Abdômen','Polia','cable-crunch',2],['Abdominal russo','Abdômen','Peso corporal','russian-twist',2],
 ['Coice de glúteo na polia','Glúteos','Polia','cable-glute-kickback',2],['Abdução de quadril na polia','Glúteos','Polia','cable-hip-abduction',2],['Abdução diagonal na polia','Glúteos','Polia','cable-diagonal-abduction',2],['Ponte de glúteo','Glúteos','Peso corporal','glute-bridge',2],['Elevação pélvica unilateral','Glúteos','Peso corporal','single-leg-hip-thrust',2],
 ['Escada ergométrica','Cardio','Máquina','stair-climber',1],['Corda naval','Cardio','Corda','battle-ropes',2],['Esteira corrida','Cardio','Esteira','treadmill-run',1],
 /* Varredura completa em 29/12/2026 a pedido do Fredson — quanto maior a
    quantidade disponível, melhor para as alunas. Variações por grupo e
    equipamento (barra, halteres, polia, máquinas, Smith, elástico,
    kettlebell, peso corporal etc.), no fim da lista para NÃO mudar os ids
    já usados nas fichas salvas. Sem vídeo ainda: miniatura ▶ até o vídeo
    da Diana ser gerado e aprovado grupo por grupo. */
 ['Supino declinado com barra','Peito','Barra','decline-barbell-press',2],['Supino declinado com halteres','Peito','Halteres','decline-db-press',2],['Supino reto no Smith','Peito','Smith','smith-bench-press',2],['Supino inclinado no Smith','Peito','Smith','smith-incline-press',2],
 ['Supino na máquina','Peito','Máquina','machine-chest-press',2],['Crucifixo inclinado com halteres','Peito','Halteres','incline-db-fly',2],['Crucifixo na polia baixa','Peito','Polia','low-cable-fly',2],['Crucifixo na polia alta','Peito','Polia','high-cable-fly',2],
 ['Crucifixo unilateral na polia','Peito','Polia','single-arm-cable-fly',2],['Pullover com halter','Peito','Halteres','db-pullover',2],['Flexão inclinada','Peito','Peso corporal','incline-push-up',2],['Flexão declinada','Peito','Peso corporal','decline-push-up',2],
 ['Flexão com joelhos apoiados','Peito','Peso corporal','knee-push-up',2],['Flexão na parede','Peito','Peso corporal','wall-push-up',2],['Supino no chão com halteres','Peito','Halteres','db-floor-press',2],['Squeeze press com halteres','Peito','Halteres','squeeze-press',2],
 ['Supino com kettlebell','Peito','Kettlebell','kettlebell-bench-press',2],['Supino com elástico','Peito','Elástico','band-chest-press',2],['Crucifixo com elástico','Peito','Elástico','band-chest-fly',2],['Press landmine','Peito','Barra','landmine-press',2],
 ['Barra fixa','Costas','Peso corporal','pull-up',2],['Barra fixa assistida na máquina','Costas','Máquina','assisted-pull-up',2],['Barra fixa com elástico','Costas','Elástico','band-assisted-pull-up',2],['Puxada com triângulo','Costas','Polia','v-bar-pulldown',2],
 ['Puxada pegada aberta','Costas','Polia','wide-grip-pulldown',2],['Puxada pegada fechada','Costas','Polia','close-grip-pulldown',2],['Puxada unilateral na polia','Costas','Polia','single-arm-lat-pulldown',2],['Remada na máquina','Costas','Máquina','machine-row',2],
 ['Remada no Smith','Costas','Smith','smith-row',2],['Remada alta na polia','Costas','Polia','high-cable-row',2],['Remada unilateral na polia','Costas','Polia','single-arm-cable-row',2],['Remada invertida','Costas','Peso corporal','inverted-row',2],
 ['Remada landmine','Costas','Barra','landmine-row',2],['Remada com kettlebell','Costas','Kettlebell','kettlebell-row',2],['Remada com elástico','Costas','Elástico','band-row',2],['Pullover com halter para costas','Costas','Halteres','db-pullover-back',2],
 ['Hiperextensão lombar','Costas','Máquina','hyperextension',2],['Good morning com barra','Costas','Barra','good-morning',2],['Levantamento terra sumô','Costas','Barra','sumo-deadlift',2],['Levantamento terra com barra hexagonal','Costas','Barra','trap-bar-deadlift',2],
 ['Encolhimento com barra','Costas','Barra','barbell-shrug',2],['Remada apoiada no banco inclinado','Costas','Halteres','chest-supported-db-row',2],['Agachamento no Smith','Pernas','Smith','smith-squat',2],['Agachamento frontal com barra','Pernas','Barra','front-squat',2],
 ['Agachamento goblet','Pernas','Kettlebell','goblet-squat',2],['Agachamento na caixa','Pernas','Peso corporal','box-squat',2],['Agachamento isométrico na parede','Pernas','Peso corporal','wall-sit',1],['Leg press horizontal','Pernas','Máquina','horizontal-leg-press',2],
 ['Leg press unilateral','Pernas','Máquina','single-leg-press',2],['Passada caminhando','Pernas','Halteres','walking-lunge',2],['Afundo reverso','Pernas','Halteres','reverse-lunge',2],['Afundo lateral','Pernas','Peso corporal','lateral-lunge',2],
 ['Subida no banco','Pernas','Halteres','step-up',2],['Agachamento sissy','Pernas','Peso corporal','sissy-squat',2],['Flexão nórdica','Pernas','Peso corporal','nordic-curl',2],['Panturrilha no leg press','Pernas','Máquina','leg-press-calf-raise',2],
 ['Panturrilha no Smith','Pernas','Smith','smith-calf-raise',2],['Panturrilha unilateral','Pernas','Peso corporal','single-leg-calf-raise',2],['Elevação de tibial anterior','Pernas','Peso corporal','tibialis-raise',2],['Agachamento com elástico','Pernas','Elástico','band-squat',2],
 ['Adução de quadril na polia','Pernas','Polia','cable-hip-adduction',2],['Flexora em pé na polia','Pernas','Polia','standing-cable-leg-curl',2],['Cadeira extensora unilateral','Pernas','Máquina','single-leg-extension',2],['Mesa flexora unilateral','Pernas','Máquina','single-leg-curl',2],
 ['Agachamento hack inverso','Pernas','Máquina','reverse-hack-squat',2],['Agachamento com kettlebell','Pernas','Kettlebell','kettlebell-squat',2],['Desenvolvimento na máquina','Ombros','Máquina','machine-shoulder-press',2],['Desenvolvimento Arnold','Ombros','Halteres','arnold-press',2],
 ['Desenvolvimento unilateral com kettlebell','Ombros','Kettlebell','single-arm-kettlebell-press',2],['Elevação lateral inclinada','Ombros','Halteres','incline-lateral-raise',2],['Elevação lateral com elástico','Ombros','Elástico','band-lateral-raise',2],['Elevação frontal com barra','Ombros','Barra','barbell-front-raise',2],
 ['Elevação frontal na polia','Ombros','Polia','cable-front-raise',2],['Elevação frontal com anilha','Ombros','Anilha','plate-front-raise',2],['Remada alta com barra','Ombros','Barra','barbell-upright-row',2],['Remada alta com halteres','Ombros','Halteres','db-upright-row',2],
 ['Face pull na polia','Ombros','Polia','face-pull',2],['Crucifixo inverso com halteres','Ombros','Halteres','db-reverse-fly',2],['Crucifixo inverso na polia','Ombros','Polia','cable-reverse-fly',2],['Rotação externa na polia','Ombros','Polia','cable-external-rotation',2],
 ['Rotação externa com elástico','Ombros','Elástico','band-external-rotation',2],['Encolhimento na máquina','Ombros','Máquina','machine-shrug',2],['Desenvolvimento no Smith','Ombros','Smith','smith-shoulder-press',2],['Elevação em Y','Ombros','Halteres','y-raise',2],
 ['Desenvolvimento militar em pé','Ombros','Barra','standing-overhead-press',2],['Elevação lateral na máquina','Ombros','Máquina','machine-lateral-raise',2],['Rosca com barra W','Bíceps','Barra','ez-bar-curl',2],['Rosca na polia','Bíceps','Polia','cable-curl',2],
 ['Rosca martelo na polia com corda','Bíceps','Polia','rope-hammer-curl',2],['Rosca unilateral na polia','Bíceps','Polia','single-arm-cable-curl',2],['Rosca spider','Bíceps','Halteres','spider-curl',2],['Rosca 21','Bíceps','Barra','twenty-one-curl',2],
 ['Rosca com kettlebell','Bíceps','Kettlebell','kettlebell-curl',2],['Rosca com elástico','Bíceps','Elástico','band-curl',2],['Rosca inversa','Bíceps','Barra','reverse-curl',2],['Rosca Zottman','Bíceps','Halteres','zottman-curl',2],
 ['Rosca na máquina','Bíceps','Máquina','machine-curl',2],['Rosca Scott unilateral com halter','Bíceps','Halteres','single-arm-preacher-curl',2],['Rosca arrastada','Bíceps','Barra','drag-curl',2],['Rosca martelo cruzada','Bíceps','Halteres','cross-body-hammer-curl',2],
 ['Rosca simultânea com halteres','Bíceps','Halteres','simultaneous-db-curl',2],['Tríceps na polia com corda','Tríceps','Polia','rope-tricep-pushdown',2],['Tríceps na polia com barra reta','Tríceps','Polia','straight-bar-pushdown',2],['Tríceps unilateral na polia','Tríceps','Polia','single-arm-pushdown',2],
 ['Tríceps francês na polia','Tríceps','Polia','cable-overhead-extension',2],['Tríceps francês com barra','Tríceps','Barra','barbell-overhead-extension',2],['Tríceps testa com halteres','Tríceps','Halteres','db-skull-crusher',2],['Supino pegada fechada','Tríceps','Barra','close-grip-bench-press',2],
 ['Flexão diamante','Tríceps','Peso corporal','diamond-push-up',2],['Mergulho assistido na máquina','Tríceps','Máquina','assisted-dip',2],['Tríceps coice na polia','Tríceps','Polia','cable-tricep-kickback',2],['Extensão acima da cabeça com corda','Tríceps','Polia','rope-overhead-extension',2],
 ['Tríceps com elástico','Tríceps','Elástico','band-tricep-extension',2],['Tríceps na máquina','Tríceps','Máquina','machine-tricep-extension',2],['Tríceps francês unilateral','Tríceps','Halteres','single-arm-overhead-extension',2],['Abdominal na máquina','Abdômen','Máquina','machine-crunch',2],
 ['Abdominal bicicleta','Abdômen','Peso corporal','bicycle-crunch',2],['Elevação de joelhos suspensa','Abdômen','Peso corporal','hanging-knee-raise',2],['Elevação de pernas suspensa','Abdômen','Peso corporal','hanging-leg-raise',2],['Abdominal canivete','Abdômen','Peso corporal','jackknife-sit-up',2],
 ['Escalador','Abdômen','Peso corporal','mountain-climber',2],['Dead bug','Abdômen','Peso corporal','dead-bug',2],['Prancha oca','Abdômen','Peso corporal','hollow-hold',1],['Prancha com toque no ombro','Abdômen','Peso corporal','plank-shoulder-tap',2],
 ['Prancha dinâmica','Abdômen','Peso corporal','dynamic-plank',2],['Abdominal oblíquo','Abdômen','Peso corporal','oblique-crunch',2],['Lenhador na polia','Abdômen','Polia','cable-woodchopper',2],['Abdominal no banco declinado','Abdômen','Banco','decline-sit-up',2],
 ['Roda abdominal','Abdômen','Roda','ab-wheel-rollout',2],['Abdominal em V','Abdômen','Peso corporal','v-up',2],['Tesoura abdominal','Abdômen','Peso corporal','scissor-kicks',2],['Chute alternado abdominal','Abdômen','Peso corporal','flutter-kicks',2],
 ['Caminhada do urso','Abdômen','Peso corporal','bear-crawl',2],['Abdominal com elástico','Abdômen','Elástico','band-crunch',2],['Torção de tronco na máquina','Abdômen','Máquina','machine-torso-rotation',2],['Elevação pélvica na máquina','Glúteos','Máquina','machine-hip-thrust',2],
 ['Elevação pélvica no Smith','Glúteos','Smith','smith-hip-thrust',2],['Frog pump','Glúteos','Peso corporal','frog-pump',2],['Abdução com elástico sentado','Glúteos','Elástico','seated-band-abduction',2],['Abdução com elástico em pé','Glúteos','Elástico','standing-band-abduction',2],
 ['Caminhada lateral com elástico','Glúteos','Elástico','monster-walk',2],['Stiff unilateral','Glúteos','Halteres','single-leg-romanian-deadlift',2],['Stiff com halteres','Glúteos','Halteres','db-romanian-deadlift',2],['Coice de glúteo na máquina','Glúteos','Máquina','machine-glute-kickback',2],
 ['Extensão de quadril na máquina','Glúteos','Máquina','machine-hip-extension',2],['Abdução em pé na máquina','Glúteos','Máquina','standing-hip-abduction',2],['Subida no banco com ênfase em glúteo','Glúteos','Halteres','glute-step-up',2],['Elevação pélvica com elástico','Glúteos','Elástico','band-hip-thrust',2],
 ['Concha com elástico','Glúteos','Elástico','band-clamshell',2],['Hidrante com elástico','Glúteos','Elástico','band-fire-hydrant',2],['Coice de glúteo no solo','Glúteos','Peso corporal','donkey-kick',2],['Ponte de glúteo com pés elevados','Glúteos','Peso corporal','feet-elevated-glute-bridge',2],
 ['Agachamento sumô com kettlebell','Glúteos','Kettlebell','kettlebell-sumo-squat',2],['Abdução de quadril no solo','Glúteos','Peso corporal','side-lying-hip-abduction',2],['Ponte de glúteo com barra','Glúteos','Barra','barbell-glute-bridge',2],['Esteira caminhada plana','Cardio','Esteira','treadmill-walk',1],
 ['Corrida intervalada na esteira','Cardio','Esteira','treadmill-intervals',1],['Bicicleta horizontal','Cardio','Bike','recumbent-bike',1],['Bicicleta vertical','Cardio','Bike','upright-bike',1],['Air bike','Cardio','Bike','air-bike',1],
 ['Pular corda','Cardio','Corda','jump-rope',2],['Polichinelo','Cardio','Peso corporal','jumping-jack',2],['Burpee','Cardio','Peso corporal','burpee',2],['Corrida estacionária','Cardio','Peso corporal','running-in-place',2],
 ['Joelho alto','Cardio','Peso corporal','high-knees',2],['Chute no glúteo','Cardio','Peso corporal','butt-kicks',2],['Step aeróbico','Cardio','Step','aerobic-step',2],['Natação','Cardio','Piscina','swimming',1],
 ['Hidroginástica','Cardio','Piscina','water-aerobics',1],['Elíptico reverso','Cardio','Máquina','reverse-elliptical',1],['Transport','Cardio','Máquina','cross-trainer',1],['Ski ergômetro','Cardio','Máquina','ski-erg',2],
 ['Caminhada ao ar livre','Cardio','Peso corporal','outdoor-walk',1],['Rosca de punho','Antebraço','Halteres','wrist-curl',2],['Rosca de punho inversa','Antebraço','Halteres','reverse-wrist-curl',2],['Caminhada do fazendeiro','Antebraço','Halteres','farmers-walk',1],
 ['Suspensão na barra','Antebraço','Peso corporal','dead-hang',1],['Aperto com hand grip','Antebraço','Hand grip','hand-grip-squeeze',2],['Pronação e supinação com halter','Antebraço','Halteres','db-pronation-supination',2],['Swing com kettlebell','Corpo todo','Kettlebell','kettlebell-swing',2],
 ['Thruster com halteres','Corpo todo','Halteres','db-thruster',2],['Arranco com halter','Corpo todo','Halteres','db-snatch',2],['Levantamento turco','Corpo todo','Kettlebell','turkish-get-up',2],['Remada renegada','Corpo todo','Halteres','renegade-row',2],
 ['Arremesso de bola na parede','Corpo todo','Bola','wall-ball',2],['Empurrão de trenó','Corpo todo','Trenó','sled-push',1],['Clean com halteres','Corpo todo','Halteres','db-clean',2],
 /* Categorias MFIT acrescentadas em 29/12/2026 a pedido do Fredson:
    Alongamento, Mobilidade, MAT Pilates, Laboral, Elástico, Funcional,
    Aeróbico, Em casa e Antebraço — nomes genéricos, no fim da lista para
    NÃO mudar os ids já usados. 6º campo = categorias separadas por |. */
 ['Alongamento de peitoral na parede', 'Peito', 'Peso corporal', 'wall-chest-stretch', 1, 'Alongamento|Em casa|Laboral'],['Alongamento de peitoral com braços atrás', 'Peito', 'Peso corporal', 'behind-back-chest-stretch', 1, 'Alongamento|Em casa'],
 ['Alongamento de dorsal ajoelhado', 'Costas', 'Peso corporal', 'kneeling-lat-stretch', 1, 'Alongamento|Em casa'],['Alongamento gato-vaca', 'Costas', 'Peso corporal', 'cat-cow-stretch', 2, 'Alongamento|Mobilidade|Em casa|MAT Pilates'],
 ['Alongamento de lombar joelhos ao peito', 'Costas', 'Peso corporal', 'knees-to-chest-stretch', 1, 'Alongamento|Em casa'],['Alongamento de bíceps na parede', 'Bíceps', 'Peso corporal', 'wall-biceps-stretch', 1, 'Alongamento|Em casa|Laboral'],
 ['Alongamento de tríceps acima da cabeça', 'Tríceps', 'Peso corporal', 'overhead-triceps-stretch', 1, 'Alongamento|Em casa|Laboral'],['Alongamento de quadríceps em pé', 'Pernas', 'Peso corporal', 'standing-quad-stretch', 1, 'Alongamento|Em casa'],
 ['Alongamento de posterior de coxa sentado', 'Pernas', 'Peso corporal', 'seated-hamstring-stretch', 1, 'Alongamento|Em casa'],['Alongamento de panturrilha na parede', 'Pernas', 'Peso corporal', 'wall-calf-stretch', 1, 'Alongamento|Em casa'],
 ['Alongamento de adutores sentado', 'Pernas', 'Peso corporal', 'seated-adductor-stretch', 1, 'Alongamento|Em casa'],['Alongamento de flexores do quadril', 'Pernas', 'Peso corporal', 'hip-flexor-stretch', 1, 'Alongamento|Mobilidade|Em casa'],
 ['Alongamento de glúteo figura quatro', 'Glúteos', 'Peso corporal', 'figure-four-stretch', 1, 'Alongamento|Em casa'],['Alongamento pombo', 'Glúteos', 'Peso corporal', 'pigeon-stretch', 1, 'Alongamento|Mobilidade|Em casa'],
 ['Alongamento de ombro cruzado', 'Ombros', 'Peso corporal', 'cross-body-shoulder-stretch', 1, 'Alongamento|Em casa|Laboral'],['Alongamento de trapézio lateral', 'Ombros', 'Peso corporal', 'upper-trap-stretch', 1, 'Alongamento|Em casa|Laboral'],
 ['Alongamento de abdômen cobra', 'Abdômen', 'Peso corporal', 'cobra-stretch', 1, 'Alongamento|Mobilidade|Em casa'],['Alongamento lateral de tronco', 'Abdômen', 'Peso corporal', 'side-bend-stretch', 1, 'Alongamento|Em casa|Laboral'],
 ['Alongamento de antebraço e punho', 'Antebraço', 'Peso corporal', 'wrist-forearm-stretch', 1, 'Alongamento|Em casa|Laboral'],['Alongamento de pescoço lateral', 'Ombros', 'Peso corporal', 'neck-side-stretch', 1, 'Alongamento|Em casa|Laboral'],
 ['Mobilidade de ombro com bastão', 'Ombros', 'Bastão', 'stick-shoulder-mobility', 2, 'Mobilidade|Em casa'],['Círculos de ombro', 'Ombros', 'Peso corporal', 'shoulder-circles', 2, 'Mobilidade|Em casa|Laboral'],
 ['Mobilidade torácica em quatro apoios', 'Costas', 'Peso corporal', 'quadruped-thoracic-rotation', 2, 'Mobilidade|Em casa'],['Rotação torácica deitado', 'Costas', 'Peso corporal', 'side-lying-thoracic-rotation', 2, 'Mobilidade|Em casa'],
 ['Mobilidade de quadril 90/90', 'Glúteos', 'Peso corporal', 'hip-9090-mobility', 2, 'Mobilidade|Em casa'],['Círculos de quadril', 'Glúteos', 'Peso corporal', 'hip-circles', 2, 'Mobilidade|Em casa|Laboral'],
 ['Mobilidade de tornozelo na parede', 'Pernas', 'Peso corporal', 'ankle-wall-mobility', 2, 'Mobilidade|Em casa'],['Mobilidade de punho em quatro apoios', 'Antebraço', 'Peso corporal', 'wrist-mobility-quadruped', 2, 'Mobilidade|Em casa|Laboral'],
 ['Agachamento profundo assistido', 'Pernas', 'Peso corporal', 'assisted-deep-squat', 1, 'Mobilidade|Funcional|Em casa'],['Mobilidade de coluna em pé', 'Costas', 'Peso corporal', 'standing-spine-mobility', 2, 'Mobilidade|Em casa|Laboral'],
 ['Abertura de peito com rotação', 'Peito', 'Peso corporal', 'chest-opener-rotation', 2, 'Mobilidade|Alongamento|Em casa'],['Mobilidade de pescoço sim e não', 'Ombros', 'Peso corporal', 'neck-mobility-yes-no', 2, 'Mobilidade|Em casa|Laboral'],
 ['Marcha com mobilidade de quadril', 'Pernas', 'Peso corporal', 'hip-mobility-march', 2, 'Mobilidade|Funcional|Em casa'],['Mobilidade de joelho sentado', 'Pernas', 'Peso corporal', 'seated-knee-mobility', 2, 'Mobilidade|Em casa|Laboral'],
 ['Deslizamento de braços na parede', 'Ombros', 'Peso corporal', 'wall-arm-slides', 2, 'Mobilidade|Em casa|Laboral'],['Mobilidade escapular em quatro apoios', 'Costas', 'Peso corporal', 'scapular-push-up-mobility', 2, 'Mobilidade|Funcional|Em casa'],
 ['Rotação de tronco sentado', 'Abdômen', 'Peso corporal', 'seated-trunk-rotation', 2, 'Mobilidade|Em casa|Laboral'],['Mobilidade de dedos e mãos', 'Antebraço', 'Peso corporal', 'finger-hand-mobility', 2, 'Mobilidade|Em casa|Laboral'],
 ['Pilates cem', 'Abdômen', 'Peso corporal', 'pilates-hundred', 2, 'MAT Pilates|Em casa'],['Pilates rolamento para cima', 'Abdômen', 'Peso corporal', 'pilates-roll-up', 2, 'MAT Pilates|Em casa'],
 ['Pilates círculo com uma perna', 'Pernas', 'Peso corporal', 'pilates-single-leg-circle', 2, 'MAT Pilates|Em casa'],['Pilates rolamento como bola', 'Abdômen', 'Peso corporal', 'pilates-rolling-ball', 2, 'MAT Pilates|Em casa'],
 ['Pilates alongamento de uma perna', 'Abdômen', 'Peso corporal', 'pilates-single-leg-stretch', 2, 'MAT Pilates|Em casa'],['Pilates alongamento das duas pernas', 'Abdômen', 'Peso corporal', 'pilates-double-leg-stretch', 2, 'MAT Pilates|Em casa'],
 ['Pilates tesoura', 'Abdômen', 'Peso corporal', 'pilates-scissors', 2, 'MAT Pilates|Em casa'],['Pilates alongamento da coluna', 'Costas', 'Peso corporal', 'pilates-spine-stretch', 2, 'MAT Pilates|Alongamento|Em casa'],
 ['Pilates serra', 'Abdômen', 'Peso corporal', 'pilates-saw', 2, 'MAT Pilates|Mobilidade|Em casa'],['Pilates cisne', 'Costas', 'Peso corporal', 'pilates-swan', 2, 'MAT Pilates|Em casa'],
 ['Pilates chute com uma perna', 'Glúteos', 'Peso corporal', 'pilates-single-leg-kick', 2, 'MAT Pilates|Em casa'],['Pilates ponte sobre os ombros', 'Glúteos', 'Peso corporal', 'pilates-shoulder-bridge', 2, 'MAT Pilates|Em casa'],
 ['Pilates chute lateral', 'Glúteos', 'Peso corporal', 'pilates-side-kick', 2, 'MAT Pilates|Em casa'],['Pilates teaser', 'Abdômen', 'Peso corporal', 'pilates-teaser', 2, 'MAT Pilates|Em casa'],
 ['Pilates natação', 'Costas', 'Peso corporal', 'pilates-swimming', 2, 'MAT Pilates|Em casa'],['Pilates flexão', 'Peito', 'Peso corporal', 'pilates-push-up', 2, 'MAT Pilates|Em casa'],
 ['Pilates círculo com as duas pernas', 'Abdômen', 'Peso corporal', 'pilates-double-leg-circle', 2, 'MAT Pilates|Em casa'],['Pilates torção da coluna', 'Abdômen', 'Peso corporal', 'pilates-spine-twist', 2, 'MAT Pilates|Mobilidade|Em casa'],
 ['Pilates abertura de pernas sentado', 'Pernas', 'Peso corporal', 'pilates-open-leg-rocker', 2, 'MAT Pilates|Em casa'],['Pilates equilíbrio de controle', 'Abdômen', 'Peso corporal', 'pilates-control-balance', 1, 'MAT Pilates|Em casa'],
 ['Pausa ativa levantamento da cadeira', 'Pernas', 'Peso corporal', 'chair-stand-break', 2, 'Laboral|Em casa|Funcional'],['Elevação de calcanhares na cadeira', 'Pernas', 'Peso corporal', 'seated-heel-raise', 2, 'Laboral|Em casa'],
 ['Extensão de joelho sentado', 'Pernas', 'Peso corporal', 'seated-knee-extension', 2, 'Laboral|Em casa'],['Abertura de peito sentado', 'Peito', 'Peso corporal', 'seated-chest-opener', 2, 'Laboral|Alongamento|Em casa'],
 ['Retração escapular sentado', 'Costas', 'Peso corporal', 'seated-scapular-retraction', 2, 'Laboral|Em casa'],['Elevação de ombros sentado', 'Ombros', 'Peso corporal', 'seated-shoulder-shrug', 2, 'Laboral|Em casa'],
 ['Flexão de punho na mesa', 'Antebraço', 'Peso corporal', 'desk-wrist-flexion', 2, 'Laboral|Em casa'],['Extensão de dedos com elástico', 'Antebraço', 'Elástico', 'band-finger-extension', 2, 'Laboral|Elástico|Em casa'],
 ['Marcha sentado', 'Pernas', 'Peso corporal', 'seated-march', 2, 'Laboral|Aeróbico|Em casa'],['Torção suave sentado', 'Abdômen', 'Peso corporal', 'seated-gentle-twist', 2, 'Laboral|Mobilidade|Em casa'],
 ['Inclinação lateral sentado', 'Abdômen', 'Peso corporal', 'seated-side-bend', 2, 'Laboral|Alongamento|Em casa'],['Respiração profunda com elevação de braços', 'Peito', 'Peso corporal', 'deep-breathing-arm-raise', 2, 'Laboral|Mobilidade|Em casa'],
 ['Caminhada curta no escritório', 'Cardio', 'Peso corporal', 'office-walk-break', 1, 'Laboral|Aeróbico|Em casa'],['Agachamento na cadeira', 'Pernas', 'Peso corporal', 'chair-squat', 2, 'Laboral|Funcional|Em casa'],
 ['Elevação de braços acima da cabeça sentado', 'Ombros', 'Peso corporal', 'seated-overhead-reach', 2, 'Laboral|Mobilidade|Em casa'],['Relaxamento de mãos e punhos', 'Antebraço', 'Peso corporal', 'hand-wrist-relaxation', 2, 'Laboral|Alongamento|Em casa'],
 ['Remada baixa com elástico', 'Costas', 'Elástico', 'band-seated-row', 2, 'Musculação|Elástico|Em casa'],['Puxada com elástico na porta', 'Costas', 'Elástico', 'band-door-lat-pulldown', 2, 'Musculação|Elástico|Em casa'],
 ['Desenvolvimento com elástico', 'Ombros', 'Elástico', 'band-shoulder-press', 2, 'Musculação|Elástico|Em casa'],['Elevação frontal com elástico', 'Ombros', 'Elástico', 'band-front-raise', 2, 'Musculação|Elástico|Em casa'],
 ['Rosca martelo com elástico', 'Bíceps', 'Elástico', 'band-hammer-curl', 2, 'Musculação|Elástico|Em casa'],['Tríceps acima da cabeça com elástico', 'Tríceps', 'Elástico', 'band-overhead-triceps', 2, 'Musculação|Elástico|Em casa'],
 ['Extensão de joelho com elástico', 'Pernas', 'Elástico', 'band-knee-extension', 2, 'Musculação|Elástico|Em casa'],['Flexão de joelho com elástico em pé', 'Pernas', 'Elástico', 'band-standing-leg-curl', 2, 'Musculação|Elástico|Em casa'],
 ['Ponte de glúteo com elástico nos joelhos', 'Glúteos', 'Elástico', 'band-knee-glute-bridge', 2, 'Musculação|Elástico|Em casa'],['Lenhador com elástico', 'Abdômen', 'Elástico', 'band-woodchopper', 2, 'Funcional|Elástico|Em casa'],
 ['Agachamento com salto', 'Pernas', 'Peso corporal', 'jump-squat', 2, 'Funcional|Aeróbico|Em casa'],['Afundo com salto alternado', 'Pernas', 'Peso corporal', 'jumping-lunge', 2, 'Funcional|Aeróbico|Em casa'],
 ['Flexão com toque no ombro', 'Peito', 'Peso corporal', 'push-up-shoulder-tap', 2, 'Funcional|Em casa'],['Remada em prancha com halteres', 'Costas', 'Halteres', 'plank-db-row', 2, 'Funcional'],
 ['Levantamento terra com kettlebell', 'Glúteos', 'Kettlebell', 'kettlebell-deadlift', 2, 'Funcional|Musculação'],['Swing unilateral com kettlebell', 'Glúteos', 'Kettlebell', 'single-arm-kettlebell-swing', 2, 'Funcional'],
 ['Transporte unilateral com halter', 'Antebraço', 'Halteres', 'suitcase-carry', 1, 'Funcional'],['Subida lateral no banco', 'Pernas', 'Peso corporal', 'lateral-step-up', 2, 'Funcional|Em casa'],
 ['Agachamento com press com halteres', 'Corpo todo', 'Halteres', 'db-squat-to-press', 2, 'Funcional'],['Rotação com bola medicinal', 'Abdômen', 'Bola', 'medicine-ball-rotation', 2, 'Funcional'],
 ['Arremesso de bola medicinal no chão', 'Corpo todo', 'Bola', 'medicine-ball-slam', 2, 'Funcional|Aeróbico'],['Deslocamento lateral rápido', 'Pernas', 'Peso corporal', 'lateral-shuffle', 2, 'Funcional|Aeróbico|Em casa'],
 ['Dança aeróbica', 'Cardio', 'Peso corporal', 'aerobic-dance', 2, 'Aeróbico|Em casa'],['Subir escadas', 'Cardio', 'Escada', 'stair-walking', 1, 'Aeróbico|Funcional|Em casa'],
 ['Caminhada rápida', 'Cardio', 'Peso corporal', 'brisk-walking', 1, 'Aeróbico|Em casa'],['Corrida leve ao ar livre', 'Cardio', 'Peso corporal', 'outdoor-jogging', 1, 'Aeróbico|Em casa'],
 ['Bicicleta ao ar livre', 'Cardio', 'Bike', 'outdoor-cycling', 1, 'Aeróbico'],['Remo com elástico ritmado', 'Cardio', 'Elástico', 'band-rowing-cardio', 2, 'Aeróbico|Elástico|Em casa'],
 ['Agachamento com apoio na cadeira', 'Pernas', 'Peso corporal', 'chair-supported-squat', 2, 'Em casa|Funcional|Laboral'],['Flexão com apoio no sofá', 'Peito', 'Peso corporal', 'sofa-incline-push-up', 2, 'Em casa'],
 ['Elevação pélvica no sofá', 'Glúteos', 'Peso corporal', 'sofa-hip-thrust', 2, 'Em casa|Musculação'],['Remada com mochila', 'Costas', 'Mochila', 'backpack-row', 2, 'Em casa|Musculação'],
 ['Desenvolvimento com garrafas', 'Ombros', 'Garrafas', 'bottle-shoulder-press', 2, 'Em casa|Musculação'],['Rosca com mochila', 'Bíceps', 'Mochila', 'backpack-curl', 2, 'Em casa|Musculação'],
 ['Tríceps no sofá', 'Tríceps', 'Peso corporal', 'sofa-dips', 2, 'Em casa|Musculação'],['Panturrilha no degrau', 'Pernas', 'Peso corporal', 'step-calf-raise-home', 2, 'Em casa|Musculação'],
 ['Rosca de punho com barra', 'Antebraço', 'Barra', 'barbell-wrist-curl', 2, 'Musculação'],['Rosca de punho inversa com barra', 'Antebraço', 'Barra', 'barbell-reverse-wrist-curl', 2, 'Musculação'],
 ['Enrolamento de corda com peso', 'Antebraço', 'Corda', 'wrist-roller', 2, 'Musculação|Funcional'],['Pinça com anilhas', 'Antebraço', 'Anilha', 'plate-pinch-hold', 1, 'Musculação'],
 ['Rosca de punho na polia', 'Antebraço', 'Polia', 'cable-wrist-curl', 2, 'Musculação'],['Extensão de punho com elástico', 'Antebraço', 'Elástico', 'band-wrist-extension', 2, 'Musculação|Elástico|Em casa'],
].map((e,i)=>({id:'ex'+i,name:e[0],group:e[1],mgroup:grupoMFIT(e[1]),equip:e[2],gif:e[3],poses:e[4],cats:e[5]?e[5].split('|'):categoriasPadrao(e[0],e[1],e[2]),tipo:tipoExercicio(e[2])}));

function seed(){
  const personal={id:'u-personal',name:'Diana Rios',email:'personal@difit.app',pass:'difit123',role:'personal',whats:'',pixKey:'',pixName:'Diana Rios',pixCity:'Várzea do Poço',autoApprove:true};
  const aluno={id:'u-aluno',name:'Fredson Fagundes',email:'aluno@difit.app',pass:'difit123',role:'aluno',personalId:personal.id,goal:'Perder peso e ganhar força',whats:'',blocked:false,monthlyValue:150,dueDay:10};
  const aluno2={id:'u-aluno2',name:'Maria Clara',email:'maria@difit.app',pass:'difit123',role:'aluno',personalId:personal.id,goal:'Hipertrofia',whats:'',blocked:false,monthlyValue:180,dueDay:5};
  const w1={id:'w1',name:'Treino A · Peito e tríceps',alunoId:aluno.id,personalId:personal.id,items:[
    {exId:'ex0',sets:4,reps:'10',load:40,rest:90,note:'Descer controlado, sem quicar no peito'},{exId:'ex1',sets:3,reps:'12',load:16,rest:60},
    {exId:'ex2',sets:3,reps:'15',load:35,rest:45},{exId:'ex20',sets:3,reps:'12',load:25,rest:45}]};
  const w2={id:'w2',name:'Treino B · Pernas',alunoId:aluno.id,personalId:personal.id,items:[
    {exId:'ex8',sets:4,reps:'8',load:60,rest:120},{exId:'ex9',sets:3,reps:'12',load:120,rest:90},
    {exId:'ex11',sets:3,reps:'12',load:30,rest:60},{exId:'ex13',sets:4,reps:'15',load:50,rest:45}]};
  const past=[0,1,2,3,4,5].map(i=>({id:'h'+i,alunoId:aluno.id,workoutName:i%2?'Treino B · Pernas':'Treino A · Peito e tríceps',
    date:new Date(Date.now()-(12-i*2)*864e5).toISOString().slice(0,10),minutes:48+i*3,volume:3200+i*420,
    loads:{'Supino reto com barra':34+i*2,'Agachamento livre':50+i*3}}));
  return {users:[personal,aluno,aluno2],workouts:[w1,w2],history:past,
    measures:[{id:'m1',alunoId:aluno.id,date:'2026-12-01',weight:88,waist:102,arm:36},
              {id:'m2',alunoId:aluno.id,date:'2026-12-22',weight:86.4,waist:99,arm:36.5}],
    messages:[{id:'msg1',from:personal.id,to:aluno.id,text:'Bom dia! Hoje é Treino A. Capricha no supino 💪',at:Date.now()-36e5},
              {id:'msg2',from:aluno.id,to:personal.id,text:'Combinado! Faço às 18h.',at:Date.now()-3e6}],
    charges:[{id:'c1',alunoId:aluno.id,desc:'Mensalidade dezembro',value:150,due:'2026-12-10',paid:true,status:'pago',method:'pix',paidAt:Date.now()-18*864e5},
             {id:'c2',alunoId:aluno.id,desc:'Mensalidade janeiro',value:150,due:'2027-01-10',paid:false,status:'pendente'},
             {id:'c3',alunoId:aluno2.id,desc:'Mensalidade janeiro',value:180,due:'2027-01-05',paid:false,status:'pendente'}],
    customExercises:[]};
}
const JA_USAVA=!!(localStorage.getItem('difit-db')||localStorage.getItem('difit-session'));
let DB;
try{DB=JSON.parse(localStorage.getItem('difit-db'))||seed()}catch(e){DB=seed()}
let agendarSincronizacao=null; /* definido na camada de sincronização */
const save=()=>{localStorage.setItem('difit-db',JSON.stringify(DB));
  if(agendarSincronizacao)agendarSincronizacao()};
/* Migração das versões anteriores (cobrança só tinha paid:true/false). */
function normalizeDB(){
  DB.users=DB.users||[];DB.workouts=DB.workouts||[];DB.history=DB.history||[];
  DB.measures=DB.measures||[];DB.messages=DB.messages||[];DB.charges=DB.charges||[];
  DB.customExercises=DB.customExercises||[];DB.avaliacoes=DB.avaliacoes||[];
  DB.users.forEach(u=>{
    if(u.role==='personal'){u.pixKey=u.pixKey||'';u.pixName=u.pixName||u.name;u.pixCity=u.pixCity||'';
      if(u.autoApprove===undefined)u.autoApprove=true}
    else{u.blocked=!!u.blocked;u.monthlyValue=+u.monthlyValue||0;u.dueDay=+u.dueDay||10;u.accessUntil=u.accessUntil||''}
  });
  DB.charges.forEach(c=>{c.status=c.status||(c.paid?'pago':'pendente');c.paid=c.status==='pago'});
}
normalizeDB();save();
let session=localStorage.getItem('difit-session')||sessionStorage.getItem('difit-session')||'';
let view='inicio', authMode='login';
let libFilter='Todos', libCat='Todas', libSearch='', builder={id:null,name:'',alunoId:'',items:[]};
let selectedAlunoId='', chatWith='', payChargeId='', editingChargeId='', chargeAlunoId='', finFilter='todas', alunoFormOpen=false;
let exec=null, timerInt=null, timerLeft=0, elapsedInt=null, receiptReading=false;
let theme=localStorage.getItem('difit-theme')||'dark';document.documentElement.dataset.theme=theme;
window.toggleTheme=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('difit-theme',theme);document.documentElement.dataset.theme=theme;render()};

const me=()=>DB.users.find(u=>u.id===session);
const allExercises=()=>EXERCISES.concat((DB.customExercises||[]).map(e=>({...e,mgroup:e.mgroup||grupoMFIT(e.group),cats:e.cats&&e.cats.length?e.cats:categoriasPadrao(e.name,e.group,e.equip),tipo:e.tipo||tipoExercicio(e.equip)})));
const exById=id=>allExercises().find(e=>e.id===id)||{name:'Exercício',group:'',equip:''};
/* Animações dos exercícios: ilustrações RepDB (free tier, uso no app com crédito).
   Duas poses (início/pico) em crossfade = efeito GIF; pose única fica estática. */
const GIF_BASE='exercicios/';
/* Animações RepDB novas da v33 são carregadas do endereço oficial
   (exercise-dataset.com/images/flat/, free tier com crédito mantido),
   sem subir 386 arquivos ao repositório. Locais ficam só as imagens
   que já existiam antes da v33 (lista abaixo). Se a imagem remota
   falhar, a pose restante vira pose única; se as duas falharem,
   resta a miniatura ▶. */
const ANIM_REMOTE_BASE='https://exercise-dataset.com/images/flat/';
const ANIM_LOCAL=new Set(['barbell-curl-peak.webp', 'barbell-curl-start.webp', 'barbell-row-peak.webp', 'barbell-row-start.webp', 'bench-dips-peak.webp', 'bench-dips-start.webp', 'bench-press-peak.webp', 'bench-press-start.webp', 'bicep-curl-peak.webp', 'bicep-curl-start.webp', 'crunches-peak.webp', 'crunches-start.webp', 'cycling-main.webp', 'db-lunge-peak.webp', 'db-lunge-start.webp', 'deadlift-peak.webp', 'deadlift-start.webp', 'dumbbell-front-raise-peak.webp', 'dumbbell-front-raise-start.webp', 'dumbbell-shoulder-press-peak.webp', 'dumbbell-shoulder-press-start.webp', 'elliptical-trainer-main.webp', 'hammer-curl-peak.webp', 'hammer-curl-start.webp', 'hip-abduction-peak.webp', 'hip-abduction-start.webp', 'hip-thrust-peak.webp', 'hip-thrust-start.webp', 'incline-db-press-peak.webp', 'incline-db-press-start.webp', 'incline-treadmill-walk-main.webp', 'lat-pulldown-peak.webp', 'lat-pulldown-start.webp', 'lateral-raise-peak.webp', 'lateral-raise-start.webp', 'leg-curl-peak.webp', 'leg-curl-start.webp', 'leg-extension-peak.webp', 'leg-extension-start.webp', 'leg-press-peak.webp', 'leg-press-start.webp', 'lying-leg-raise-peak.webp', 'lying-leg-raise-start.webp', 'pec-deck-peak.webp', 'pec-deck-start.webp', 'plank-main.webp', 'push-up-peak.webp', 'push-up-start.webp', 'romanian-deadlift-peak.webp', 'romanian-deadlift-start.webp', 'rowing-machine-peak.webp', 'rowing-machine-start.webp', 'seated-cable-row-peak.webp', 'seated-cable-row-start.webp', 'skull-crusher-peak.webp', 'skull-crusher-start.webp', 'squat-peak.webp', 'squat-start.webp', 'standing-calf-raise-peak.webp', 'standing-calf-raise-start.webp', 'stationary-bike-main.webp', 'tricep-pushdown-peak.webp', 'tricep-pushdown-start.webp']);
const animSrc=(slug,pose)=>{const f=`${slug}-${pose}.webp`;return (ANIM_LOCAL.has(f)?GIF_BASE:ANIM_REMOTE_BASE)+f};
window.animImgErro=img=>{const pai=img.parentElement;img.remove();if(pai){const resto=pai.querySelector('img');if(resto){resto.classList.remove('pose-b');resto.classList.add('pose-a','single')}}};
/* Vídeos próprios do DiFit (personagem da personal Diana, músculos em destaque),
   salvos por exercício em exercicios/videos/<slug>.mp4. Peito e Agachamento
   aprovados em 28/12/2026; Costas e Pernas (6 segundos, movimento completo) aprovados
   em 29/12/2026; demais grupos entram conforme forem aprovados. */
/* incline-treadmill-walk fora do VIDEO_EX desde 29/12/2026: vídeo da Diana estava ao contrário (de costas para o painel); exibe animação RepDB até refazer no Flow após 23/01/2027. Arquivo mantido em exercicios/videos/. */
const VIDEO_EX=new Set(['bench-press','incline-db-press','pec-deck','push-up','squat','lat-pulldown','barbell-row','seated-cable-row','deadlift','leg-press','leg-extension','leg-curl','db-lunge','standing-calf-raise','romanian-deadlift','sumo-squat','sumo-deadlift','dumbbell-shoulder-press','lateral-raise','dumbbell-front-raise','barbell-curl','bicep-curl','hammer-curl','tricep-pushdown','skull-crusher','bench-dips','plank','crunches','lying-leg-raise','hip-thrust','hip-abduction','stationary-bike','elliptical-trainer','rowing-machine']);
/* Animações ilustradas temporárias (RepDB free tier, com crédito) para os
   exercícios que ainda não têm vídeo da Diana: slug do DiFit -> [id RepDB,
   nº de poses]. Duas poses alternam em looping (efeito GIF); pose única
   ganha movimento suave. Serão substituídas pelos vídeos da Diana. */
const ANIM_EX={'db-bench-press':['db-bench-press',2],'incline-barbell-press':['incline-bench-press',2],'db-fly':['db-fly',2],'cable-crossover':['cable-fly',2],'neutral-grip-pulldown':['close-grip-lat-pulldown',2],'underhand-pulldown':['reverse-grip-lat-pulldown',2],'one-arm-db-row':['single-arm-db-row',2],'t-bar-row':['t-bar-row',2],'cable-pullover':['straight-arm-pulldown',2],'bulgarian-split-squat':['bulgarian-split-squat',2],'hack-squat':['hack-squat',2],'seated-leg-curl':['seated-leg-curl',2],'hip-adduction':['hip-adduction',2],'seated-calf-raise':['seated-calf-raise',2],'barbell-shoulder-press':['seated-barbell-overhead-press',2],'cable-lateral-raise':['cable-lateral-raise',2],'reverse-fly':['machine-reverse-fly',2],'db-shrug':['db-shrug',2],'preacher-curl':['preacher-curl',2],'incline-db-curl':['incline-db-curl',2],'concentration-curl':['concentration-curl',2],'overhead-tricep-extension':['overhead-tricep-extension',2],'tricep-kickback':['tricep-kickback',2],'parallel-bar-dips':['dips',2],'reverse-crunch':['reverse-crunches',2],'side-plank':['side-plank',1],'cable-crunch':['cable-crunch',2],'russian-twist':['russian-twist',2],'cable-glute-kickback':['cable-kickback',2],'cable-hip-abduction':['standing-hip-abduction',2],'cable-diagonal-abduction':['standing-hip-abduction',2],'glute-bridge':['glute-bridge',2],'single-leg-hip-thrust':['single-leg-hip-thrust',2],'stair-climber':['stair-climber',1],'battle-ropes':['battle-ropes',1],'treadmill-run':['treadmill-running',1],'decline-barbell-press':['decline-bench-press-barbell',2],'decline-db-press':['decline-bench-press',2],'smith-bench-press':['smith-machine-bench-press',2],'smith-incline-press':['smith-machine-incline-bench-press',2],'machine-chest-press':['chest-press-machine',2],'incline-db-fly':['db-fly',2],'low-cable-fly':['cable-fly',2],'high-cable-fly':['cable-fly',2],'single-arm-cable-fly':['cable-fly',2],'db-pullover':['db-pullover',2],'incline-push-up':['push-up',2],'decline-push-up':['decline-push-up',2],'knee-push-up':['knee-push-ups',2],'wall-push-up':['wall-push-ups',2],'db-floor-press':['floor-press',2],'squeeze-press':['db-svend-press',2],'kettlebell-bench-press':['db-bench-press',2],'band-chest-press':['banded-push-up',2],'band-chest-fly':['cable-fly',2],'landmine-press':['landmine-press',2],'pull-up':['pull-up',2],'assisted-pull-up':['assisted-pull-ups',2],'band-assisted-pull-up':['band-assisted-pull-ups',2],'v-bar-pulldown':['v-bar-lat-pulldown',2],'wide-grip-pulldown':['wide-grip-pull-ups',2],'close-grip-pulldown':['close-grip-lat-pulldown',2],'single-arm-lat-pulldown':['one-arm-lat-pulldown',2],'machine-row':['chest-supported-machine-row',2],'smith-row':['smith-machine-bent-over-row',2],'high-cable-row':['seated-cable-row',2],'single-arm-cable-row':['one-arm-seated-cable-row',2],'inverted-row':['inverted-row',2],'landmine-row':['t-bar-row',2],'kettlebell-row':['one-arm-kettlebell-row',2],'band-row':['banded-standing-row',2],'db-pullover-back':['db-pullover',2],'hyperextension':['back-extension',2],'good-morning':['good-morning',2],'trap-bar-deadlift':['hex-bar-deadlift',2],'barbell-shrug':['shrug',2],'chest-supported-db-row':['chest-supported-db-row',2],'smith-squat':['smith-machine-squat',2],'front-squat':['front-squat',2],'goblet-squat':['goblet-squat',2],'box-squat':['box-squat',2],'wall-sit':['wall-sit',1],'horizontal-leg-press':['horizontal-leg-press',2],'single-leg-press':['single-leg-press',2],'walking-lunge':['walking-lunge',2],'reverse-lunge':['reverse-lunge',2],'lateral-lunge':['lunge',2],'step-up':['step-ups',2],'sissy-squat':['sissy-squat',2],'nordic-curl':['nordic-hamstring-curl',2],'leg-press-calf-raise':['hack-squat-calf-raise',2],'smith-calf-raise':['smith-machine-calf-raise',2],'single-leg-calf-raise':['single-leg-calf-raise',2],'tibialis-raise':['kettlebell-tibialis-raise',2],'band-squat':['banded-squat',2],'cable-hip-adduction':['hip-adduction',2],'standing-cable-leg-curl':['leg-curl',2],'single-leg-extension':['single-leg-extension',2],'single-leg-curl':['single-leg-lying-leg-curl',2],'reverse-hack-squat':['hack-squat',2],'kettlebell-squat':['kettlebell-squat',2],'machine-shoulder-press':['machine-shoulder-press',2],'arnold-press':['arnold-press',2],'single-arm-kettlebell-press':['one-arm-kettlebell-shoulder-press',2],'incline-lateral-raise':['lateral-raise',2],'band-lateral-raise':['lateral-raise',2],'barbell-front-raise':['barbell-front-raise',2],'cable-front-raise':['cable-front-raise',2],'plate-front-raise':['dumbbell-front-raise',2],'barbell-upright-row':['upright-row',2],'db-upright-row':['dumbbell-upright-row',2],'face-pull':['face-pull',2],'db-reverse-fly':['dumbbell-reverse-fly',2],'cable-reverse-fly':['cable-reverse-fly',2],'cable-external-rotation':['cable-external-rotation',2],'band-external-rotation':['band-shoulder-external-rotation',2],'machine-shrug':['smith-machine-shrug',2],'smith-shoulder-press':['smith-machine-shoulder-press',2],'y-raise':['lateral-raise',2],'standing-overhead-press':['seated-barbell-overhead-press',2],'machine-lateral-raise':['lateral-raise',2],'ez-bar-curl':['ez-bar-curl',2],'cable-curl':['cable-curl',2],'rope-hammer-curl':['cable-hammer-curl',2],'single-arm-cable-curl':['cable-curl',2],'spider-curl':['spider-curl',2],'twenty-one-curl':['barbell-curl',2],'kettlebell-curl':['kettlebell-curl',2],'band-curl':['banded-standing-curl',2],'reverse-curl':['reverse-curl',2],'zottman-curl':['zottman-curl',2],'machine-curl':['machine-bicep-curl',2],'single-arm-preacher-curl':['one-arm-dumbbell-preacher-curl',2],'drag-curl':['drag-curl',2],'cross-body-hammer-curl':['cross-body-hammer-curl',2],'simultaneous-db-curl':['bicep-curl',2],'rope-tricep-pushdown':['tricep-pushdown',2],'straight-bar-pushdown':['tricep-pushdown',2],'single-arm-pushdown':['single-arm-tricep-pushdown',2],'cable-overhead-extension':['cable-overhead-tricep-extension',2],'barbell-overhead-extension':['barbell-overhead-extension',2],'db-skull-crusher':['db-skull-crusher',2],'close-grip-bench-press':['close-grip-bench-press',2],'diamond-push-up':['push-up',2],'assisted-dip':['assisted-dips',2],'cable-tricep-kickback':['cable-tricep-kickback',2],'rope-overhead-extension':['cable-overhead-tricep-extension',2],'band-tricep-extension':['overhead-tricep-extension',2],'machine-tricep-extension':['machine-triceps-extension',2],'single-arm-overhead-extension':['single-arm-dumbbell-overhead-tricep-extension',2],'machine-crunch':['machine-seated-crunch',2],'bicycle-crunch':['bicycle-crunch',2],'hanging-knee-raise':['hanging-knee-raise',2],'hanging-leg-raise':['hanging-leg-raise',2],'jackknife-sit-up':['jackknife-sit-up',2],'mountain-climber':['mountain-climbers',2],'dead-bug':['dead-bug',2],'hollow-hold':['hollow-body-hold',1],'plank-shoulder-tap':['plank',1],'dynamic-plank':['plank',1],'oblique-crunch':['cross-body-crunch',2],'cable-woodchopper':['russian-twist',2],'decline-sit-up':['decline-crunch',2],'ab-wheel-rollout':['ab-wheel-rollout',2],'v-up':['v-sit',1],'scissor-kicks':['scissor-kicks',2],'flutter-kicks':['flutter-kicks',2],'bear-crawl':['bear-crawl',2],'band-crunch':['crunches',2],'machine-torso-rotation':['torso-twists',1],'machine-hip-thrust':['hip-thrust',2],'smith-hip-thrust':['smith-machine-hip-thrust',2],'frog-pump':['glute-bridge',2],'seated-band-abduction':['banded-seated-hip-abduction',2],'standing-band-abduction':['banded-standing-hip-abduction',2],'monster-walk':['banded-lateral-walk',2],'single-leg-romanian-deadlift':['single-leg-romanian-deadlift',2],'db-romanian-deadlift':['romanian-deadlift',2],'machine-glute-kickback':['glute-kickback',2],'machine-hip-extension':['glute-kickback',2],'standing-hip-abduction':['standing-hip-abduction',2],'glute-step-up':['step-ups',2],'band-hip-thrust':['banded-hip-thrust',2],'band-clamshell':['banded-clamshell',2],'band-fire-hydrant':['banded-fire-hydrant',2],'donkey-kick':['glute-kickback',2],'feet-elevated-glute-bridge':['glute-bridge',2],'kettlebell-sumo-squat':['db-sumo-squat',2],'side-lying-hip-abduction':['side-lying-hip-abduction',2],'barbell-glute-bridge':['barbell-glute-bridge',2],'treadmill-walk':['incline-treadmill-walk',1],'treadmill-intervals':['treadmill-running',1],'recumbent-bike':['stationary-bike',1],'upright-bike':['stationary-bike',1],'air-bike':['air-bike',1],'jump-rope':['jump-rope',1],'jumping-jack':['jumping-jacks',2],'burpee':['burpees',1],'running-in-place':['running',1],'high-knees':['high-knees',1],'butt-kicks':['heel-flicks',1],'aerobic-step':['step-ups',2],'swimming':['running',1],'water-aerobics':['jumping-jacks',2],'reverse-elliptical':['elliptical-trainer',1],'cross-trainer':['elliptical-trainer',1],'ski-erg':['ski-erg',2],'outdoor-walk':['walking',1],'wrist-curl':['wrist-curl',2],'reverse-wrist-curl':['db-reverse-wrist-curl',2],'farmers-walk':['dumbbell-farmers-walk',1],'dead-hang':['dead-hang',1],'hand-grip-squeeze':['plate-pinch',2],'db-pronation-supination':['wrist-curl',2],'kettlebell-swing':['kettlebell-swing',2],'db-thruster':['thruster',2],'db-snatch':['snatch',2],'turkish-get-up':['kettlebell-turkish-get-ups',2],'renegade-row':['renegade-row',2],'wall-ball':['wall-ball',1],'sled-push':['sled-push',1],'db-clean':['clean',2],'wall-chest-stretch':['doorway-chest-stretch',1],'behind-back-chest-stretch':['doorway-chest-stretch',1],'kneeling-lat-stretch':['bench-lat-stretch',1],'cat-cow-stretch':['cat-cow',1],'knees-to-chest-stretch':['knee-to-chest-stretch',1],'wall-biceps-stretch':['banded-chest-stretch',1],'overhead-triceps-stretch':['overhead-triceps-stretch',1],'standing-quad-stretch':['standing-quad-stretch',1],'seated-hamstring-stretch':['seated-straddle-stretch',1],'wall-calf-stretch':['standing-calf-stretch',1],'seated-adductor-stretch':['seated-straddle-stretch',1],'hip-flexor-stretch':['kneeling-hip-flexor-stretch',1],'figure-four-stretch':['banded-figure-4-stretch',1],'pigeon-stretch':['pigeon-stretch',1],'cross-body-shoulder-stretch':['cross-body-shoulder-stretch',1],'upper-trap-stretch':['neck-side-stretch',1],'cobra-stretch':['cobra-stretch',1],'side-bend-stretch':['pilates-side-bend',2],'wrist-forearm-stretch':['kneeling-wrist-stretch',1],'neck-side-stretch':['neck-side-stretch',1],'stick-shoulder-mobility':['banded-shoulder-stretch',1],'shoulder-circles':['banded-shoulder-stretch',1],'quadruped-thoracic-rotation':['cat-cow',1],'side-lying-thoracic-rotation':['pilates-spine-twist',2],'hip-9090-mobility':['90-90-switch',2],'hip-circles':['hip-abduction',2],'ankle-wall-mobility':['banded-ankle-stretch',1],'wrist-mobility-quadruped':['kneeling-wrist-stretch',1],'assisted-deep-squat':['deep-squat-hold',1],'standing-spine-mobility':['cat-cow',1],'chest-opener-rotation':['doorway-chest-stretch',1],'neck-mobility-yes-no':['neck-side-stretch',1],'hip-mobility-march':['hip-abduction',2],'seated-knee-mobility':['leg-extension',2],'wall-arm-slides':['banded-shoulder-stretch',1],'scapular-push-up-mobility':['push-up',2],'seated-trunk-rotation':['seated-spinal-twist',1],'finger-hand-mobility':['kneeling-wrist-stretch',1],'pilates-hundred':['pilates-roll-down',2],'pilates-roll-up':['pilates-roll-down',2],'pilates-single-leg-circle':['pilates-leg-pull-front',2],'pilates-rolling-ball':['pilates-roll-over',2],'pilates-single-leg-stretch':['pilates-leg-pull-front',2],'pilates-double-leg-stretch':['pilates-leg-pull-back',2],'pilates-scissors':['scissor-kicks',2],'pilates-spine-stretch':['pilates-spine-stretch-forward',2],'pilates-saw':['pilates-saw',2],'pilates-swan':['back-extension',2],'pilates-single-leg-kick':['pilates-kneeling-side-kick',2],'pilates-shoulder-bridge':['glute-bridge',2],'pilates-side-kick':['pilates-kneeling-side-kick',2],'pilates-teaser':['v-sit',1],'pilates-swimming':['back-extension',2],'pilates-push-up':['push-up',2],'pilates-double-leg-circle':['pilates-leg-pull-back',2],'pilates-spine-twist':['pilates-spine-twist',2],'pilates-open-leg-rocker':['pilates-roll-over',2],'pilates-control-balance':['pilates-leg-pull-back',2],'chair-stand-break':['bodyweight-squat',2],'seated-heel-raise':['seated-calf-raise',2],'seated-knee-extension':['leg-extension',2],'seated-chest-opener':['doorway-chest-stretch',1],'seated-scapular-retraction':['seated-cable-row',2],'seated-shoulder-shrug':['shrug',2],'desk-wrist-flexion':['wrist-curl',2],'band-finger-extension':['kneeling-wrist-stretch',1],'seated-march':['high-knees',1],'seated-gentle-twist':['seated-spinal-twist',1],'seated-side-bend':['pilates-side-bend',2],'deep-breathing-arm-raise':['lateral-raise',2],'office-walk-break':['walking',1],'chair-squat':['bodyweight-squat',2],'seated-overhead-reach':['dumbbell-shoulder-press',2],'hand-wrist-relaxation':['kneeling-wrist-stretch',1],'band-seated-row':['banded-standing-row',2],'band-door-lat-pulldown':['lat-pulldown',2],'band-shoulder-press':['dumbbell-shoulder-press',2],'band-front-raise':['dumbbell-front-raise',2],'band-hammer-curl':['hammer-curl',2],'band-overhead-triceps':['overhead-tricep-extension',2],'band-knee-extension':['banded-terminal-knee-extension',2],'band-standing-leg-curl':['leg-curl',2],'band-knee-glute-bridge':['banded-glute-bridge',2],'band-woodchopper':['russian-twist',2],'jump-squat':['jump-squat',2],'jumping-lunge':['lunge',2],'push-up-shoulder-tap':['push-up',2],'plank-db-row':['single-arm-db-row',2],'kettlebell-deadlift':['kettlebell-deadlift',2],'single-arm-kettlebell-swing':['one-arm-kettlebell-swing',2],'suitcase-carry':['suitcase-carry',1],'lateral-step-up':['step-ups',2],'db-squat-to-press':['thruster',2],'medicine-ball-rotation':['russian-twist',2],'medicine-ball-slam':['medicine-ball-slam',2],'lateral-shuffle':['banded-lateral-walk',2],'aerobic-dance':['jumping-jacks',2],'stair-walking':['stair-climber',1],'brisk-walking':['walking',1],'outdoor-jogging':['running',1],'outdoor-cycling':['cycling',1],'band-rowing-cardio':['banded-standing-row',2],'chair-supported-squat':['bodyweight-squat',2],'sofa-incline-push-up':['push-up',2],'sofa-hip-thrust':['hip-thrust',2],'backpack-row':['barbell-row',2],'bottle-shoulder-press':['dumbbell-shoulder-press',2],'backpack-curl':['bicep-curl',2],'sofa-dips':['bench-dips',2],'step-calf-raise-home':['bodyweight-calf-raise',2],'barbell-wrist-curl':['barbell-wrist-curl',2],'barbell-reverse-wrist-curl':['db-reverse-wrist-curl',2],'wrist-roller':['wrist-roller',2],'plate-pinch-hold':['plate-pinch',2],'cable-wrist-curl':['cable-wrist-curl',2],'band-wrist-extension':['db-reverse-wrist-curl',2]};
const animDe=e=>ANIM_EX[e.gif]||[e.gif,e.poses];
function exThumb(e,cls){
  if(!e||!e.gif)return `<div class="ex-thumb ${cls||''}">▶</div>`;
  if(VIDEO_EX.has(e.gif))return `<button type="button" class="ex-thumb gif video ${cls||''}" onclick="showGif('${e.id}')" aria-label="Ver vídeo de ${esc(e.name)}"><video src="${GIF_BASE}videos/${e.gif}.mp4" poster="${GIF_BASE}videos/${e.gif}.jpg" autoplay loop muted playsinline preload="metadata"></video></button>`;
  const [slug,poses]=animDe(e);
  const img=(pose,extra)=>`<img src="${animSrc(slug,pose)}" alt="" loading="lazy" class="${extra}" onerror="animImgErro(this)">`;
  return `<button type="button" class="ex-thumb gif ${cls||''}" onclick="showGif('${e.id}')" aria-label="Ver animação de ${esc(e.name)}">▶${img(poses===1?'main':'start',poses===1?'pose-a single':'pose-a')}${poses===2?img('peak','pose-b'):''}</button>`;
}
window.showGif=id=>{
  const e=exById(id);if(!e.gif)return;
  let m=document.querySelector('#gif-modal');if(m)m.remove();
  m=document.createElement('div');m.id='gif-modal';m.className='gif-modal';
  const temVideo=VIDEO_EX.has(e.gif);
  m.innerHTML=`<div class="gif-card"><button class="gif-close" onclick="document.querySelector('#gif-modal').remove()" aria-label="Fechar">×</button>
  ${temVideo?`<video class="ex-video" src="${GIF_BASE}videos/${e.gif}.mp4" autoplay loop muted playsinline controls poster="${GIF_BASE}videos/${e.gif}.jpg"></video>`
  :(()=>{const [slug,poses]=animDe(e);return `<div class="ex-thumb gif big">▶<img src="${animSrc(slug,poses===1?'main':'start')}" alt="${esc(e.name)}" class="pose-a${poses===1?' single':''}" onerror="animImgErro(this)">${poses===2?`<img src="${animSrc(slug,'peak')}" alt="" class="pose-b" onerror="animImgErro(this)">`:''}</div>`})()}
  <h3>${esc(e.name)}</h3><small>${esc(e.mgroup||e.group)} · ${esc(e.equip)}${e.cats&&e.cats.length?' · '+esc(e.cats.join(', ')):''}</small>
  ${temVideo?'<p class="credit">Vídeo DiFit · músculos trabalhados em destaque</p>':'<p class="credit">Exercise data by <a href="https://repdb.co" rel="nofollow" target="_blank">RepDB (repdb.co)</a></p>'}</div>`;
  m.addEventListener('click',ev=>{if(ev.target===m)m.remove()});
  document.body.appendChild(m);ativarAnimacoes();
};

/* Looping das animações (efeito GIF): alterna a classe .peak a cada
   650ms apenas nos thumbs visíveis na tela (IntersectionObserver),
   pausando os fora da tela — lista longa sem custo. JS em vez de
   animação CSS porque a regra global de prefers-reduced-motion
   desligava o crossfade em alguns aparelhos (bug v33). */
const animVisiveis=new Set();
const animObserver=('IntersectionObserver' in window)?new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)animVisiveis.add(en.target);else{animVisiveis.delete(en.target);en.target.classList.remove('peak')}})},{rootMargin:'80px'}):null;
let animTimer=null;
function ativarAnimacoes(){
  document.querySelectorAll('.ex-thumb.gif:not(.video)').forEach(el=>{if(animObserver)animObserver.observe(el);else animVisiveis.add(el)});
  if(!animTimer)animTimer=setInterval(()=>{if(document.hidden)return;animVisiveis.forEach(el=>{if(el.isConnected)el.classList.toggle('peak');else animVisiveis.delete(el)})},650);
}

const myAlunos=()=>DB.users.filter(u=>u.role==='aluno'&&u.personalId===session);
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3000)};
const userById=id=>DB.users.find(u=>u.id===id);
const alunoCharges=id=>DB.charges.filter(c=>c.alunoId===id).sort((a,b)=>a.due<b.due?-1:1);
const openCharges=id=>alunoCharges(id).filter(c=>c.status!=='pago');
const daysUntil=d=>Math.round((new Date(d+'T12:00:00')-new Date(today()+'T12:00:00'))/864e5);
function chargeInfo(c){
  if(c.status==='pago')return{key:'pago',label:'Pago',cls:'ok'};
  if(c.status==='aguardando')return{key:'aguardando',label:'Comprovante em análise',cls:'wait'};
  if(c.status==='recusado')return{key:'recusado',label:'Comprovante recusado',cls:'late'};
  const d=daysUntil(c.due);
  if(d<0)return{key:'atrasada',label:'Atrasada há '+(-d)+' dia'+(d===-1?'':'s'),cls:'late'};
  if(d===0)return{key:'vence-hoje',label:'Vence hoje',cls:'wait'};
  if(d<=7)return{key:'vencendo',label:'Vence em '+d+' dia'+(d===1?'':'s'),cls:'wait'};
  return{key:'pendente',label:'Pendente',cls:'wait'};
}
const chargeTag=c=>{const i=chargeInfo(c);return `<span class="tag ${i.cls}">${i.label}</span>`};
const fmtDT=ts=>ts?new Date(ts).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
function notify(to,text){DB.messages.push({id:uid(),from:session,to,text,at:Date.now()})}
async function copyText(t,msg){
  try{await navigator.clipboard.writeText(t);toast(msg||'Copiado ✓')}
  catch(e){prompt('Copie:',t)}
}
window.copyText=copyText;
/* Comprovantes: arquivo guardado neste aparelho (IndexedDB). */
const idbOpen=()=>new Promise((res,rej)=>{
  const r=indexedDB.open('difit-comprovantes',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('files');
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
});
async function receiptPut(id,file){
  try{const db=await idbOpen();await new Promise((res,rej)=>{
    const tx=db.transaction('files','readwrite');tx.objectStore('files').put(file,id);
    tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});return true}
  catch(e){return false}
}
async function receiptGet(id){
  try{const db=await idbOpen();return await new Promise((res,rej)=>{
    const rq=db.transaction('files').objectStore('files').get(id);
    rq.onsuccess=()=>res(rq.result||null);rq.onerror=()=>rej(rq.error)})}
  catch(e){return null}
}
async function receiptDelete(id){
  try{const db=await idbOpen();db.transaction('files','readwrite').objectStore('files').delete(id)}catch(e){}
}

/* ---------- Comprovantes organizados p/ pasta do Drive ----------
   Estrutura pedida: DiFit — Comprovantes / aluno / período / data.
   Nesta versão local (sem servidor) o app NÃO grava sozinho no
   Google Drive do personal: ele organiza, padroniza o nome do
   arquivo e exporta um zip já com as pastas aluno/período para o
   personal guardar no Drive (baixar ou compartilhar para o Drive).
   Quando houver backend/login Google, o envio direto usa exatamente
   driveReceiptPath() como destino (Drive API: criar as pastas
   aluno/período dentro de DRIVE_PASTA e subir o arquivo com esse
   nome), sem mudar a organização. */
const DRIVE_PASTA='DiFit — Comprovantes';
const slugNome=t=>String(t||'aluno').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'aluno';
const receiptPeriodo=c=>(c.due||'').slice(0,7)||
  new Date(c.receipt?.at||Date.now()).toISOString().slice(0,7);
const receiptData=c=>(c.receiptCheck&&c.receiptCheck.date)||
  new Date(c.paidAt||c.receipt?.at||Date.now()).toISOString().slice(0,10);
const receiptExt=c=>{
  const t=c.receipt?.type||'';
  if(t==='application/pdf')return '.pdf';
  if(t==='image/png')return '.png';
  if(t==='image/webp')return '.webp';
  const m=/\.[A-Za-z0-9]{2,5}$/.exec(c.receipt?.name||'');
  return m?m[0].toLowerCase():'.jpg';
};
const receiptFileName=c=>{
  const a=userById(c.alunoId);
  const valor=Number(c.value||0).toFixed(2).replace('.',',');
  return `${slugNome(a?.name)}_${receiptPeriodo(c)}_${receiptData(c)}_R$${valor}${receiptExt(c)}`;
};
const driveReceiptPath=c=>{
  const a=userById(c.alunoId);
  return `${DRIVE_PASTA}/${a?.name||'Aluno'}/${receiptPeriodo(c)}/${receiptFileName(c)}`;
};
function organizedReceipts(){
  const ids=new Set(myAlunos().map(a=>a.id));
  return DB.charges.filter(c=>c.receipt&&ids.has(c.alunoId))
    .sort((x,y)=>driveReceiptPath(x).localeCompare(driveReceiptPath(y),'pt-BR'));
}

/* ---------- Servidor e sincronização entre aparelhos ----------
   Backend: Google Apps Script + planilha no Drive do dono (ver
   backend/Codigo.gs e backend/INSTALACAO.md), sem conta nova e sem
   custo. Com BACKEND_URL preenchido, login/cadastro/avaliação/
   pedido de senha falam com o servidor e cada save() sincroniza o
   que mudou; o estado do servidor é a verdade, sem apagar edição
   local ainda não enviada. Sem servidor ou sem internet, tudo
   continua neste aparelho (modo local/reserva) e sincroniza depois. */
function backendUrl(){
  return BACKEND_URL||localStorage.getItem('difit-backend-url')||'';
}
function backendAtivo(){return !!backendUrl()}
let backendToken=localStorage.getItem('difit-token')||sessionStorage.getItem('difit-token')||'';
let syncSnapshot=null;
try{syncSnapshot=JSON.parse(localStorage.getItem('difit-sync-snapshot'))||null}catch(e){}
let syncRevision=parseInt(localStorage.getItem('difit-sync-revision')||'0',10)||0;
let syncStatus=backendAtivo()?'pendente':'local'; /* local|ok|pendente|sincronizando|erro|offline */
let lastSyncAt=parseInt(localStorage.getItem('difit-last-sync')||'0',10)||0;
let syncTimer=null,syncing=false,syncDeNovo=false;
const SYNC=window.DiFitSync;

async function apiBackend(action,data,comToken=true){
  const url=backendUrl();
  if(!url)throw new Error('servidor não ligado');
  /* text/plain evita preflight CORS, que o Apps Script não responde */
  const resp=await fetch(url,{method:'POST',
    headers:{'Content-Type':'text/plain;charset=utf-8'},
    body:JSON.stringify({action,token:comToken?backendToken:'',data:data||{}})});
  if(!resp.ok)throw new Error('servidor respondeu '+resp.status);
  const json=await resp.json();
  if(json&&json.sessaoExpirada){
    backendToken='';localStorage.removeItem('difit-token');sessionStorage.removeItem('difit-token');
  }
  return json;
}
function guardarToken(token,lembrar){
  backendToken=token||'';
  if(lembrar){localStorage.setItem('difit-token',backendToken);sessionStorage.removeItem('difit-token')}
  else{sessionStorage.setItem('difit-token',backendToken);localStorage.removeItem('difit-token')}
}
function guardarSnapshot(){
  try{
    localStorage.setItem('difit-sync-snapshot',JSON.stringify(syncSnapshot));
    localStorage.setItem('difit-sync-revision',String(syncRevision));
    localStorage.setItem('difit-last-sync',String(lastSyncAt));
  }catch(e){}
}
function dadosLocaisReais(db){
  return (db.users||[]).some(u=>u.email&&!/@difit\.app$/.test(u.email));
}
function aplicarEstadoServidor(resp,opcoes={}){
  /* opcoes.excluir: operações já enviadas nesta sincronização —
     o servidor já decidiu sobre elas, não reaplicar por cima */
  if(!resp||!resp.state)return false;
  if(opcoes.primeiro&&dadosLocaisReais(DB)&&!localStorage.getItem('difit-db-backup-pre-servidor')){
    /* nunca perder o que estava só neste aparelho */
    try{localStorage.setItem('difit-db-backup-pre-servidor',JSON.stringify(DB))}catch(e){}
  }
  const mescla=opcoes.primeiro
    ?{db:SYNC.clone(resp.state),pendentes:0}
    :SYNC.mesclarEstado(DB,resp.state,syncSnapshot,opcoes.excluir);
  DB=mescla.db;
  normalizeDB();
  syncSnapshot=SYNC.snapshot(resp.state);
  syncRevision=resp.revision||syncRevision;
  lastSyncAt=Date.now();
  localStorage.setItem('difit-db',JSON.stringify(DB));
  guardarSnapshot();
  if(resp.user&&!session)session=resp.user.id;
  return mescla.pendentes>0;
}
function editandoFormulario(){
  const a=document.activeElement;
  return a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.type!=='checkbox';
}
async function sincronizarServidor(motivo){
  if(!backendAtivo()||!backendToken||!session)return false;
  if(syncing){syncDeNovo=true;return false}
  if(!navigator.onLine){syncStatus='offline';return false}
  syncing=true;syncStatus='sincronizando';
  try{
    if(!syncSnapshot){
      const r=await apiBackend('estado');
      if(!r.ok)throw new Error(r.erro||'falha ao baixar');
      aplicarEstadoServidor(r);
    }
    const ops=SYNC.diff(DB,syncSnapshot);
    let resp;
    if(ops.length){
      resp=await apiBackend('sincronizar',{ops});
      if(!resp.ok)throw new Error(resp.erro||'falha ao sincronizar');
      /* senha confirmada pelo servidor: troca pela marca neste aparelho */
      const recusadas=new Set((resp.recusadas||[]).map(r=>r.colecao+':'+r.id));
      ops.forEach(op=>{
        if(op.colecao==='users'&&op.dados&&op.dados.pass&&!recusadas.has('users:'+op.id)){
          const u=DB.users.find(x=>x.id===op.id);
          if(u)u.pass=SYNC.MARCA_SENHA;
        }
      });
      if(resp.recusadas&&resp.recusadas.length){
        console.warn('DiFit: operações recusadas pelo servidor',resp.recusadas);
        toast('Algumas alterações não foram aceitas pelo servidor: '+resp.recusadas[0].motivo);
      }
    }else{
      resp=await apiBackend('estado');
      if(!resp.ok)throw new Error(resp.erro||'falha ao baixar');
    }
    const tinhaPendente=aplicarEstadoServidor(resp,{excluir:ops.map(op=>op.colecao+':'+op.id)});
    syncStatus=tinhaPendente?'pendente':'ok';
    if(!editandoFormulario()&&me())render();
    return true;
  }catch(e){
    syncStatus=navigator.onLine?'erro':'offline';
    console.warn('DiFit: sincronização falhou',e);
    return false;
  }finally{
    syncing=false;
    if(syncDeNovo){syncDeNovo=false;agendarSincronizacao(300)}
  }
}
agendarSincronizacao=(ms=900)=>{
  if(!backendAtivo()||!backendToken||!session)return;
  syncStatus=navigator.onLine?'pendente':'offline';
  clearTimeout(syncTimer);
  syncTimer=setTimeout(()=>sincronizarServidor('mudanca-local'),ms);
};
window.sincronizarAgora=async()=>{
  toast('Sincronizando…');
  const ok=await sincronizarServidor('manual');
  toast(ok?'Tudo sincronizado ✓':'Não consegui sincronizar agora — fica guardado neste aparelho e tento de novo sozinho');
  render();
};
window.addEventListener('online',()=>agendarSincronizacao(300));
window.addEventListener('offline',()=>{syncStatus='offline'});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)agendarSincronizacao(300);
});
setInterval(()=>{if(!document.hidden)agendarSincronizacao(0)},45000);

/* Comprovante: sobe o arquivo para o Drive do personal (pasta por
   aluno/período/data) e baixa de lá quando não está neste aparelho. */
function blobParaBase64(blob){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>res(String(r.result).split(',')[1]||'');
    r.onerror=()=>rej(r.error);
    r.readAsDataURL(blob);
  });
}
async function enviarComprovanteServidor(c,file){
  if(!backendAtivo()||!backendToken||!c||!file)return false;
  try{
    const resp=await apiBackend('enviarComprovante',{
      chargeId:c.id,periodo:receiptPeriodo(c),nomeArquivo:receiptFileName(c),
      tipo:file.type||c.receipt?.type||'',base64:await blobParaBase64(file)});
    if(resp.ok&&resp.charge&&resp.charge.receipt){
      c.receipt={...c.receipt,...resp.charge.receipt};
      return true;
    }
    console.warn('DiFit: comprovante não subiu',resp.erro);
  }catch(e){console.warn('DiFit: comprovante não subiu',e)}
  return false;
}
async function baixarComprovanteServidor(c){
  if(!backendAtivo()||!backendToken||!c||!c.receipt||!c.receipt.driveId)return null;
  try{
    const resp=await apiBackend('baixarComprovante',{chargeId:c.id});
    if(!resp.ok||!resp.base64)return null;
    const bin=atob(resp.base64),bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    const blob=new Blob([bytes],{type:resp.tipo||c.receipt.type||'application/octet-stream'});
    receiptPut(c.receipt.id,blob); /* guarda neste aparelho também */
    return blob;
  }catch(e){return null}
}

/* Migração: envia ao servidor os dados que estavam só neste
   aparelho (backup pré-servidor ou banco local atual). */
window.migrarDadosLocais=async()=>{
  const u=me();
  if(!u||u.role!=='personal'){toast('Só o personal migra os dados');return}
  if(!backendAtivo()||!backendToken){toast('Entre com o servidor ligado para migrar');return}
  let origem=null;
  try{origem=JSON.parse(localStorage.getItem('difit-db-backup-pre-servidor'))}catch(e){}
  if(!origem||!dadosLocaisReais(origem))origem=DB;
  if(!dadosLocaisReais(origem)){toast('Não há dados locais reais para migrar (só contas de teste)');return}
  if(!confirm('Enviar os alunos, treinos e cobranças que estavam neste aparelho para o servidor? Rodar de novo não duplica.'))return;
  toast('Migrando dados para o servidor…');
  try{
    const resp=await apiBackend('migrar',{db:origem});
    if(!resp.ok){toast(resp.erro||'Migração não concluída');return}
    aplicarEstadoServidor(resp,{primeiro:false});
    const r=resp.relatorio||{};
    toast('Migração pronta ✓ '+(r.alunosCriados||0)+' aluno(s) criado(s), '+
      (r.alunosReaproveitados||0)+' reaproveitado(s), '+(r.dados||0)+' itens enviados');
    if(r.ignorados&&r.ignorados.length)console.warn('DiFit migração, ignorados:',r.ignorados);
    render();
  }catch(e){toast('Sem conexão para migrar agora. Tente de novo com internet.')}
};
function syncCardHTML(u){
  if(!backendAtivo()){
    return `<div class="demo">Os dados ficam <b>neste aparelho</b> nesta versão (sem servidor). Para personal e alunos compartilharem em aparelhos diferentes, será preciso ligar um backend depois.</div>`;
  }
  const rotulo={ok:'✓ Tudo sincronizado',pendente:'⏳ Alterações aguardando envio',
    sincronizando:'⏳ Sincronizando…',erro:'⚠ Não consegui sincronizar — tento de novo sozinho',
    offline:'📴 Sem internet — guardado neste aparelho',local:'Neste aparelho'}[syncStatus]||syncStatus;
  const quando=lastSyncAt?' · última sincronização '+fmtDT(lastSyncAt):'';
  const temBackup=!!localStorage.getItem('difit-db-backup-pre-servidor');
  return `<div class="card"><h3>☁ Servidor e sincronização</h3>
    <p class="sub" style="margin:8px 0 0"><b>${rotulo}</b>${quando}.<br>
    Personal e alunos compartilham treinos, cobranças, comprovantes e mensagens entre aparelhos. Sem internet, continua neste aparelho e sincroniza ao voltar.</p>
    <button class="btn ghost mt" onclick="sincronizarAgora()">Sincronizar agora</button>
    ${u.role==='personal'?`<label class="checkline" style="margin-top:14px"><input type="checkbox" ${u.notifyEmail!==false?'checked':''} onchange="toggleNotifyEmail(this.checked)"> Avisar por e-mail (nova avaliação, comprovante, pedido de senha)</label>
    <button class="btn ghost mt" onclick="migrarDadosLocais()">⬆ Enviar dados deste aparelho para o servidor${temBackup?' (inclui o que estava aqui antes)':''}</button>`:''}
  </div>`;
}
window.toggleNotifyEmail=on=>{
  const u=me();if(!u)return;
  u.notifyEmail=!!on;save();
  toast(on?'Avisos por e-mail ligados ✉':'Avisos por e-mail desligados');
};
/* Zip simples (sem compressão) gerado no aparelho, pastas de verdade. */
const CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;
  for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=buf=>{let c=0xFFFFFFFF;
  for(let i=0;i<buf.length;i++)c=CRC_TABLE[(c^buf[i])&0xFF]^(c>>>8);
  return (c^0xFFFFFFFF)>>>0};
function makeZip(files){ /* files: [{path, data:Uint8Array, date:Date}] */
  const enc=new TextEncoder(),chunks=[],central=[];let offset=0;
  const dos=d=>{const t=d instanceof Date?d:new Date();
    return {time:(t.getHours()<<11)|(t.getMinutes()<<5)|Math.floor(t.getSeconds()/2),
      date:((Math.max(1980,t.getFullYear())-1980)<<9)|((t.getMonth()+1)<<5)|t.getDate()}};
  for(const f of files){
    const name=enc.encode(f.path),crc=crc32(f.data),{time,date}=dos(f.date);
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);
    h.setUint16(6,0x0800,true); /* UTF-8 */
    h.setUint16(8,0,true);h.setUint16(10,time,true);h.setUint16(12,date,true);
    h.setUint32(14,crc,true);h.setUint32(18,f.data.length,true);
    h.setUint32(22,f.data.length,true);h.setUint16(26,name.length,true);
    chunks.push(new Uint8Array(h.buffer),name,f.data);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);
    c.setUint16(8,0x0800,true);c.setUint16(10,0,true);
    c.setUint16(12,time,true);c.setUint16(14,date,true);
    c.setUint32(16,crc,true);c.setUint32(20,f.data.length,true);
    c.setUint32(24,f.data.length,true);c.setUint16(28,name.length,true);
    c.setUint32(42,offset,true);
    central.push(new Uint8Array(c.buffer),name);
    offset+=30+name.length+f.data.length;
  }
  const centralSize=central.reduce((s,c)=>s+c.length,0);
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
  end.setUint32(12,centralSize,true);end.setUint32(16,offset,true);
  return new Blob([...chunks,...central,new Uint8Array(end.buffer)],{type:'application/zip'});
}
async function buildReceiptsZip(){
  const list=organizedReceipts(),files=[],usados=new Set(),linhas=[];
  for(const c of list){
    const blob=await receiptGet(c.receipt.id)||await baixarComprovanteServidor(c);
    if(!blob)continue;
    let path=driveReceiptPath(c),n=2;
    while(usados.has(path)){path=driveReceiptPath(c).replace(/(\.[^.]+)$/,'-'+(n++)+'$1')}
    usados.add(path);
    files.push({path,data:new Uint8Array(await blob.arrayBuffer()),
      date:new Date(receiptData(c)+'T12:00:00')});
    const a=userById(c.alunoId);
    linhas.push([a?.name||'',receiptPeriodo(c),receiptData(c),c.desc,
      Number(c.value||0).toFixed(2).replace('.',','),c.status,path].join(';'));
    c.receipt.exportedAt=Date.now();
  }
  if(!files.length)return null;
  const enc=new TextEncoder();
  files.unshift({path:`${DRIVE_PASTA}/LEIA-ME.txt`,date:new Date(),data:enc.encode(
    'Comprovantes do DiFit, organizados por aluno / período / data.\n'+
    'Guarde esta pasta no Google Drive. Cada aluno tem sua pasta e, dentro,\n'+
    'uma pasta por período (ano-mês do vencimento), com o comprovante nomeado\n'+
    'aluno_período_data_valor. O índice completo está em indice.csv.\n')});
  files.push({path:`${DRIVE_PASTA}/indice.csv`,date:new Date(),
    data:enc.encode('aluno;periodo;data;descricao;valor;status;arquivo\n'+linhas.join('\n')+'\n')});
  save();
  return {blob:makeZip(files),count:files.length-2};
}
window.exportReceipts=async(compartilhar)=>{
  const u=me();if(!u||u.role!=='personal')return;
  toast('Preparando comprovantes organizados…');
  const zip=await buildReceiptsZip();
  if(!zip){toast('Nenhum comprovante guardado neste aparelho ainda');return}
  const nome='DiFit-Comprovantes-'+today()+'.zip';
  const file=new File([zip.blob],nome,{type:'application/zip'});
  if(compartilhar&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({title:'Comprovantes DiFit',files:[file]});
      toast(zip.count+' comprovante(s) compartilhado(s) ✓');render();return}
    catch(e){if(e&&e.name==='AbortError')return}
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(zip.blob);a.download=nome;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast(zip.count+' comprovante(s) baixado(s) em zip organizado ✓');
  render();
};
function receiptsTreeHTML(){
  const list=organizedReceipts();
  if(!list.length)return '<div class="card empty">Nenhum comprovante enviado ainda. Quando o aluno enviar, ele entra aqui organizado por aluno, período e data.</div>';
  let html='',alunoAtual='',periodoAtual='';
  for(const c of list){
    const a=userById(c.alunoId),periodo=receiptPeriodo(c);
    if(a?.name!==alunoAtual){alunoAtual=a?.name||'';periodoAtual='';
      html+=`<h3 class="receipt-aluno">📁 ${esc(alunoAtual)}</h3>`}
    if(periodo!==periodoAtual){periodoAtual=periodo;
      html+=`<p class="receipt-periodo">📂 ${esc(periodo)}</p>`}
    html+=`<div class="item receipt-row"><div class="avatar">🧾</div>
      <div class="grow"><h3>${esc(receiptFileName(c))}</h3>
      <small>${esc(c.desc)} · ${money(c.value)} · ${esc(c.status)}${c.receipt.exportedAt?' · ✓ exportado':''}</small></div>
      <button class="btn small ghost" onclick="viewReceipt('${c.id}')">Ver</button></div>`;
  }
  return html;
}
/* Pix copia-e-cola (BR Code) gerado no próprio aparelho.
   É só a cobrança para o aluno pagar no banco dele: não há
   confirmação bancária automática nesta versão local. */
const pixNorm=(t,max)=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().slice(0,max);
function pixPayload(personal,charge){
  const tlv=(id,v)=>id+String(v.length).padStart(2,'0')+v;
  const txid=('DIFIT'+charge.id).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,25);
  let p=tlv('00','01')
    +tlv('26',tlv('00','br.gov.bcb.pix')+tlv('01',personal.pixKey.trim()))
    +tlv('52','0000')+tlv('53','986')
    +tlv('54',Number(charge.value).toFixed(2))
    +tlv('58','BR')
    +tlv('59',pixNorm(personal.pixName||personal.name,25)||'DIFIT')
    +tlv('60',pixNorm(personal.pixCity,15)||'BRASIL')
    +tlv('62',tlv('05',txid))+'6304';
  let crc=0xFFFF;
  for(let i=0;i<p.length;i++){crc^=p.charCodeAt(i)<<8;
    for(let j=0;j<8;j++)crc=(crc&0x8000)?((crc<<1)^0x1021):(crc<<1);crc&=0xFFFF}
  return p+crc.toString(16).toUpperCase().padStart(4,'0');
}

/* ---------- Leitura automática do comprovante Pix ----------
   Ao enviar o comprovante, o app lê o texto no próprio aparelho
   (OCR para imagem, extração de texto para PDF) e reconhece valor,
   destinatário, data e ID da transação (E2E). Se valor, destino e
   data conferirem com a cobrança e o comprovante não tiver sido
   usado antes, a cobrança é baixada e o acesso liberado pelo
   período correspondente. Se algo divergir, cai para aprovação
   manual do personal. NÃO é confirmação bancária: é leitura do
   comprovante, sem consulta ao banco. */
const normTxt=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const pad2=n=>String(n).padStart(2,'0');
function moneyBR(s){
  const v=parseFloat(String(s).replace(/\./g,'').replace(',','.'));
  return isNaN(v)?null:Math.round(v*100)/100;
}
function parseReceiptText(raw){
  const lines=String(raw||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const text=lines.join('\n');
  /* Valor: prefere o rotulado ("Valor pago: R$ 150,00"); senão o 1º R$. */
  const values=[];
  for(const m of text.matchAll(/R\$\s*(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/gi)){
    const v=moneyBR(m[1]);if(v!==null&&!values.includes(v))values.push(v);
  }
  let value=null;
  const labeled=text.match(/(?:valor(?:\s+(?:pago|do\s+pix|da\s+transa\w+|transferido|enviado))?|quantia|total)\D{0,24}?R?\$?\s*(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/i);
  if(labeled)value=moneyBR(labeled[1]);
  if(value===null&&values.length)value=values[0];
  /* Data: dd/mm/aaaa, aaaa-mm-dd ou "28 de dezembro de 2026". */
  const months={janeiro:1,fevereiro:2,marco:3,abril:4,maio:5,junho:6,julho:7,agosto:8,setembro:9,outubro:10,novembro:11,dezembro:12};
  const dates=[];
  const pushDate=(y,m,d,idx)=>{y=+y;m=+m;d=+d;
    if(y>=2020&&y<=2100&&m>=1&&m<=12&&d>=1&&d<=31)
      dates.push({iso:y+'-'+pad2(m)+'-'+pad2(d),idx})};
  for(const m of text.matchAll(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})\b/g))pushDate(m[3],m[2],m[1],m.index);
  for(const m of text.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g))pushDate(m[1],m[2],m[3],m.index);
  for(const m of text.matchAll(/\b(\d{1,2})\s+de\s+(janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\s+de\s+(\d{4})\b/gi))
    pushDate(m[3],months[normTxt(m[2]).toLowerCase()]||0,m[1],m.index);
  let date='';
  if(dates.length){
    const labeledIdx=text.search(/\b(data|realizado em|efetuado em|pago em)\b/i);
    dates.sort((a,b)=>a.idx-b.idx);
    date=(labeledIdx>=0?(dates.find(d=>d.idx>=labeledIdx)||dates[0]):dates[0]).iso;
  }
  const timeM=text.match(/\b([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?\b/);
  const time=timeM?pad2(+timeM[1])+':'+timeM[2]:'';
  /* ID da transação Pix (E2E): E + 31 caracteres. */
  let e2e='';
  const e2eM=text.match(/\bE\d{8}\d{12}[A-Za-z0-9]{11}\b/)||text.match(/\bE[0-9A-Za-z]{31}\b/);
  if(e2eM)e2e=e2eM[0].toUpperCase();
  else{
    const idM=text.match(/(?:id|c[oó]digo|identificador)(?:\s+da)?\s*(?:transa\w+|pix)?\s*[:\-]?\s*([A-Za-z0-9]{16,40})/i);
    if(idM)e2e=idM[1].toUpperCase();
  }
  /* Destinatário: linha rotulada ou a linha seguinte ao rótulo. */
  let recipient='';
  const labelRe=/^(destinat[aá]rio|favorecido|recebedor|quem recebeu|recebido por|nome(?:\s+do\s+recebedor)?|para)\s*[:\-]?\s*(.*)$/i;
  for(let i=0;i<lines.length;i++){
    const m=lines[i].match(labelRe);
    if(!m)continue;
    let rest=(m[2]||'').trim();
    if(rest.length<3&&lines[i+1]&&!labelRe.test(lines[i+1]))rest=lines[i+1].trim();
    if(rest.length>=3&&!/(banco|ag[eê]ncia|conta|chave|cpf|cnpj)/i.test(rest)){recipient=rest;break}
  }
  /* Chaves Pix que aparecem no texto. */
  const keys=[];
  for(const m of text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g))keys.push(m[0].toLowerCase());
  for(const m of text.matchAll(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi))keys.push(m[0].toLowerCase());
  for(const m of text.matchAll(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g))keys.push(m[0]);
  for(const m of text.matchAll(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g))keys.push(m[0]);
  return {value,values,date,time,recipient,keys,e2e,text:text.slice(0,3000)};
}
function nameMatchesReceipt(expected,parsed){
  const tokens=normTxt(expected).split(/[^A-Z0-9]+/).filter(t=>t.length>=3&&!['DE','DA','DO','DAS','DOS'].includes(t));
  if(!tokens.length)return false;
  const lines=(parsed.recipient?[parsed.recipient]:[]).concat(parsed.text.split('\n'));
  const tokenHit=(token,words)=>words.some(w=>w===token||(w.length>=3&&token.startsWith(w))||(w.length===1&&token[0]===w));
  return lines.some(line=>{
    const words=normTxt(line).split(/[^A-Z0-9]+/).filter(Boolean);
    if(!tokenHit(tokens[0],words))return false;
    return tokens.length===1||tokens.slice(1).some(t=>tokenHit(t,words));
  });
}
function keyMatchesReceipt(pixKey,parsed){
  const key=String(pixKey||'').trim();if(!key)return false;
  const textLow=parsed.text.toLowerCase();
  if(key.includes('@')||/^[0-9a-f-]{36}$/i.test(key))return textLow.includes(key.toLowerCase());
  const digits=key.replace(/\D/g,'');
  if(digits.length>=10){
    const textDigits=parsed.text.replace(/\D/g,'');
    if(textDigits.includes(digits))return true;
    if(digits.length>11&&textDigits.includes(digits.slice(-11)))return true;
    /* CPF/CNPJ mascarado no comprovante (***.456.789-**). */
    for(const line of parsed.text.split('\n')){
      if(!/(chave|cpf|cnpj)/i.test(line)||!line.includes('*'))continue;
      const masked=line.replace(/\D/g,'');
      if(masked.length>=6&&digits.includes(masked))return true;
    }
  }
  return false;
}
function receiptPeriodStart(c){
  if(c.createdAt)return new Date(c.createdAt).toISOString().slice(0,10);
  const d=new Date(c.due+'T12:00:00');d.setDate(d.getDate()-45);
  return d.toISOString().slice(0,10);
}
function chargeValidUntil(c){
  const due=new Date(c.due+'T12:00:00');
  let y=due.getFullYear(),m=due.getMonth()+1;if(m>11){m=0;y++}
  const day=Math.min(due.getDate(),new Date(y,m+1,0).getDate());
  return y+'-'+pad2(m+1)+'-'+pad2(day);
}
function applyPayment(c,via){
  c.status='pago';c.paid=true;c.method='pix';c.paidAt=Date.now();c.approvedAt=Date.now();c.paidVia=via;
  c.validUntil=chargeValidUntil(c);
  const a=userById(c.alunoId);
  if(a&&(!a.accessUntil||c.validUntil>a.accessUntil))a.accessUntil=c.validUntil;
  return c.validUntil;
}
function checkReceipt(c,personal,parsed,hash){
  const checks={},divergences=[];
  if(parsed.value===null){checks.valor=null;divergences.push('Valor não reconhecido no comprovante')}
  else if(parsed.value+0.005>=c.value)checks.valor=true;
  else{checks.valor=false;divergences.push('Valor lido '+money(parsed.value)+' é menor que a cobrança de '+money(c.value))}
  if(nameMatchesReceipt(personal.pixName||personal.name,parsed)||keyMatchesReceipt(personal.pixKey,parsed))checks.destino=true;
  else if(parsed.recipient||parsed.keys.length){checks.destino=false;
    divergences.push('Destinatário lido ('+(parsed.recipient||parsed.keys[0])+') não confere com '+(personal.pixName||personal.name))}
  else{checks.destino=null;divergences.push('Destinatário não reconhecido no comprovante')}
  const start=receiptPeriodStart(c);
  if(!parsed.date){checks.data=null;divergences.push('Data não reconhecida no comprovante')}
  else if(parsed.date<start){checks.data=false;
    divergences.push('Data lida '+fmtDate(parsed.date)+' é anterior à emissão da cobrança ('+fmtDate(start)+')')}
  else if(parsed.date>today()){checks.data=false;
    divergences.push('Data lida '+fmtDate(parsed.date)+' está no futuro')}
  else checks.data=true;
  const reused=DB.charges.some(o=>o.id!==c.id&&(
    (parsed.e2e&&o.receiptCheck&&o.receiptCheck.e2e===parsed.e2e&&['pago','aguardando'].includes(o.status))||
    (hash&&o.receipt&&o.receipt.hash===hash&&o.status==='pago')));
  checks.reuso=!reused;
  if(reused)divergences.push('Este comprovante/transação já foi usado em outra cobrança');
  return {checks,divergences,ok:Object.values(checks).every(v=>v===true)};
}
const scriptCache={};
function loadExternalScript(src,globalName){
  if(window[globalName])return Promise.resolve(window[globalName]);
  if(scriptCache[src])return scriptCache[src];
  scriptCache[src]=new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src=src;s.async=true;
    const timer=setTimeout(()=>reject(new Error('tempo esgotado ao carregar o leitor')),45000);
    s.onload=()=>{clearTimeout(timer);window[globalName]?resolve(window[globalName]):reject(new Error('leitor não carregou'))};
    s.onerror=()=>{clearTimeout(timer);delete scriptCache[src];reject(new Error('sem internet para carregar o leitor'))};
    document.head.appendChild(s);
  });
  return scriptCache[src];
}
async function ocrReceiptImage(src){
  const T=await loadExternalScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js','Tesseract');
  const {data}=await T.recognize(src,'por');
  return (data&&data.text)||'';
}
async function extractReceiptText(file){
  if(file.type==='application/pdf'){
    const lib=await loadExternalScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','pdfjsLib');
    lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await lib.getDocument({data:await file.arrayBuffer()}).promise;
    let text='';
    for(let p=1;p<=Math.min(pdf.numPages,5);p++){
      const page=await pdf.getPage(p);
      const tc=await page.getTextContent();
      text+=tc.items.map(it=>it.str+(it.hasEOL?'\n':' ')).join('')+'\n';
    }
    if(text.trim().length>=20)return {text,source:'pdf'};
    /* PDF escaneado (sem texto): desenha a 1ª página e lê com OCR. */
    const page=await pdf.getPage(1);
    const viewport=page.getViewport({scale:2});
    const canvas=document.createElement('canvas');
    canvas.width=viewport.width;canvas.height=viewport.height;
    await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
    return {text:await ocrReceiptImage(canvas),source:'pdf-ocr'};
  }
  return {text:await ocrReceiptImage(file),source:'ocr'};
}
async function fileHash(file){
  try{
    const buf=await file.arrayBuffer();
    if(crypto&&crypto.subtle){
      const digest=await crypto.subtle.digest('SHA-256',buf);
      return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
    }
    const bytes=new Uint8Array(buf);let h=5381;
    for(let i=0;i<bytes.length;i++)h=((h<<5)+h+bytes[i])>>>0;
    return 'fnv'+h.toString(16)+'-'+file.size;
  }catch(e){return ''}
}
function receiptCheckHTML(c){
  const r=c.receiptCheck;if(!r)return '';
  const mark=v=>v===true?'✓':v===false?'✗':'?';
  const parts=[];
  if(r.value!==null&&r.value!==undefined)parts.push(mark(r.checks.valor)+' valor '+money(r.value));
  if(r.recipient)parts.push(mark(r.checks.destino)+' destino '+esc(r.recipient));
  if(r.date)parts.push(mark(r.checks.data)+' data '+fmtDate(r.date)+(r.time?' '+r.time:''));
  if(r.e2e)parts.push('ID '+esc(r.e2e.slice(0,12))+'…');
  let html=parts.length?`<small>🤖 Leitura automática: ${parts.join(' · ')}</small>`:'';
  if(r.autoApproved)html+=`<small>✅ Liberado automaticamente · acesso válido até ${fmtDate(c.validUntil)}</small>`;
  else if(c.status==='aguardando'&&r.divergences&&r.divergences.length)
    html+=r.divergences.map(d=>`<small>⚠ ${esc(d)}</small>`).join('');
  return html;
}

/* ---------- Música para treino: rádio de academia ----------
   Streams públicos online (sem paywall), conferidos um a um.
   Um único elemento de áudio fora das telas: continua tocando
   ao navegar pelo app. Tocar numa rádio para a outra. */
const RADIOS=[
 {name:'FMV FIT Radio',genre:'Alta energia · workout',icon:'🔥',group:'academia',url:'https://radio.webicdp.com/listen/fmvfitradiohighenergy/radio.mp3'},
 {name:'WorkoutTime',genre:'Hits para treinar',icon:'🏋',group:'academia',url:'https://stream.zeno.fm/60pg6mi67hytv'},
 {name:'Gong FM Workout',genre:'Workout · dance',icon:'⚡',group:'academia',url:'https://frontend.streamonkey.net/gongfm-workout/stream/aacp'},
 {name:'Europa 2 Fitness',genre:'Fitness · dance hits',icon:'💃',group:'academia',url:'https://stream.bauermedia.sk/fitness-hi.aac'},
 {name:'Power 181',genre:'Top 40 · pop',icon:'🎤',group:'academia',url:'https://listen.181fm.com/181-power_128k.mp3'},
 {name:'Techno Club 181',genre:'Techno · EDM',icon:'🎧',group:'academia',url:'https://listen.181fm.com/181-technoclub_128k.mp3'},
 {name:'The Rock 181',genre:'Rock pesado',icon:'🎸',group:'academia',url:'https://listen.181fm.com/181-hardrock_128k.mp3'},
 {name:'Hunter FM Pop',genre:'Pop · Brasil',icon:'🇧🇷',group:'academia',url:'https://live.hunter.fm/pop_normal'},
 /* Evangélicas para treinar: streams públicos conferidos um a um (28/12/2026). */
 {name:'Beats Gospel Brasil',genre:'Evangélica · gospel Brasil',icon:'✝️',group:'evangelica',url:'https://stm30.xcast.com.br:7924/stream'},
 {name:'Boost Radio',genre:'Evangélica · hip hop cristão',icon:'🙌',group:'evangelica',url:'https://gateway.cdnstream1.com/boost-live'},
 {name:'Air1',genre:'Evangélica · worship internacional',icon:'🕊️',group:'evangelica',url:'https://maestro.emfcdn.com/stream_for/air1/airable/aac'},
 {name:'Rádio Capital Gospel',genre:'Evangélica · louvor',icon:'🎶',group:'evangelica',url:'https://radiosnet.site/stream/radiocapitalgospel'},
 {name:'Rádio Central Gospel',genre:'Evangélica · louvor',icon:'🎵',group:'evangelica',url:'https://radiosnet.site/stream/radiocentralgospel'},
 {name:'Grande Rio Gospel',genre:'Evangélica · louvores',icon:'📻',group:'evangelica',url:'https://stm4.xcast.com.br:6858/stream'},
 {name:'Nova Rádio IPB',genre:'Evangélica · louvor presbiteriano',icon:'⛪',group:'evangelica',url:'https://sc4s.cdn.upx.com:9000/stream'}
];
let radioFilter=localStorage.getItem('difit-radio-filter')||'todas';
if(!['todas','academia','evangelica'].includes(radioFilter))radioFilter='todas';
window.setRadioFilter=f=>{radioFilter=f;localStorage.setItem('difit-radio-filter',f);render()};
let radioIdx=parseInt(localStorage.getItem('difit-radio')??'-1',10);
if(!(radioIdx>=0&&radioIdx<RADIOS.length))radioIdx=-1;
let radioState='parado'; /* parado|carregando|tocando|pausado|erro */
const radioAudio=new Audio();radioAudio.preload='none';
function radioStatusText(){
  if(radioIdx<0)return 'Escolha uma rádio abaixo para começar';
  const n=RADIOS[radioIdx].name;
  return {carregando:'Conectando em '+n+'…',tocando:'Tocando agora: '+n,
    pausado:'Pausado: '+n,erro:'Não foi possível tocar '+n+'. Tente outra rádio.',
    parado:'Escolha uma rádio abaixo'}[radioState];
}
function radioUI(){
  document.querySelectorAll('[data-radio-btn]').forEach(b=>{const i=+b.dataset.radioBtn;
    const active=i===radioIdx&&(radioState==='tocando'||radioState==='carregando');
    b.textContent=(i===radioIdx&&radioState==='tocando')?'⏸':(i===radioIdx&&radioState==='carregando')?'…':'▶';
    b.classList.toggle('on',active)});
  document.querySelectorAll('[data-radio-row]').forEach(r=>
    r.classList.toggle('on',+r.dataset.radioRow===radioIdx&&radioState!=='parado'));
  const st=$('#radio-status');if(st)st.textContent=radioStatusText();
  const now=$('#radio-now');if(now&&radioIdx>=0)now.textContent=RADIOS[radioIdx].name;
  const eq=$('#radio-eq');if(eq)eq.classList.toggle('on',radioState==='tocando');
  const html=miniPlayer(),mini=$('#mini-player');
  if(mini)mini.outerHTML=html;
  else if(html){const nv=document.querySelector('.nav');if(nv)nv.insertAdjacentHTML('beforebegin',html)}
  document.body.classList.toggle('has-mini',!!miniPlayer());
}
window.toggleRadio=i=>{
  if(i===radioIdx&&radioState==='tocando'){radioAudio.pause();radioState='pausado';radioUI();return}
  radioIdx=i;localStorage.setItem('difit-radio',String(i));
  radioState='carregando';radioUI();
  radioAudio.src=RADIOS[i].url;radioAudio.load();
  const fail=()=>{if(radioState==='carregando'){radioState='erro';radioUI();toast('Não foi possível tocar essa rádio agora')}};
  radioAudio.play().then(()=>{if(radioState==='carregando'){radioState='tocando';radioUI()}}).catch(fail);
  try{if('mediaSession' in navigator){
    navigator.mediaSession.metadata=new MediaMetadata({title:RADIOS[i].name,
      artist:'DiFit · Música para treino',album:'Rádio de academia'});
    navigator.mediaSession.setActionHandler('play',()=>toggleRadio(radioIdx));
    navigator.mediaSession.setActionHandler('pause',()=>toggleRadio(radioIdx));
    navigator.mediaSession.setActionHandler('stop',()=>stopRadio());
  }}catch(e){}
};
window.stopRadio=()=>{radioAudio.pause();radioAudio.removeAttribute('src');radioAudio.load();
  radioState='parado';radioUI()};
radioAudio.addEventListener('playing',()=>{radioState='tocando';radioUI()});
radioAudio.addEventListener('waiting',()=>{if(radioState==='tocando'){radioState='carregando';radioUI()}});
radioAudio.addEventListener('error',()=>{if(radioState==='carregando'||radioState==='tocando'){
  radioState='erro';radioUI();toast('A rádio parou. Tente outra.')}});
function miniPlayer(){
  if(radioIdx<0||radioState==='parado'||view==='musica'||!me())return '';
  const r=RADIOS[radioIdx];
  const label={tocando:'Tocando agora',carregando:'Conectando…',erro:'Erro ao tocar',pausado:'Pausado'}[radioState]||'';
  return `<div class="mini-player" id="mini-player"><span class="mp-icon">${r.icon}</span>
  <div class="mp-grow" onclick="go('musica')" role="button" aria-label="Abrir música para treino">
  <b>${esc(r.name)}</b><small>${label} · toque para abrir</small></div>
  <button class="mp-btn" data-radio-btn="${radioIdx}" onclick="toggleRadio(${radioIdx})"
    aria-label="Tocar ou pausar">${radioState==='tocando'?'⏸':radioState==='carregando'?'…':'▶'}</button>
  <button class="mp-x" onclick="stopRadio()" aria-label="Fechar player">✕</button></div>`;
}
function vMusica(u){
  const heroIdx=radioIdx>=0?radioIdx:0;
  return `${header(u,'Música para treino','Rádio de academia: escolha o estilo e aperte o play. Continua tocando enquanto você navega no app e treina.')}
  <div class="hero radio-hero"><span class="pill">🎧 Rádio de academia</span>
    <h1 class="mt" id="radio-now">${radioIdx>=0?esc(RADIOS[radioIdx].name):'Escolha sua rádio'}</h1>
    <p class="sub" id="radio-status">${radioStatusText()}</p>
    <div style="display:flex;align-items:center;gap:14px">
      <button class="radio-play big ${radioState==='tocando'||radioState==='carregando'?'on':''}"
        data-radio-btn="${heroIdx}" onclick="toggleRadio(${heroIdx})"
        aria-label="Tocar ou pausar">${radioState==='tocando'?'⏸':radioState==='carregando'?'…':'▶'}</button>
      <span class="eq ${radioState==='tocando'?'on':''}" id="radio-eq" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="sub" style="margin:0">${radioIdx>=0?esc(RADIOS[radioIdx].genre):RADIOS.length+' rádios para escolher'}</span>
    </div></div>
  ${exec?`<button class="btn ghost mb" onclick="go('executar')">← Voltar ao treino em andamento</button>`:''}
  <h2>Escolha a rádio</h2>
  <div class="chips" role="tablist" aria-label="Filtrar rádios">
    <button class="chip ${radioFilter==='todas'?'on':''}" onclick="setRadioFilter('todas')">Todas</button>
    <button class="chip ${radioFilter==='academia'?'on':''}" onclick="setRadioFilter('academia')">🏋 Academia</button>
    <button class="chip ${radioFilter==='evangelica'?'on':''}" onclick="setRadioFilter('evangelica')">✝️ Evangélicas</button>
  </div>
  ${[['academia','🏋 Academia'],['evangelica','✝️ Evangélicas para treinar']]
    .filter(([g])=>radioFilter==='todas'||radioFilter===g)
    .map(([g,label])=>`<h2 class="radio-group">${label}</h2>`+RADIOS.map((r,i)=>({r,i}))
      .filter(({r})=>r.group===g)
      .map(({r,i})=>`<div class="item radio-row ${i===radioIdx&&radioState!=='parado'?'on':''}" data-radio-row="${i}">
    <div class="avatar">${r.icon}</div>
    <div class="grow"><h3>${esc(r.name)}</h3><small>${esc(r.genre)}</small></div>
    <button class="radio-play ${i===radioIdx&&(radioState==='tocando'||radioState==='carregando')?'on':''}"
      data-radio-btn="${i}" onclick="toggleRadio(${i})"
      aria-label="Tocar ${esc(r.name)}">${i===radioIdx&&radioState==='tocando'?'⏸':i===radioIdx&&radioState==='carregando'?'…':'▶'}</button>
  </div>`).join('')).join('')}
  <div class="demo">As rádios são transmissões públicas online e precisam de internet. Se uma não tocar no seu aparelho, escolha outra da lista.</div>`;
}


const ICONS={
 inicio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>',
 treinos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/></svg>',
 exercicios:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
 progresso:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
 mais:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>'};

const logoHorizontalSrc=()=>'logo-difit-horizontal'+(theme==='light'?'-clara':'')+'.png?v=21';
function logo(){return `<div class="logo"><img class="logo-img" src="${logoHorizontalSrc()}" alt="DiFit Personal Trainer"></div>`}
function nav(){
  const items=[['inicio','Início'],['treinos','Treinos'],['exercicios','Exercícios'],['progresso','Progresso'],['mais','Mais']];
  return `<nav class="nav">${items.map(([v,l])=>`<button class="${view===v?'on':''}" onclick="go('${v}')">${ICONS[v]}${l}</button>`).join('')}</nav>`;
}
const PERSONAL_VIEWS=['alunos','aluno','montar','solicitacoes'];
window.go=v=>{
  closeTopOverlays();
  const u=me();if(!u)return;
  if(u.role==='aluno'&&u.blocked&&!['bloqueado','financeiro','chat','mais','musica'].includes(v)){
    view='bloqueado';render();toast('Acesso bloqueado pelo personal');return}
  if(u.role!=='personal'&&PERSONAL_VIEWS.includes(v)){
    view='inicio';render();toast('Área exclusiva do personal');return}
  view=v;render();window.scrollTo(0,0)
};
window.openAluno=id=>{selectedAlunoId=id;go('aluno')};

function render(){
  clearInterval(timerInt);clearInterval(elapsedInt);
  const u=me();
  if(!u){renderAuth();return}
  if(u.role==='aluno'&&u.blocked&&!['financeiro','chat','mais','musica'].includes(view))view='bloqueado';
  if(u.role!=='personal'&&PERSONAL_VIEWS.includes(view))view='inicio';
  const screens={inicio:vInicio,treinos:vTreinos,exercicios:vExercicios,progresso:vProgresso,mais:vMais,
    alunos:vAlunos,aluno:vAluno,montar:vMontar,solicitacoes:vSolicitacoes,executar:vExecutar,chat:vChat,financeiro:vFinanceiro,
    medidas:vMedidas,musica:vMusica,bloqueado:vBloqueado};
  $('#app').innerHTML=`<main class="screen">${(screens[view]||vInicio)(u)}</main>${u.blocked?'':miniPlayer()}${nav()}${payModal(u)}${receiptReading?`<div class="gif-modal"><div class="gif-card receipt-card center">
    <div class="spinner" aria-hidden="true"></div>
    <h3>Lendo seu comprovante…</h3>
    <p class="sub">Reconhecendo valor, destinatário e data para liberar seu acesso. Pode levar alguns segundos.</p></div></div>`:''}`;
  document.body.classList.toggle('has-mini',!!miniPlayer());ativarAnimacoes();
  if(view==='executar'&&exec){const tick=()=>{const el=$('#elapsed');if(!el)return;const s2=Math.floor((Date.now()-exec.started)/1000);el.textContent=Math.floor(s2/60)+'m '+String(s2%60).padStart(2,'0')+'s'};tick();elapsedInt=setInterval(tick,1000)}
}

/* ---------- Compartilhar o DiFit / convite ---------- */
const APP_URL='https://difit.vercel.app';
async function shareLink(title,text,url){
  if(navigator.share){
    try{await navigator.share({title,text,url});return}catch(e){
      if(e&&e.name==='AbortError')return}
  }
  /* Sem compartilhamento nativo: folha própria com copiar link e WhatsApp. */
  document.querySelector('.share-sheet')?.remove();
  const wa='https://wa.me/?text='+encodeURIComponent(text+' '+url);
  const el=document.createElement('div');
  el.className='share-sheet';
  el.innerHTML=`<div class="share-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>${esc(title)}</h3>
    <p class="sub">${esc(text)}</p>
    <div class="copyrow"><input readonly value="${esc(url)}" aria-label="Link">
    <button class="btn small lime" data-copy>Copiar link</button></div>
    <a class="btn mt" href="${wa}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  el.querySelector('[data-copy]').onclick=async()=>{
    try{await navigator.clipboard.writeText(url);toast('Link copiado!')}
    catch(e){el.querySelector('input').select();document.execCommand('copy');toast('Link copiado!')}
    el.remove()};
  document.body.appendChild(el);
}
window.shareApp=()=>shareLink('DiFit Personal Trainer',
  'Conheça o DiFit: o personal monta o treino, o aluno executa e os dois acompanham a evolução. Abra no navegador e instale na tela inicial:',
  APP_URL);
const SHARE_ICON='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="m7.5 8 4.5-4.5L16.5 8"/><path d="M5 13v6a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6"/></svg>';
function shareBtn(){return `<button class="theme-btn share-btn" onclick="shareApp()" aria-label="Compartilhar o DiFit" title="Compartilhar o DiFit">${SHARE_ICON}</button>`}

/* ---------- Contato direto (dados ocultos, só os botões) ---------- */
const WHATS_ICON='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91C21.95 6.45 17.5 2 12.04 2m0 18.03a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.07.81.82-3-.2-.3a8.08 8.08 0 0 1-1.24-4.31c0-4.47 3.64-8.1 8.12-8.1a8.08 8.08 0 0 1 8.1 8.1c0 4.47-3.64 8.11-8.1 8.11m4.44-6.07c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.25-.63.79-.77.95-.14.16-.29.18-.53.06-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.44-1.35-1.69-.14-.24-.02-.37.11-.5.11-.11.24-.29.37-.43.12-.15.16-.25.24-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.32-.75-1.8-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.22.24-.86.84-.86 2.05 0 1.21.88 2.37 1 2.53.12.16 1.73 2.64 4.19 3.7.59.26 1.04.41 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.47-.28"/></svg>';
const MAIL_ICON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>';
function contatoBtns(){
  return `<div class="contato-row">
    <a class="btn ghost contato-btn" href="${CONTATO_WHATS}" target="_blank" rel="noopener">${WHATS_ICON} Falar no WhatsApp</a>
    <a class="btn ghost contato-btn" href="${CONTATO_EMAIL}">${MAIL_ICON} Enviar e-mail</a>
  </div>`;
}

/* ---------- Barra superior: ☰ + logo + busca rápida ----------
   Nas telas internas: as 3 barrinhas abrem o menu lateral (gaveta)
   em liquid glass transparente e a lupa abre a busca rápida
   (exercícios, alunos, treinos/fichas e telas), com resultados
   tocáveis que levam direto ao lugar. Compartilhar e tema seguem
   na barra, como já estavam. */
const MENU3_ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const SEARCH_ICON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>';
function topBar(u){
  return `<div class="top">
    <button class="theme-btn top-btn" onclick="openSideMenu()" aria-label="Abrir menu" aria-haspopup="true" title="Menu">${MENU3_ICON}</button>
    ${logo()}
    <div class="top-actions">
      <button class="theme-btn top-btn" onclick="openQuickSearch()" aria-label="Busca rápida" title="Busca rápida">${SEARCH_ICON}</button>
      ${shareBtn()}
      <button class="theme-btn top-btn" onclick="toggleTheme()" aria-label="Alternar tema" title="Alternar tema">${theme==='dark'?'☀':'☾'}</button>
    </div>
  </div>`;
}
function closeTopOverlays(){
  document.querySelector('.side-menu-overlay')?.remove();
  document.querySelector('.quick-search-overlay')?.remove();
  document.body.classList.remove('overlay-open');
}
window.closeTopOverlays=closeTopOverlays;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTopOverlays()});

function sideMenuItem(icon,label,sub,action,active,badge){
  return `<button class="side-item ${active?'on':''}" onclick="${action}">
    <span class="side-ico">${icon}</span>
    <span class="grow"><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span>
    ${badge?`<span class="side-badge">${badge}</span>`:''}<span class="side-arrow">›</span></button>`;
}
window.openSideMenu=()=>{
  const u=me();if(!u)return;
  closeTopOverlays();
  const personal=u.role==='personal', bloqueado=!!u.blocked;
  const pendentes=personal?solicitacoesPendentes().length:0;
  const navItem=(icon,label,sub,v,badge)=>sideMenuItem(icon,label,sub,`go('${v}')`,view===v,badge);
  const el=document.createElement('div');
  el.className='side-menu-overlay';
  el.innerHTML=`<aside class="side-menu" role="dialog" aria-label="Menu do DiFit">
    <div class="side-head">
      <img class="side-logo" src="${logoHorizontalSrc()}" alt="DiFit Personal Trainer">
      <button class="gif-close side-close" aria-label="Fechar menu">✕</button>
    </div>
    <div class="side-profile">
      <div class="avatar">${esc((u.name||'?')[0])}</div>
      <div class="grow"><h3>${esc(u.name)}</h3><small>${esc(u.email)}</small></div>
      <span class="pill">${personal?'Personal':'Aluno'}</span>
    </div>
    <p class="side-label">Navegar</p>
    ${bloqueado?'':navItem('🏠','Início','Resumo do seu dia','inicio')}
    ${bloqueado?'':navItem('🏋','Treinos',personal?'Fichas dos alunos':'Suas fichas','treinos')}
    ${bloqueado?'':navItem('🔎','Exercícios','Biblioteca com animações','exercicios')}
    ${bloqueado?'':navItem('📈','Progresso','Evolução e conquistas','progresso')}
    ${navItem('🎧','Música para treino','Academia e evangélicas','musica')}
    ${navItem('◆','Financeiro / Pix',personal?'Cobranças e comprovantes':'Mensalidades e Pix','financeiro')}
    ${navItem('💬','Mensagens',personal?'Falar com aluno':'Falar com seu personal','chat')}
    ${bloqueado?'':navItem('⚖','Avaliação e medidas','Peso, cintura e braço','medidas')}
    ${personal?`<p class="side-label">Personal</p>
    ${navItem('👥','Meus alunos','Cadastrar, editar e bloquear','alunos')}
    ${navItem('🌱','Solicitações','Avaliações de quem quer começar','solicitacoes',pendentes||'')}
    ${sideMenuItem('＋','Montar treino','Nova ficha para um aluno','closeTopOverlays();newWorkout()',view==='montar')}
    ${sideMenuItem('✉','Convidar aluno por link','O aluno entra ligado a você','closeTopOverlays();invite()')}`:''}
    <p class="side-label">Aplicativo</p>
    ${navItem('•••','Mais','Senha, suporte e ajustes','mais')}
    ${sideMenuItem('↗','Compartilhar o DiFit','Enviar o link do aplicativo','closeTopOverlays();shareApp()')}
    ${isStandalone()
      ?sideMenuItem('✓','Aplicativo instalado','Já está na sua tela inicial','toast(\'O DiFit já está instalado ✓\')')
      :sideMenuItem('⬇','Instalar aplicativo','2 cliques para a tela inicial','closeTopOverlays();installApp()')}
    ${sideMenuItem(theme==='dark'?'☀':'☾','Tema '+(theme==='dark'?'claro':'escuro'),'Liquid glass nos dois','closeTopOverlays();toggleTheme()')}
    <p class="side-label">Suporte</p>
    <a class="side-item" href="${CONTATO_WHATS}" target="_blank" rel="noopener">
      <span class="side-ico">${WHATS_ICON}</span>
      <span class="grow"><b>Falar no WhatsApp</b><small>Abre direto, sem mostrar o número</small></span>
      <span class="side-arrow">›</span></a>
    <a class="side-item" href="${CONTATO_EMAIL}">
      <span class="side-ico">${MAIL_ICON}</span>
      <span class="grow"><b>Enviar e-mail</b><small>Abre direto, sem mostrar o endereço</small></span>
      <span class="side-arrow">›</span></a>
    <button class="btn danger side-logout" onclick="closeTopOverlays();logout()">Sair da conta</button>
  </aside>`;
  el.addEventListener('click',e=>{if(e.target===el)closeTopOverlays()});
  el.querySelector('.side-close').onclick=closeTopOverlays;
  document.body.appendChild(el);
  document.body.classList.add('overlay-open');
};

/* Busca rápida: exercícios, alunos (personal), treinos/fichas e
   telas do app. Sem acento na comparação ("agachamento" acha
   "Agachamento livre", "pix" acha o Financeiro). */
const normText=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function quickSearchItems(u){
  const personal=u.role==='personal', bloqueado=!!u.blocked;
  const items=[];
  const tela=(title,sub,icon,v,keywords)=>items.push({type:'Tela',title,sub,icon,
    keywords:keywords||'',action:`go('${v}')`});
  if(!bloqueado){
    tela('Início','Resumo do seu dia','🏠','inicio','home comeco hoje');
    tela('Treinos',personal?'Fichas dos alunos':'Suas fichas','🏋','treinos','ficha treino rotina');
    tela('Exercícios','Biblioteca com animações','🔎','exercicios','biblioteca movimento gif');
    tela('Progresso','Evolução, sequência e medalhas','📈','progresso','evolucao conquista medalha sequencia');
    tela('Avaliação e medidas','Peso, cintura e braço','⚖','medidas','avaliacao peso medida cintura braco');
  }
  tela('Música para treino','Rádios de academia e evangélicas','🎧','musica','radio gospel evangelica som');
  tela('Financeiro / Pix',personal?'Cobranças, comprovantes e chave Pix':'Mensalidades, Pix e comprovante','◆','financeiro','pix mensalidade pagamento cobranca comprovante fatura');
  tela('Mensagens',personal?'Falar com aluno':'Falar com seu personal','💬','chat','conversa recado');
  tela('Mais','Senha, suporte, instalar e ajustes','•••','mais','ajustes configuracao senha suporte');
  if(personal){
    tela('Meus alunos','Cadastrar, editar, bloquear e excluir','👥','alunos','aluno cadastro bloquear senha');
    tela('Solicitações de avaliação','Quem quer começar aparece aqui','🌱','solicitacoes','avaliacao inicial novo aluno quero comecar');
    items.push({type:'Ação',title:'Montar treino',sub:'Nova ficha para um aluno',icon:'＋',
      keywords:'nova ficha montar criar treino',action:'closeTopOverlays();newWorkout()'});
    items.push({type:'Ação',title:'Convidar aluno por link',sub:'O aluno entra ligado a você',icon:'✉',
      keywords:'convite link novo aluno',action:'closeTopOverlays();invite()'});
    myAlunos().forEach(a=>items.push({type:'Aluno',title:a.name,
      sub:(a.goal||'Sem objetivo definido')+(a.blocked?' · Bloqueado':''),
      icon:esc((a.name||'?')[0]),keywords:(a.email||'')+' '+(a.goal||'')+' aluno',
      action:`openAluno('${a.id}')`}));
    solicitacoesPendentes().forEach(a=>items.push({type:'Solicitação',title:a.nome,
      sub:'Avaliação inicial aguardando aprovação',icon:'🌱',
      keywords:(a.objetivo||'')+' avaliacao solicitacao novo',
      action:`go('solicitacoes')`}));
  }
  if(!bloqueado){
    allExercises().forEach(e=>items.push({type:'Exercício',title:e.name,
      sub:e.group+' · '+e.equip,icon:'🏋',
      keywords:e.group+' '+e.equip+' exercicio',
      action:`openExerciseSearch('${e.id}')`}));
    const ws=personal?DB.workouts.filter(w=>w.personalId===u.id)
      :DB.workouts.filter(w=>w.alunoId===u.id);
    ws.forEach(w=>{
      const dono=personal?userById(w.alunoId):null;
      items.push({type:'Treino',title:w.name,
        sub:(dono?dono.name+' · ':'')+w.items.length+' exercícios · '+(personal?'toque para editar':'toque para iniciar'),
        icon:'🏋',keywords:'ficha treino '+(dono?dono.name:'')+' '+
          w.items.map(i=>exById(i.exId).name).join(' '),
        action:`openWorkoutSearch('${w.id}')`});
    });
  }
  return items;
}
window.openExerciseSearch=id=>{
  const e=exById(id);
  libFilter='Todos';libCat='Todas';libSearch=e.name;
  go('exercicios');
};
window.openWorkoutSearch=id=>{
  const u=me();closeTopOverlays();if(!u)return;
  if(u.role==='personal')editWorkout(id);else startExec(id);
};
function quickSearchResults(u,q){
  const query=normText(q).trim();
  const all=quickSearchItems(u);
  if(!query){
    const sugestoes=all.filter(i=>i.type==='Tela');
    return `<p class="side-label">Ir para</p>`+sugestoes.map(searchResultRow).join('')+
      `<p class="search-hint">Digite para buscar exercícios${u.role==='personal'?', alunos':''}, treinos e telas.</p>`;
  }
  const termos=query.split(/\s+/);
  const achados=all.map(i=>{
    const titulo=normText(i.title),texto=titulo+' '+normText(i.sub)+' '+normText(i.keywords);
    if(!termos.every(t=>texto.includes(t)))return null;
    const pontos=(titulo.startsWith(query)?0:titulo.includes(query)?1:2);
    return {i,pontos};
  }).filter(Boolean).sort((a,b)=>a.pontos-b.pontos).slice(0,30).map(x=>x.i);
  if(!achados.length)
    return `<div class="card empty">Nada encontrado para “${esc(q)}”.<br>Tente outro nome, por exemplo “supino” ou “pix”.</div>`;
  let ultimoTipo='';
  return achados.map(i=>{
    const cabecalho=i.type!==ultimoTipo?`<p class="side-label">${i.type==='Tela'?'Telas':i.type+'s'}</p>`:'';
    ultimoTipo=i.type;
    return cabecalho+searchResultRow(i);
  }).join('');
}
function searchResultRow(i){
  return `<button class="item search-result" onclick="${i.action}">
    <span class="avatar">${i.icon}</span>
    <span class="grow"><h3>${esc(i.title)}</h3><small>${esc(i.sub)}</small></span>
    <span class="side-arrow">›</span></button>`;
}
window.openQuickSearch=()=>{
  const u=me();if(!u)return;
  closeTopOverlays();
  const el=document.createElement('div');
  el.className='quick-search-overlay';
  el.innerHTML=`<div class="quick-search" role="dialog" aria-label="Busca rápida">
    <div class="quick-search-bar">
      <span class="quick-search-ico">${SEARCH_ICON}</span>
      <input id="quick-search-input" type="search" autocomplete="off" enterkeyhint="search"
        placeholder="Buscar exercício, ${u.role==='personal'?'aluno, ':''}treino ou tela…"
        aria-label="Busca rápida">
      <button class="quick-search-cancel" aria-label="Fechar busca">Cancelar</button>
    </div>
    <div class="quick-search-results" id="quick-search-results"></div>
  </div>`;
  const input=el.querySelector('#quick-search-input');
  const results=el.querySelector('#quick-search-results');
  const atualizar=()=>{results.innerHTML=quickSearchResults(u,input.value)};
  input.addEventListener('input',atualizar);
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){const primeiro=results.querySelector('.search-result');if(primeiro)primeiro.click()}
  });
  el.addEventListener('click',e=>{if(e.target===el)closeTopOverlays()});
  el.querySelector('.quick-search-cancel').onclick=closeTopOverlays;
  document.body.appendChild(el);
  document.body.classList.add('overlay-open');
  atualizar();
  setTimeout(()=>input.focus(),60);
};

function header(u,title,sub){
  return `${topBar(u)}
  <h1>${title}</h1><p class="sub">${sub}</p>`;
}


/* ---------- Senha: olho, salvar acesso, esqueci ----------
   A senha NUNCA é guardada em texto puro pelo app: quem salva é o
   próprio celular (autocomplete username/current-password). O app
   guarda só e-mail + perfil e, se a pessoa quiser, mantém a sessão
   neste aparelho (localStorage); sem isso, a sessão morre ao fechar
   (sessionStorage). */
const EYE_ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/></svg>';
const EYE_OFF_ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a17.6 17.6 0 0 1-3.2 3.7M6.6 6.9A16.9 16.9 0 0 0 2.5 12S6 18 12 18c1.2 0 2.3-.3 3.3-.7"/><path d="M9.9 9.9a3.2 3.2 0 0 0 4.2 4.2"/></svg>';
function passField(id,placeholder,autocomplete,value){
  return `<div class="pass-wrap"><input id="${id}" name="password" type="password" placeholder="${placeholder}" autocomplete="${autocomplete}"${value?` value="${esc(value)}"`:''}>
    <button type="button" class="eye-btn" onclick="togglePass(this)" aria-label="Ver senha" aria-pressed="false" title="Ver senha">${EYE_ICON}</button></div>`;
}
window.togglePass=btn=>{
  const input=btn.parentElement.querySelector('input');if(!input)return;
  const mostrar=input.type==='password';
  input.type=mostrar?'text':'password';
  btn.innerHTML=mostrar?EYE_OFF_ICON:EYE_ICON;
  btn.setAttribute('aria-label',mostrar?'Ocultar senha':'Ver senha');
  btn.setAttribute('aria-pressed',mostrar?'true':'false');
  btn.title=mostrar?'Ocultar senha':'Ver senha';
  input.focus();
};
const lembrarAcesso=()=>{try{return JSON.parse(localStorage.getItem('difit-remember'))||null}catch(e){return null}};
let authEmailSalvo='';
function salvarAcesso(email,role,manter){
  if(manter){
    localStorage.setItem('difit-remember',JSON.stringify({email,role}));
    localStorage.setItem('difit-session',session);
    sessionStorage.removeItem('difit-session');
  }else{
    localStorage.removeItem('difit-remember');
    localStorage.removeItem('difit-session');
    sessionStorage.setItem('difit-session',session);
  }
}
/* Esqueci minha senha: nesta versão os dados são locais. Aluno: o
   pedido fica registrado neste aparelho (mensagem + aviso no painel
   do personal), que redefine a senha e passa a nova. Personal: sem
   servidor não há e-mail automático; orientação pelos botões de
   contato (dados ocultos). */
window.forgotPass=()=>{
  document.querySelector('.forgot-sheet')?.remove();
  const lembrado=lembrarAcesso();
  const emailAtual=($('#a-email')?.value||authEmailSalvo||lembrado?.email||'').trim().toLowerCase();
  const el=document.createElement('div');
  el.className='install-sheet forgot-sheet';
  el.innerHTML=`<div class="share-card install-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>🔑 Esqueci minha senha</h3>
    <p class="sub">Informe o e-mail da sua conta. Se você é <b>aluno</b>, o pedido de nova senha <b>chega ao seu personal</b>, que redefine no painel dele e passa a nova para você.</p>
    <label>E-mail da conta</label>
    <input id="fp-email" type="email" name="username" autocomplete="username" placeholder="voce@email.com" value="${esc(emailAtual)}">
    <button class="btn lime mt" data-send>Solicitar nova senha</button>
    <div data-result></div>
    ${backendAtivo()?'<p class="sub" style="margin-top:14px">O pedido chega ao personal mesmo em outro celular. Se preferir, avise também pelos botões abaixo.</p>':'<p class="sub" style="margin-top:14px">Nesta versão os dados ficam <b>neste aparelho</b>. Se o personal usa outro celular, avise também pelos botões abaixo.</p>'}
    ${contatoBtns()}
    <button class="btn ghost mt" data-ok>Voltar para entrar</button>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  el.querySelector('[data-ok]').onclick=()=>el.remove();
  const send=el.querySelector('[data-send]');
  send.onclick=async()=>{
    const email=el.querySelector('#fp-email').value.trim().toLowerCase();
    const box=el.querySelector('[data-result]');
    if(backendAtivo()){
      if(!email.includes('@')){box.innerHTML='<div class="demo mt">Digite o e-mail da sua conta para solicitar.</div>';return}
      send.disabled=true;send.textContent='Enviando pedido…';
      try{
        const resp=await apiBackend('solicitarSenha',{email},false);
        if(resp.ok){
          box.innerHTML='<div class="demo mt">✓ <b>Pedido enviado!</b> Se o e-mail for de aluno, ele chegou ao personal (com aviso no app e por e-mail): quando ele redefinir, você entra com a nova senha que ele passar. Se você é o personal, fale pelos botões abaixo.</div>';
          send.textContent='✓ Nova senha solicitada';
          toast('Pedido de nova senha enviado ✓');
          return;
        }
        box.innerHTML='<div class="demo mt">'+esc(resp.erro||'Não consegui enviar agora.')+'</div>';
      }catch(e){
        box.innerHTML='<div class="demo mt">Sem conexão agora. Conecte à internet e tente de novo, ou avise pelos botões abaixo.</div>';
      }
      send.disabled=false;send.textContent='Solicitar nova senha';
      return;
    }
    if(!email.includes('@')){box.innerHTML='<div class="demo mt">Digite o e-mail da sua conta para solicitar.</div>';return}
    const conta=DB.users.find(x=>x.email===email);
    if(!conta){
      box.innerHTML='<div class="demo mt">Não achei conta com esse e-mail <b>neste aparelho</b>. Confira o e-mail ou fale com seu personal pelos botões abaixo.</div>';
      return;
    }
    if(conta.role==='personal'){
      box.innerHTML='<div class="demo mt">Nesta versão os dados ficam <b>neste aparelho</b> e ainda não há servidor para enviar e-mail automático de recuperação. Peça orientação pelos botões abaixo. Para não esquecer de novo: marque <b>“Salvar para o próximo acesso”</b> e aceite quando o celular perguntar se quer salvar a senha.</div>';
      return;
    }
    conta.passRequestAt=Date.now();
    DB.messages.push({id:uid(),from:conta.id,to:conta.personalId,
      text:'🔑 Esqueci minha senha do DiFit. Pode redefinir e me passar a nova, por favor?',at:Date.now()});
    save();
    const personal=userById(conta.personalId);
    const whats=(personal?.whats||'').replace(/\D/g,'');
    box.innerHTML=`<div class="demo mt">✓ <b>Pedido enviado!</b> Ele chegou ao seu personal: quando ele redefinir, você entra com a nova senha que ele passar.</div>
      ${whats?`<a class="btn ghost mt" href="https://wa.me/${whats.length<=11?'55'+whats:whats}?text=${encodeURIComponent('Olá! Esqueci minha senha do DiFit e solicitei uma nova pelo aplicativo. Pode redefinir para mim?')}" target="_blank" rel="noopener">${WHATS_ICON} Avisar o personal no WhatsApp</a>`:''}`;
    send.disabled=true;send.textContent='✓ Nova senha solicitada';
    toast('Pedido de nova senha enviado ao personal ✓');
  };
  document.body.appendChild(el);
};


/* ---------- Quero começar: avaliação inicial ----------
   Quem quer treinar preenche a avaliação e solicita o acesso. Fica
   como solicitação pendente para o personal (aviso no início dele),
   que aprova, cria o aluno a partir da avaliação e define/envia a
   senha inicial. Nesta versão local a solicitação fica neste
   aparelho; por isso há também o envio pelos botões de contato
   (WhatsApp/e-mail, dados ocultos), que garante chegar ao personal
   mesmo se ele usa outro celular. */
const DIAS_SEMANA=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const minhasSolicitacoes=()=> (DB.avaliacoes||[]).filter(a=>!a.personalId||a.personalId===session);
const solicitacoesPendentes=()=>minhasSolicitacoes().filter(a=>a.status==='pendente');
function avaliacaoResumo(a){
  const linhas=[
    '🌱 Avaliação inicial — quero começar no DiFit',
    'Nome: '+a.nome,'WhatsApp: '+a.whats,'E-mail: '+a.email,
    a.idade?'Idade: '+a.idade+' anos':'',
    (a.peso||a.altura)?'Peso/altura: '+(a.peso?a.peso+' kg':'')+(a.peso&&a.altura?' · ':'')+(a.altura?a.altura+' m':''):'',
    a.objetivo?'Objetivo: '+a.objetivo:'',
    a.nivel?'Nível: '+a.nivel:'',
    a.lesoes?'Lesões/limitações: '+a.lesoes:'',
    a.dias&&a.dias.length?'Dias disponíveis: '+a.dias.join(', '):'',
    a.horario?'Horário preferido: '+a.horario:'',
    a.obs?'Observações: '+a.obs:'',
    'Solicito meu acesso e a senha inicial, por favor.'];
  return linhas.filter(Boolean).join('\n');
}
window.avaliacaoInicial=()=>{
  document.querySelector('.avaliacao-sheet')?.remove();
  const el=document.createElement('div');
  el.className='install-sheet avaliacao-sheet';
  el.innerHTML=`<div class="share-card install-card avaliacao-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>🌱 Quero começar</h3>
    <p class="sub">Preencha sua <b>avaliação inicial</b>. Ela é encaminhada ao personal, que aprova, cria seu acesso e envia sua <b>senha inicial</b>.</p>
    <div data-form>
      <label>Nome completo *</label><input id="av-nome" placeholder="Seu nome" autocomplete="name">
      <div class="row"><div><label>WhatsApp *</label><input id="av-whats" placeholder="(74) 99999-9999" inputmode="tel" autocomplete="tel"></div>
      <div><label>Idade</label><input id="av-idade" type="number" min="5" max="110" placeholder="Ex.: 35"></div></div>
      <label>E-mail (será seu login) *</label><input id="av-email" type="email" name="username" autocomplete="username" placeholder="voce@email.com" value="${esc(authEmailSalvo)}">
      <div class="row"><div><label>Peso (kg)</label><input id="av-peso" type="text" inputmode="decimal" placeholder="Ex.: 80"></div>
      <div><label>Altura (m)</label><input id="av-altura" type="text" inputmode="decimal" placeholder="Ex.: 1,70"></div></div>
      <label>Objetivo</label>
      <select id="av-objetivo"><option>Emagrecer</option><option>Hipertrofia / ganhar massa</option>
      <option>Condicionamento e saúde</option><option>Força</option><option>Reabilitação / voltar a treinar</option><option>Outro</option></select>
      <label>Nível atual</label>
      <select id="av-nivel"><option>Iniciante</option><option>Já treinei antes</option>
      <option>Intermediário</option><option>Avançado</option></select>
      <label>Lesões ou limitações</label>
      <textarea id="av-lesoes" rows="2" placeholder="Ex.: dor no joelho, pressão alta, nenhuma…"></textarea>
      <label>Dias disponíveis</label>
      <div class="dias-row">${DIAS_SEMANA.map(d=>`<label class="dia-chip"><input type="checkbox" class="av-dia" value="${d}"><span>${d}</span></label>`).join('')}</div>
      <label>Horário preferido</label><input id="av-horario" placeholder="Ex.: manhã cedo, 18h…">
      ${backendAtivo()?'':'<label>Senha que você quer usar (opcional)</label>'}
      ${backendAtivo()?'<p class="sub">A senha inicial é definida pelo personal ao aprovar e enviada no seu WhatsApp.</p>':passField('av-pass','6+ letras — ou o personal define','new-password')}
      <label>Observações</label>
      <textarea id="av-obs" rows="2" placeholder="Algo mais que o personal precisa saber?"></textarea>
      <button class="btn lime mt" data-send>Enviar avaliação e solicitar acesso</button>
      <div data-result></div>
    </div>
    <button class="btn ghost mt" data-ok>Voltar</button>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  el.querySelector('[data-ok]').onclick=()=>el.remove();
  el.querySelector('[data-send]').onclick=async()=>{
    const v=id=>el.querySelector(id).value.trim();
    const nome=v('#av-nome'),whats=v('#av-whats'),email=v('#av-email').toLowerCase();
    const box=el.querySelector('[data-result]');
    if(!nome||whats.replace(/\D/g,'').length<10||!email.includes('@')){
      box.innerHTML='<div class="demo mt">Preencha <b>nome, WhatsApp e e-mail válido</b> para enviar.</div>';return}
    if(!backendAtivo()&&DB.users.some(x=>x.email===email)){
      box.innerHTML='<div class="demo mt">Esse e-mail <b>já tem conta</b> no DiFit. Volte e entre, ou use “Esqueci minha senha”.</div>';return}
    const senhaDesejada=el.querySelector('#av-pass')?.value||'';
    if(senhaDesejada&&senhaDesejada.length<6){
      box.innerHTML='<div class="demo mt">A senha desejada precisa de <b>6+ letras</b> — ou deixe em branco que o personal define.</div>';return}
    const invite=new URLSearchParams(location.search).get('convite');
    const personal=(invite&&DB.users.find(x=>x.id===invite&&x.role==='personal'))
      ||DB.users.find(x=>x.role==='personal');
    if(backendAtivo()){
      const btn=el.querySelector('[data-send]');
      btn.disabled=true;btn.textContent='Enviando avaliação…';
      try{
        const resp=await apiBackend('enviarAvaliacao',{
          nome,whats,email,idade:v('#av-idade'),
          peso:parseFloat(v('#av-peso').replace(',','.'))||'',
          altura:parseFloat(v('#av-altura').replace(',','.'))||'',
          objetivo:v('#av-objetivo'),nivel:v('#av-nivel'),lesoes:v('#av-lesoes'),
          dias:[...el.querySelectorAll('.av-dia:checked')].map(c=>c.value),
          horario:v('#av-horario'),obs:v('#av-obs'),
          personalId:invite||''},false);
        if(resp.ok){
          el.querySelector('[data-form]').innerHTML=`
            <div class="demo">✓ <b>Avaliação enviada!</b><br>
            Ela chegou ao personal. Assim que ele aprovar, ele cria seu acesso e envia sua <b>senha inicial</b> pelo WhatsApp informado.</div>
            <p class="sub" style="margin-top:14px">Se quiser, avise também por um dos botões:</p>
            <div class="contato-row">
              <a class="btn ghost contato-btn" href="${CONTATO_WHATS}" target="_blank" rel="noopener">${WHATS_ICON} Falar no WhatsApp</a>
              <a class="btn ghost contato-btn" href="${CONTATO_EMAIL}">${MAIL_ICON} Enviar e-mail</a>
            </div>`;
          toast('Avaliação enviada ao personal ✓');
          return;
        }
        box.innerHTML='<div class="demo mt">'+esc(resp.erro||'Não consegui enviar agora.')+'</div>';
      }catch(e){
        box.innerHTML='<div class="demo mt">Sem conexão agora. Conecte à internet e tente de novo — ou envie pelos botões de contato.</div>';
      }
      btn.disabled=false;btn.textContent='Enviar avaliação e solicitar acesso';
      return;
    }
    const dados={nome,whats,email,idade:v('#av-idade'),
      peso:parseFloat(v('#av-peso').replace(',','.'))||'',
      altura:parseFloat(v('#av-altura').replace(',','.'))||'',
      objetivo:v('#av-objetivo'),nivel:v('#av-nivel'),lesoes:v('#av-lesoes'),
      dias:[...el.querySelectorAll('.av-dia:checked')].map(c=>c.value),
      horario:v('#av-horario'),obs:v('#av-obs'),senhaDesejada,
      personalId:personal?personal.id:'',status:'pendente',createdAt:Date.now()};
    const existente=(DB.avaliacoes||[]).find(a=>a.email===email&&a.status==='pendente');
    if(existente)Object.assign(existente,dados);
    else DB.avaliacoes.push({id:uid(),...dados});
    save();
    const resumo=avaliacaoResumo(dados);
    el.querySelector('[data-form]').innerHTML=`
      <div class="demo">✓ <b>Avaliação enviada!</b><br>
      Sua solicitação ficou pendente para o personal. Assim que ele aprovar, ele cria seu acesso e envia sua <b>senha inicial</b> pelo WhatsApp informado.</div>
      <p class="sub" style="margin-top:14px">Para garantir que chegue agora (nesta versão os dados ficam neste aparelho), envie também por um dos botões:</p>
      <div class="contato-row">
        <a class="btn ghost contato-btn" href="${CONTATO_WHATS}?text=${encodeURIComponent(resumo)}" target="_blank" rel="noopener">${WHATS_ICON} Enviar no WhatsApp</a>
        <a class="btn ghost contato-btn" href="${CONTATO_EMAIL}?subject=${encodeURIComponent('Avaliação inicial DiFit — '+nome)}&body=${encodeURIComponent(resumo)}">${MAIL_ICON} Enviar por e-mail</a>
      </div>`;
    toast('Avaliação enviada ao personal ✓');
  };
  document.body.appendChild(el);
  el.querySelector('.avaliacao-card').scrollTop=0;
};

/* Personal: solicitações de avaliação inicial */
let aprovandoId='';
function vSolicitacoes(u){
  const pend=solicitacoesPendentes();
  const hist=minhasSolicitacoes().filter(a=>a.status!=='pendente')
    .sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const detalhe=a=>`<small>${[
      a.idade?a.idade+' anos':'',a.peso?a.peso+' kg':'',a.altura?a.altura+' m':'',
      a.nivel?'nível '+esc(a.nivel):''].filter(Boolean).join(' · ')}</small>
    ${a.objetivo?`<small>🎯 ${esc(a.objetivo)}</small>`:''}
    ${a.lesoes?`<small>⚠ Lesões/limitações: ${esc(a.lesoes)}</small>`:''}
    ${a.dias&&a.dias.length?`<small>📅 ${esc(a.dias.join(', '))}${a.horario?' · '+esc(a.horario):''}</small>`:a.horario?`<small>🕐 ${esc(a.horario)}</small>`:''}
    ${a.obs?`<small>📝 ${esc(a.obs)}</small>`:''}`;
  return `${header(u,'Solicitações','Avaliações iniciais de quem quer começar. Aprove, crie o aluno e envie a senha inicial.')}
  <button class="btn ghost mb" onclick="go('alunos')">← Meus alunos</button>
  ${pend.map(a=>`<div class="card"><div class="row" style="align-items:center">
      <div><h3>🌱 ${esc(a.nome)}</h3><small style="color:var(--muted)">${esc(a.email)} · ${esc(a.whats)}</small></div>
      <span class="tag wait">Pendente</span></div>
    ${detalhe(a)}
    ${aprovandoId===a.id?`
      <label>Objetivo do aluno</label><input id="ap-goal" value="${esc(a.objetivo||'')}">
      <div class="row"><div><label>Mensalidade (R$)</label><input id="ap-monthly" type="number" min="0" step="0.01" placeholder="150"></div>
      <div><label>Dia do vencimento</label><input id="ap-due" type="number" min="1" max="31" value="10"></div></div>
      <label>Senha inicial do aluno</label>${passField('ap-pass','6+ letras','off',a.senhaDesejada||'')}
      <label class="checkline"><input type="checkbox" id="ap-charge" checked> Criar a primeira mensalidade</label>
      <button class="btn lime mt" onclick="aprovarSolicitacao('${a.id}')">✓ Aprovar e criar aluno</button>
      <button class="btn ghost mt" onclick="aprovandoId='';render()">Cancelar</button>`
    :`<div class="action-grid mt">
      <button class="btn lime" onclick="aprovandoId='${a.id}';render()">✓ Aprovar</button>
      <button class="btn danger" onclick="recusarSolicitacao('${a.id}')">Recusar</button></div>`}
    ${a.whats?`<a class="btn ghost mt" href="https://wa.me/${a.whats.replace(/\D/g,'').length<=11?'55'+a.whats.replace(/\D/g,''):a.whats.replace(/\D/g,'')}" target="_blank" rel="noopener">${WHATS_ICON} Falar com ${esc(a.nome.split(' ')[0])} no WhatsApp</a>`:''}
  </div>`).join('')||'<div class="card empty">Nenhuma solicitação pendente.<br>Quem tocar em “Quero começar” na entrada aparece aqui.</div>'}
  ${hist.length?`<h2>Histórico</h2>${hist.map(a=>`<div class="item"><div class="avatar">${a.status==='aprovada'?'✓':'✕'}</div>
    <div class="grow"><h3>${esc(a.nome)}</h3><small>${esc(a.email)} · ${a.status==='aprovada'?'aprovada, aluno criado':'recusada'}</small></div></div>`).join('')}`:''}`;
}
window.recusarSolicitacao=id=>{
  const a=minhasSolicitacoes().find(x=>x.id===id);if(!a)return;
  if(!confirm('Recusar a solicitação de '+a.nome+'?'))return;
  a.status='recusada';aprovandoId='';save();render();toast('Solicitação recusada');
};
window.aprovarSolicitacao=id=>{
  const a=minhasSolicitacoes().find(x=>x.id===id);if(!a)return;
  const pass=document.querySelector('#ap-pass').value;
  if(pass.length<6){toast('Defina a senha inicial com 6+ letras');return}
  if(DB.users.some(x=>x.email===a.email)){toast('Este e-mail já tem conta');return}
  const monthly=parseFloat(document.querySelector('#ap-monthly').value)||0;
  const dueDay=Math.min(31,Math.max(1,parseInt(document.querySelector('#ap-due').value)||10));
  const aluno={id:uid(),name:a.nome,email:a.email,pass,role:'aluno',personalId:session,
    whats:a.whats,goal:document.querySelector('#ap-goal').value.trim(),
    blocked:false,monthlyValue:monthly,dueDay};
  DB.users.push(aluno);
  if(a.peso)DB.measures.push({id:uid(),alunoId:aluno.id,date:today(),weight:a.peso,waist:'',arm:''});
  if(document.querySelector('#ap-charge').checked&&monthly>0){
    const due=nextDueDate(dueDay);
    DB.charges.push({id:uid(),alunoId:aluno.id,
      desc:'Mensalidade '+new Date(due+'T12:00:00').toLocaleDateString('pt-BR',{month:'long'}),
      value:monthly,due,paid:false,status:'pendente',createdAt:Date.now()});
  }
  a.status='aprovada';a.alunoId=aluno.id;a.approvedAt=Date.now();a.senhaDesejada='';
  notify(aluno.id,'Bem-vindo(a) ao DiFit! Sua avaliação foi aprovada e seu acesso está criado. Bons treinos! 💪');
  aprovandoId='';save();selectedAlunoId=aluno.id;view='aluno';render();
  toast('Aluno criado ✓ Envie o acesso para '+a.nome.split(' ')[0]);
  const whats=(a.whats||'').replace(/\D/g,'');
  const texto='Olá, '+a.nome.split(' ')[0]+'! Sua avaliação foi aprovada 🌱\n'+
    'Seu acesso ao DiFit:\n'+APP_URL+'\nE-mail: '+a.email+'\nSenha inicial: '+pass+
    '\nEntre como aluno e bons treinos! 💪';
  const el=document.createElement('div');
  el.className='install-sheet';
  el.innerHTML=`<div class="share-card install-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>✓ Aluno criado</h3>
    <p class="sub">Envie o acesso para <b>${esc(a.nome)}</b>:</p>
    <div class="demo">E-mail: <b>${esc(a.email)}</b><br>Senha inicial: <b>${esc(pass)}</b></div>
    ${whats?`<a class="btn lime mt" href="https://wa.me/${whats.length<=11?'55'+whats:whats}?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">${WHATS_ICON} Enviar acesso no WhatsApp</a>`:''}
    <button class="btn ghost mt" data-copy>Copiar acesso</button>
    <button class="btn ghost mt" data-ok>Fechar</button>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  el.querySelector('[data-ok]').onclick=()=>el.remove();
  el.querySelector('[data-copy]').onclick=async()=>{
    try{await navigator.clipboard.writeText(texto);toast('Acesso copiado!')}catch(e){toast('Não consegui copiar')}};
  document.body.appendChild(el);
};

/* ---------- Acesso ----------
   Entrada enxuta (pedido do Fredson): logo horizontal menor e só o
   login — o próprio acesso define se é personal (administrador) ou
   aluno, sem seletores. Abaixo, "Novo por aqui? Iniciar uma
   avaliação". Criar conta fica discreto, em link pequeno. */
function renderAuth(){
  const invite=new URLSearchParams(location.search).get('convite');
  const lembrado=lembrarAcesso();
  if(lembrado&&!authEmailSalvo)authEmailSalvo=lembrado.email||'';
  const cadastro=authMode==='cadastro';
  $('#app').innerHTML=`<main class="screen auth-screen">
    <div class="auth-top">
      <img class="auth-logo" src="${logoHorizontalSrc()}" alt="DiFit Personal Trainer">
      <div class="auth-top-btns">${shareBtn()}<button class="theme-btn" onclick="toggleTheme()" aria-label="Alternar tema">${theme==='dark'?'☀':'☾'}</button></div>
    </div>
    <p class="auth-tag">Seu treino, simples de seguir.</p>
    <form class="card auth-card" onsubmit="event.preventDefault();doAuth()">
      ${invite?`<p class="pill">✓ Convite recebido — você entra ligado ao seu personal</p>`:''}
      ${cadastro?`<label>Nome completo</label><input id="a-name" placeholder="Seu nome" autocomplete="name">
      <label>WhatsApp</label><input id="a-whats" placeholder="(74) 99999-9999" inputmode="tel" autocomplete="tel">`:''}
      <label>E-mail</label><input id="a-email" name="username" type="email" placeholder="voce@email.com" autocomplete="username" value="${esc(authEmailSalvo)}">
      <label>Senha</label>${passField('a-pass','Sua senha',cadastro?'new-password':'current-password')}
      <div class="auth-options">
        <label class="checkline remember-line"><input type="checkbox" id="a-remember" ${lembrado?'checked':''}> Salvar para o próximo acesso</label>
        ${cadastro?'':`<button type="button" class="link" onclick="forgotPass()">Esqueci minha senha</button>`}
      </div>
      <button type="submit" class="btn lime mt">${cadastro?'Criar minha conta':'Entrar no DiFit'}</button>
    </form>
    <div class="novo-por-aqui">
      <p><b>Novo por aqui?</b></p>
      <button class="btn ghost quero-comecar" onclick="avaliacaoInicial()">🌱 Iniciar uma avaliação</button>
      <p class="center install-hint">Preencha a avaliação, o personal recebe e envia sua senha de acesso.</p>
    </div>
    ${installBtnHTML()}
    <p class="center auth-discreto">${cadastro
      ?`<button type="button" class="link" onclick="setAuth('login')">Já tenho conta — entrar</button>`
      :invite
        ?`<button type="button" class="link" onclick="setAuth('cadastro')">Recebi convite e ainda não tenho conta — criar conta</button>`
        :`<button type="button" class="link" onclick="setAuth('cadastro')">É personal e ainda não tem conta? Criar conta</button>`}</p>
    <h2 class="auth-ajuda">Precisa de ajuda?</h2>
    ${contatoBtns()}
  </main>`;
}
window.setAuth=m=>{authEmailSalvo=$('#a-email')?.value||authEmailSalvo;authMode=m;renderAuth()};
window.doAuth=async()=>{
  const email=$('#a-email').value.trim().toLowerCase(), pass=$('#a-pass').value;
  const lembrar=!!$('#a-remember')?.checked;
  if(backendAtivo()){
    const btn=document.querySelector('.auth-card button[type=submit]');
    if(btn){btn.disabled=true;btn.textContent=authMode==='login'?'Entrando…':'Criando conta…'}
    try{
      const invite=new URLSearchParams(location.search).get('convite');
      const resp=authMode==='login'
        ?await apiBackend('login',{email,pass,lembrar},false)
        :await apiBackend('cadastrar',{name:$('#a-name').value.trim(),whats:$('#a-whats').value.trim(),
            email,pass,convite:invite||'',lembrar},false);
      if(resp.ok&&resp.token){
        guardarToken(resp.token,lembrar);
        session=resp.user.id;
        aplicarEstadoServidor(resp,{primeiro:true});
        salvarAcesso(email,resp.user.role,lembrar);
        const logged=me();view=(logged&&logged.blocked)?'bloqueado':'inicio';render();
        toast(logged&&logged.blocked?'Seu acesso está bloqueado':'Bem-vindo(a) ao DiFit!');
        agendarSincronizacao(600);
        return;
      }
      toast(resp.erro||'Não consegui entrar');
      if(btn){btn.disabled=false;btn.textContent=authMode==='login'?'Entrar no DiFit':'Criar minha conta'}
      return;
    }catch(e){
      /* sem internet: entra neste aparelho se a conta já estiver aqui */
      const local=DB.users.find(x=>x.email===email);
      if(authMode==='login'&&local&&(local.pass===pass||local.pass===SYNC.MARCA_SENHA&&backendToken)){
        session=local.id;salvarAcesso(email,local.role,lembrar);
        view=local.blocked?'bloqueado':'inicio';render();
        toast('Sem conexão: você entrou neste aparelho. Sincroniza quando a internet voltar.');
        return;
      }
      toast('Sem conexão com o servidor. Conecte à internet e tente de novo.');
      if(btn){btn.disabled=false;btn.textContent=authMode==='login'?'Entrar no DiFit':'Criar minha conta'}
      return;
    }
  }
  let u;
  if(authMode==='login'){
    /* o login define o perfil: personal (administrador) ou aluno */
    u=DB.users.find(x=>x.email===email);
    if(!u||u.pass!==pass){toast('E-mail ou senha incorretos');return}
    session=u.id;
  }else{
    const name=$('#a-name').value.trim();
    if(!name||!email.includes('@')||pass.length<6){toast('Preencha nome, e-mail válido e senha com 6+ letras');return}
    if(DB.users.some(x=>x.email===email)){toast('Este e-mail já tem conta');return}
    const invite=new URLSearchParams(location.search).get('convite');
    const inviter=invite?DB.users.find(x=>x.id===invite&&x.role==='personal'):null;
    const role=inviter?'aluno':'personal';
    u={id:uid(),name,email,pass,role,whats:$('#a-whats').value.trim(),
      personalId:role==='aluno'?inviter.id:'',
      ...(role==='personal'?{pixKey:'',pixName:name,pixCity:''}:{blocked:false,monthlyValue:0,dueDay:10})};
    DB.users.push(u);session=u.id;save();
  }
  salvarAcesso(email,u.role,!!$('#a-remember')?.checked);
  const logged=me();view=(logged&&logged.blocked)?'bloqueado':'inicio';render();
  toast(logged&&logged.blocked?'Seu acesso está bloqueado':'Bem-vindo(a) ao DiFit!');
};
window.logout=()=>{stopRadio();
  if(backendAtivo()&&backendToken)apiBackend('sair').catch(()=>{});
  guardarToken('',false);syncSnapshot=null;guardarSnapshot();
  session='';localStorage.removeItem('difit-session');sessionStorage.removeItem('difit-session');view='inicio';render()};

/* ---------- Início ---------- */
const greet=()=>{const h=new Date().getHours();return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'};
function freqWeek(hist){
  const days=['S','T','Q','Q','S','S','D'],now=new Date(),dow=(now.getDay()+6)%7;
  const done=new Set(hist.map(h=>h.date));
  return `<div class="card"><h3>Frequência de treinos</h3><div class="freq">${days.map((d,i)=>{
    const dt=new Date(now);dt.setDate(now.getDate()-dow+i);
    const iso=dt.toISOString().slice(0,10),isDone=done.has(iso);
    return `<div><i class="${isDone?'done':i===dow?'today':''}">${isDone?'✓':i===dow?'!':''}</i><span>${d}</span></div>`}).join('')}</div></div>`;
}
function menuGrid(u){
  const t=(icon,label,view,wide)=>`<button class="menu-tile ${wide?'wide':''}" onclick="go('${view}')"><span class="avatar teal">${icon}</span>${label}</button>`;
  return `<div class="menu-grid">${t('🏋','Treinos','treinos')}${t('＋','Treinos extras','treinos')}
  ${t('⚖','Avaliações','medidas')}${t('📈','Meu progresso','progresso')}
  ${t('$','Faturas','financeiro')}${t('💬','Mensagens','chat')}
  ${t('🎧','Música para treino','musica',true)}</div>`;
}

function vInicio(u){
  if(u.role==='personal'){
    const alunos=myAlunos(), charges=DB.charges.filter(c=>alunos.some(a=>a.id===c.alunoId));
    const open=charges.filter(c=>c.status!=='pago').reduce((sum,c)=>sum+c.value,0);
    const waiting=charges.filter(c=>c.status==='aguardando');
    const late=charges.filter(c=>['pendente','recusado'].includes(c.status)&&c.due<today());
    const week=DB.history.filter(h=>alunos.some(a=>a.id===h.alunoId)&&Date.now()-new Date(h.date)<7*864e5).length;
    return `${header(u,'Olá, '+esc(u.name.split(' ')[0])+' 👋','Você é o administrador: alunos, treinos, cobranças e bloqueios.')}
    <div class="grid2">
      <div class="stat"><b>${alunos.filter(a=>!a.blocked).length}</b><span>Alunos ativos</span></div>
      <div class="stat"><b>${week}</b><span>Treinos na semana</span></div>
      <div class="stat"><b>${DB.workouts.filter(w=>w.personalId===u.id).length}</b><span>Fichas montadas</span></div>
      <div class="stat"><b>${money(open)}</b><span>Em aberto</span></div>
    </div>
    ${solicitacoesPendentes().length?`<button class="item alert" onclick="go('solicitacoes')"><div class="avatar">🌱</div>
      <div class="grow"><h3>${solicitacoesPendentes().length} avaliação${solicitacoesPendentes().length>1?'ões iniciais':' inicial'} aguardando</h3>
      <small>${esc(solicitacoesPendentes().map(a=>a.nome).join(', '))} · toque para aprovar e criar o aluno</small></div><span>›</span></button>`:''}
    ${waiting.length?`<button class="item alert" onclick="go('financeiro')"><div class="avatar">🧾</div>
      <div class="grow"><h3>${waiting.length} comprovante${waiting.length>1?'s':''} aguardando aprovação</h3>
      <small>Toque para ver e aprovar ou recusar</small></div><span>›</span></button>`:''}
    ${late.length?`<button class="item alert" onclick="finFilter='atrasadas';go('financeiro')"><div class="avatar">⏰</div>
      <div class="grow"><h3>${late.length} cobrança${late.length>1?'s atrasadas':' atrasada'}</h3>
      <small>${money(late.reduce((sum,c)=>sum+c.value,0))} em atraso · toque para cobrar</small></div><span>›</span></button>`:''}
    ${alunos.filter(a=>a.passRequestAt).length?`<button class="item alert" onclick="go('alunos')"><div class="avatar">🔑</div>
      <div class="grow"><h3>${alunos.filter(a=>a.passRequestAt).length} aluno${alunos.filter(a=>a.passRequestAt).length>1?'s pediram':' pediu'} nova senha</h3>
      <small>${esc(alunos.filter(a=>a.passRequestAt).map(a=>a.name).join(', '))} · toque, abra o aluno e redefina em “Senha do aluno”</small></div><span>›</span></button>`:''}
    ${!u.pixKey?`<button class="item alert" onclick="go('financeiro')"><div class="avatar">◆</div>
      <div class="grow"><h3>Cadastre sua chave Pix</h3><small>Sem ela o aluno não consegue pagar pelo app</small></div><span>›</span></button>`:''}
    <h2>Alunos</h2>
    ${alunos.map(a=>{const oc=openCharges(a.id);const isLate=oc.some(c=>c.due<today()&&c.status!=='aguardando');
      return `<button class="item" onclick="openAluno('${a.id}')"><div class="avatar">${esc(a.name[0])}</div>
      <div class="grow"><h3>${esc(a.name)}</h3><small>${esc(a.goal||'Sem objetivo definido')}</small>
      ${a.blocked?'<span class="tag late">Bloqueado</span>':isLate?'<span class="tag late">Mensalidade atrasada</span>':'<span class="tag ok">Ativo</span>'}</div><span>›</span></button>`}).join('')
      ||'<div class="card empty">Nenhum aluno ainda.<br>Cadastre ou convide pelo botão abaixo.</div>'}
    <button class="btn lime" onclick="alunoFormOpen=true;go('alunos')">＋ Cadastrar aluno</button>
    <button class="btn ghost mt" onclick="invite()">Convidar aluno por link</button>
    <div class="row mt"><button class="btn ghost" onclick="newWorkout()">Montar treino</button>
    <button class="btn ghost" onclick="go('financeiro')">Financeiro</button></div>
    <button class="btn ghost mt" onclick="go('musica')">🎧 Música para treino</button>`;
  }
  const ws=DB.workouts.filter(w=>w.alunoId===u.id);
  const hist=DB.history.filter(h=>h.alunoId===u.id);
  const last=hist[hist.length-1];
  const due=openCharges(u.id).filter(c=>c.status!=='aguardando'&&daysUntil(c.due)<=7);
  const waiting=openCharges(u.id).filter(c=>c.status==='aguardando');
  return `${header(u,greet()+', '+esc(u.name.split(' ')[0])+'!','Pronto para o treino de hoje?')}
  ${due.map(c=>`<button class="item alert" onclick="go('financeiro')"><div class="avatar">$</div>
    <div class="grow"><h3>${esc(c.desc)} · ${money(c.value)}</h3><small>${chargeInfo(c).label} · vence ${fmtDate(c.due)} · toque para pagar no Pix</small></div><span>›</span></button>`).join('')}
  ${waiting.map(c=>`<div class="item"><div class="avatar">🧾</div>
    <div class="grow"><h3>Comprovante enviado</h3><small>${esc(c.desc)} aguardando aprovação do personal</small></div>${chargeTag(c)}</div>`).join('')}
  <div class="card motiva-card"><p class="motiva-frase">${fraseDoDia()}</p>
    <div class="motiva-row"><span>🔥 <b>${conquistas(u.id).seq}</b> dia${conquistas(u.id).seq===1?'':'s'} de sequência</span>
    <span>Meta da semana <b>${conquistas(u.id).semana}/3</b></span></div>
    <div class="progress mt"><i style="width:${Math.min(100,conquistas(u.id).semana/3*100)}%"></i></div>
    <div class="row mt">
      <button class="btn ghost" onclick="cartaoConquista('${u.id}','sequencia')">🏆 Minha conquista</button>
      <button class="btn ghost" onclick="convidarAmigo()">👥 Convidar amigo</button>
    </div></div>
  ${freqWeek(hist)}
  ${ws[0]?`<div class="hero"><span class="pill">Treino de hoje</span>
    <h1 class="mt">${esc(ws[0].name)}</h1><p class="sub">${ws[0].items.length} exercícios · cerca de 50 min</p>
    <button class="btn lime" onclick="startExec('${ws[0].id}')">▶ INICIAR</button></div>`:''}
  ${menuGrid(u)}
  <div class="grid2">
    <div class="stat"><b>${hist.length}</b><span>Treinos feitos</span></div>
    <div class="stat"><b>${last?fmtDate(last.date).slice(0,5):'—'}</b><span>Último treino</span></div>
  </div>
  <h2>Minhas fichas</h2>
  ${ws.map(w=>`<button class="item" onclick="startExec('${w.id}')"><div class="avatar teal">🏋</div>
    <div class="grow"><h3>${esc(w.name)}</h3><small>${w.items.map(i=>esc(exById(i.exId).name)+' '+esc(itemResumo(i))).join('<br>')}</small></div><span>›</span></button>`).join('')||'<div class="card empty">Seu personal ainda não montou sua ficha.</div>'}`;
}
window.invite=()=>{
  const link=APP_URL+'/?convite='+session;
  shareLink('Convite DiFit',
    'Você foi convidado para treinar no DiFit com seu personal. Abra o link, crie sua conta de aluno e comece:',
    link);
};

/* ---------- Treinos / montador ---------- */
function itemResumo(i,semNota){
  return i.sets+'×'+i.reps+(Number(i.load)?' · '+String(i.load).replace('.',',')+' kg':'')+
    (Number(i.rest)?' · descanso '+i.rest+'s':'')+(!semNota&&i.note?' · '+i.note:'');
}
function itemPadrao(e){
  if(e.group==='Cardio')return {exId:e.id,sets:1,reps:'20 min',load:0,rest:0,note:''};
  if(e.name==='Prancha abdominal')return {exId:e.id,sets:3,reps:'40s',load:0,rest:45,note:''};
  return {exId:e.id,sets:3,reps:'12',load:20,rest:60,note:''};
}
function vTreinos(u){
  const ws=u.role==='personal'?DB.workouts.filter(w=>w.personalId===u.id):DB.workouts.filter(w=>w.alunoId===u.id);
  return `${header(u,'Treinos',u.role==='personal'?'Fichas dos seus alunos.':'Toque numa ficha para treinar.')}
  ${ws.map(w=>{const a=DB.users.find(x=>x.id===w.alunoId);return `<div class="item"><div class="avatar teal">🏋</div>
    <div class="grow"><h3>${esc(w.name)}</h3><small>${u.role==='personal'?esc(a?.name||'')+' · ':''}${w.items.length} exercícios</small>
    <small>${w.items.map(i=>`${esc(exById(i.exId).name)} — ${esc(itemResumo(i))}`).join('<br>')}</small></div>
    ${u.role==='aluno'?`<button class="btn small lime" onclick="startExec('${w.id}')">INICIAR</button>`
      :`<div class="actions"><button class="btn small ghost" onclick="editWorkout('${w.id}')">Editar</button>
        <button class="icon-btn" title="Excluir" onclick="delWorkout('${w.id}')">🗑</button></div>`}</div>`}).join('')
    ||'<div class="card empty">Nenhuma ficha ainda.</div>'}
  ${u.role==='personal'?`<button class="fab" onclick="newWorkout()" aria-label="Novo treino">＋</button>`:''}`;
}
window.delWorkout=id=>{
  const w=DB.workouts.find(x=>x.id===id);
  if(!w||w.personalId!==session)return;
  if(confirm('Excluir a ficha "'+w.name+'"?')){DB.workouts=DB.workouts.filter(x=>x.id!==id);save();render();toast('Ficha excluída')}};
window.newWorkout=alunoId=>{builder={id:null,name:'',alunoId:alunoId||myAlunos()[0]?.id||'',items:[]};view='montar';render()};
window.editWorkout=id=>{
  const w=DB.workouts.find(x=>x.id===id);
  if(!w||w.personalId!==session)return;
  builder={id:w.id,name:w.name,alunoId:w.alunoId,items:JSON.parse(JSON.stringify(w.items))};
  view='montar';render();window.scrollTo(0,0)};
function vMontar(u){
  const alunos=myAlunos();if(!builder.alunoId&&alunos[0])builder.alunoId=alunos[0].id;
  return `${header(u,builder.id?'Editar treino':'Montar treino','Adicione exercícios definindo séries, repetições, carga, descanso e observação.')}
  <div class="card">
    <label>Nome da ficha</label><input id="b-name" placeholder="Ex.: Treino A · Peito" value="${esc(builder.name)}" oninput="builder.name=this.value">
    <label>Aluno</label><select id="b-aluno" onchange="builder.alunoId=this.value">
      ${alunos.map(a=>`<option value="${a.id}" ${builder.alunoId===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
  </div>
  <h2>Exercícios (${builder.items.length})</h2>
  ${builder.items.map((i,idx)=>`<div class="builder-row"><div class="builder-top"><div class="nm">${esc(exById(i.exId).name)}</div>
    <button class="icon-btn" onclick="builder.items.splice(${idx},1);render()">✕</button></div>
    <div class="builder-inputs">
    <label>Séries<input type="number" min="1" max="20" value="${i.sets}" onchange="builder.items[${idx}].sets=Math.min(20,Math.max(1,+this.value||1))"></label>
    <label>Repetições<input value="${esc(i.reps)}" placeholder="10-12" onchange="builder.items[${idx}].reps=this.value.trim()||'12'"></label>
    <label>Carga (kg)<input type="number" min="0" step="0.5" value="${i.load}" onchange="builder.items[${idx}].load=Math.max(0,+this.value||0)"></label>
    <label>Descanso s<input type="number" min="0" max="600" step="15" value="${i.rest}" onchange="builder.items[${idx}].rest=Math.min(600,Math.max(0,+this.value||0))"></label>
    </div>
    <label class="builder-note">Observação<input placeholder="Ex.: descer controlado, pegada aberta…" value="${esc(i.note||'')}" onchange="builder.items[${idx}].note=this.value.trim()"></label>
    <small class="builder-resumo">${esc(itemResumo(i))}</small></div>`).join('')
    ||'<div class="card empty">Nenhum exercício ainda.<br>Toque em “Adicionar” abaixo.</div>'}
  <button class="btn ghost" onclick="go('exercicios')">＋ Adicionar exercício</button>
  <button class="btn lime mt" onclick="saveWorkout()">${builder.id?'Salvar alterações':'Salvar ficha'}</button>`;
}
window.saveWorkout=()=>{const n=$('#b-name'),a=$('#b-aluno');if(n)builder.name=n.value;if(a)builder.alunoId=a.value;
  if(!builder.alunoId){toast('Convide um aluno primeiro');return}
  if(!builder.items.length){toast('Adicione pelo menos um exercício');return}
  if(!myAlunos().some(a=>a.id===builder.alunoId)){toast('Escolha um aluno seu');return}
  if(builder.id){
    const w=DB.workouts.find(x=>x.id===builder.id&&x.personalId===session);
    if(!w){toast('Ficha não encontrada');return}
    w.name=builder.name.trim()||'Treino sem nome';w.alunoId=builder.alunoId;w.items=builder.items;
    save();view='treinos';render();toast('Ficha atualizada ✓');return;
  }
  DB.workouts.unshift({id:uid(),name:builder.name.trim()||'Treino sem nome',alunoId:builder.alunoId,personalId:session,items:builder.items});
  save();view='treinos';render();toast('Ficha salva para o aluno ✓');
};

/* ---------- Biblioteca ---------- */
function vExercicios(u){
  const busca=libSearch.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const list=allExercises().filter(e=>(libFilter==='Todos'||e.mgroup===libFilter)
    &&(libCat==='Todas'||(e.cats||[]).includes(libCat))
    &&e.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(busca));
  const filtrando=libFilter!=='Todos'||libCat!=='Todas'||libSearch;
  return `${header(u,'Exercícios',allExercises().length+' exercícios · toque na imagem para ver a animação.')}
  <div class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
  <input placeholder="Buscar exercício…" value="${esc(libSearch)}" oninput="libSearch=this.value;render();const i=document.querySelector('.search input');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></div>
  <div class="lib-filters">
    <select aria-label="Grupos musculares" onchange="libFilter=this.value;render()">
      <option value="Todos" ${libFilter==='Todos'?'selected':''}>Grupos musculares</option>
      ${GRUPOS_MFIT.map(g=>`<option value="${g}" ${libFilter===g?'selected':''}>${g}</option>`).join('')}
    </select>
    <select aria-label="Categorias" onchange="libCat=this.value;render()">
      <option value="Todas" ${libCat==='Todas'?'selected':''}>Categorias</option>
      ${CATEGORIAS.map(c=>`<option value="${c}" ${libCat===c?'selected':''}>${c}</option>`).join('')}
    </select>
  </div>
  ${filtrando?`<div class="lib-active"><span>${list.length} exercício${list.length===1?'':'s'} encontrado${list.length===1?'':'s'}${libFilter!=='Todos'?' · '+esc(libFilter):''}${libCat!=='Todas'?' · '+esc(libCat):''}</span><button class="chip" onclick="libFilter='Todos';libCat='Todas';libSearch='';render()">Limpar</button></div>`:''}
  ${list.map(e=>`<div class="item">${exThumb(e,'small')}
    <div class="grow"><h3>${esc(e.name)}</h3><small>${esc(e.mgroup)} · ${esc(e.equip)} · ${esc(e.tipo)}${e.cats&&e.cats.length?' · '+esc(e.cats.join(', ')):''}</small></div>
    ${u.role==='personal'?`<button class="btn small ${builder.items.some(i=>i.exId===e.id)?'ghost':'lime'}" onclick="addToBuilder('${e.id}')">${builder.items.some(i=>i.exId===e.id)?'✓ Na ficha · editar':'＋ Ficha'}</button>`:''}
  </div>`).join('')||'<div class="card empty">Nada encontrado.</div>'}
  ${u.role==='personal'?`<div class="card"><h3>Exercício próprio</h3>
    <label>Nome</label><input id="ce-name" placeholder="Ex.: Puxada com corda">
    <div class="row"><div><label>Grupo</label><select id="ce-group">${GRUPOS_MFIT.map(g=>`<option>${g}</option>`).join('')}</select></div>
    <div><label>Categoria</label><select id="ce-cat">${CATEGORIAS.map(c=>`<option>${c}</option>`).join('')}</select></div></div>
    <label>Equipamento</label><input id="ce-equip" placeholder="Polia">
    <button class="btn ghost mt" onclick="addCustom()">Adicionar à biblioteca</button></div>
  ${builder.items.length?`<button class="btn lime" onclick="go('montar')">Ver ficha (${builder.items.length}) →</button>`:''}`:''}`;
}
window.addToBuilder=id=>{
  const e=exById(id);if(!e)return;
  const existente=builder.items.find(i=>i.exId===id);
  const item=existente?{...existente}:itemPadrao(e);
  document.querySelector('.ex-sheet')?.remove();
  const el=document.createElement('div');
  el.className='install-sheet ex-sheet';
  el.innerHTML=`<div class="share-card install-card ex-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <div class="ex-head">${exThumb(e)}<div><h3>${esc(e.name)}</h3>
    <p class="sub">${esc(e.mgroup||e.group)} · ${esc(e.equip)}${e.cats&&e.cats.length?' · '+esc(e.cats.join(', ')):''}<br>${existente?'Ajuste como este exercício entra na ficha.':'Defina como este exercício entra na ficha.'}</p></div></div>
    <div class="ex-grid">
      <label>Séries<input id="ex-sets" type="number" min="1" max="20" inputmode="numeric" value="${item.sets}"></label>
      <label>Repetições<input id="ex-reps" placeholder="Ex.: 12 ou 10-12" value="${esc(item.reps)}"></label>
      <label>Carga (kg)<input id="ex-load" type="number" min="0" step="0.5" inputmode="decimal" value="${item.load}"></label>
      <label>Descanso (s)<input id="ex-rest" type="number" min="0" max="600" step="15" inputmode="numeric" value="${item.rest}"></label>
    </div>
    <div class="chips ex-rest-chips">${[30,45,60,90,120].map(v=>`<button type="button" class="chip" data-rest="${v}">${v}s</button>`).join('')}</div>
    <label>Observação</label>
    <input id="ex-note" placeholder="Ex.: descer controlado, pegada aberta, até a falha…" value="${esc(item.note||'')}">
    <p class="sub ex-resumo" data-resumo></p>
    <button class="btn lime mt" data-ok>${existente?'Salvar na ficha':'＋ Adicionar à ficha'}</button>
    ${existente?'<button class="btn ghost mt" data-remover>Remover da ficha</button>':''}
  </div>`;
  const ler=()=>({exId:id,
    sets:Math.min(20,Math.max(1,parseInt(el.querySelector('#ex-sets').value)||1)),
    reps:el.querySelector('#ex-reps').value.trim()||'12',
    load:Math.max(0,parseFloat(String(el.querySelector('#ex-load').value).replace(',','.'))||0),
    rest:Math.min(600,Math.max(0,parseInt(el.querySelector('#ex-rest').value)||0)),
    note:el.querySelector('#ex-note').value.trim()});
  const atualizar=()=>{el.querySelector('[data-resumo]').textContent='Na ficha: '+itemResumo(ler())};
  el.querySelectorAll('input').forEach(i=>i.addEventListener('input',atualizar));
  el.querySelectorAll('[data-rest]').forEach(b=>b.onclick=()=>{
    el.querySelector('#ex-rest').value=b.dataset.rest;atualizar()});
  atualizar();
  el.addEventListener('click',ev=>{if(ev.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  el.querySelector('[data-ok]').onclick=()=>{
    const novo=ler();
    const idx=builder.items.findIndex(i=>i.exId===id);
    if(idx>=0)builder.items[idx]=novo;else builder.items.push(novo);
    el.remove();render();
    toast((existente?'Atualizado na ficha: ':'Adicionado à ficha: ')+e.name+' · '+itemResumo(novo)+' ✓')};
  const rem=el.querySelector('[data-remover]');
  if(rem)rem.onclick=()=>{builder.items=builder.items.filter(i=>i.exId!==id);
    el.remove();render();toast(e.name+' removido da ficha')};
  document.body.appendChild(el);
};
window.addCustom=()=>{
  const name=$('#ce-name').value.trim();if(!name){toast('Dê um nome ao exercício');return}
  DB.customExercises.push({id:uid(),name,group:$('#ce-group').value,mgroup:$('#ce-group').value,cats:[$('#ce-cat').value],equip:$('#ce-equip').value.trim()||'Livre'});
  save();render();toast('Exercício adicionado ✓');
};

/* ---------- Execução ---------- */
window.startExec=id=>{
  const u=me(),w=DB.workouts.find(x=>x.id===id);
  if(!w||!u||u.role!=='aluno'||w.alunoId!==u.id)return;
  if(u.blocked){view='bloqueado';render();toast('Acesso bloqueado pelo personal');return}
  exec={workout:w,started:Date.now(),done:{},loads:{},series:{}};
  w.items.forEach((i,ii)=>{exec.loads[ii]=i.load;
    const repsPadrao=parseInt(i.reps)||'';
    for(let s2=0;s2<i.sets;s2++)exec.series[ii+'-'+s2]={reps:repsPadrao,load:i.load||0}});
  view='executar';render();
};
function vExecutar(u){
  if(!exec)return vTreinos(u);
  const w=exec.workout;
  const total=w.items.reduce((s,i)=>s+i.sets,0);
  const done=Object.values(exec.done).filter(Boolean).length;
  return `${header(u,esc(w.name),'Marque cada série e registre repetições feitas e carga usada.')}
  <div class="start-bar"><div class="row" style="align-items:center"><div><small style="opacity:.8;font-weight:800">TEMPO DE TREINO</small><div class="elapsed" id="elapsed">0m 00s</div></div>
  <span class="pill" style="flex:0">● Em andamento</span></div></div>
  <button class="btn ghost mb" onclick="go('musica')">🎧 Música para treino</button>
  <div class="card"><div class="row" style="align-items:center"><b>${done} de ${total} séries</b><span class="pill" style="flex:0">${Math.round(done/total*100)}%</span></div>
  <div class="progress mt"><i style="width:${done/total*100}%"></i></div></div>
  ${w.items.map((i,ii)=>`<div class="card"><div style="display:flex;gap:13px;align-items:center">${exThumb(exById(i.exId))}
    <div><h3>${ii+1}. ${esc(exById(i.exId).name)}</h3>
    <p class="sub" style="margin:4px 0 0">Prescrito: ${esc(itemResumo(i,true))}${i.note?'<br>📝 '+esc(i.note):''}</p></div></div>
    <div class="set-head"><span></span><span></span><span>Reps feitas</span><span>Carga usada</span></div>
    ${Array.from({length:i.sets},(_,s)=>{const k=ii+'-'+s;const reg=exec.series[k]||{reps:'',load:i.load||0};return `<div class="set-row">
      <button class="check ${exec.done[k]?'done':''}" onclick="toggleSet('${k}',${i.rest})" aria-label="Marcar série ${s+1} feita">${exec.done[k]?'✓':''}</button>
      <div class="grow" style="flex:1"><b>Série ${s+1}</b><br><small style="color:var(--muted)">meta ${esc(i.reps)} reps</small></div>
      <input type="number" min="0" max="999" inputmode="numeric" value="${reg.reps}" placeholder="${esc(i.reps)}"
        onchange="exec.series['${k}'].reps=this.value===''? '' : Math.max(0,parseInt(this.value)||0)" aria-label="Repetições feitas na série ${s+1}">
      <div class="set-load"><input type="number" step="0.5" min="0" inputmode="decimal" value="${reg.load}"
        onchange="exec.series['${k}'].load=Math.max(0,parseFloat(this.value)||0);exec.loads[${ii}]=exec.series['${k}'].load" aria-label="Carga usada em kg na série ${s+1}"><span>kg</span></div>
    </div>`}).join('')}</div>`).join('')}
  <div class="card center"><h3>⏱ Descanso</h3><div class="timer" id="timer">0:00</div>
    <div class="row"><button class="btn ghost" onclick="startTimer(60)">1 min</button>
    <button class="btn ghost" onclick="startTimer(90)">1:30</button>
    <button class="btn ghost" onclick="startTimer(0)">Parar</button></div></div>
  <button class="btn lime" onclick="finishExec()">✓ Finalizar treino</button>`;
}
window.toggleSet=(k,rest)=>{
  exec.done[k]=!exec.done[k];render();
  if(exec.done[k]&&rest>0)startTimer(rest);
};
window.startTimer=sec=>{
  clearInterval(timerInt);timerLeft=sec;
  const draw=()=>{const el=$('#timer');if(el)el.textContent=Math.floor(timerLeft/60)+':'+String(timerLeft%60).padStart(2,'0')};
  draw();if(sec<=0)return;
  timerInt=setInterval(()=>{timerLeft--;draw();
    if(timerLeft<=0){clearInterval(timerInt);toast('Descanso acabou. Bora! 💪');try{navigator.vibrate&&navigator.vibrate(300)}catch(e){}}},1000);
};
window.finishExec=()=>{
  const w=exec.workout;
  const detalhes=w.items.map((i,ii)=>{
    const series=Array.from({length:i.sets},(_,ss)=>{const k=ii+'-'+ss;
      const reg=exec.series[k]||{};
      return {done:!!exec.done[k],
        reps:reg.reps===''||reg.reps==null?(parseInt(i.reps)||0):Number(reg.reps)||0,
        load:Number(reg.load)||0}});
    const feitas=series.filter(x=>x.done);
    return {name:exById(i.exId).name,sets:i.sets,reps:String(i.reps),
      load:feitas.length?Math.max(...feitas.map(x=>x.load)):(i.load||0),
      prescribedLoad:i.load||0,rest:i.rest||0,note:i.note||'',
      doneSets:feitas.length,
      repsDone:feitas.reduce((s2,x)=>s2+x.reps,0),
      volume:feitas.reduce((s2,x)=>s2+x.reps*x.load,0),
      series};
  });
  const volume=Math.round(detalhes.reduce((s,i)=>s+i.volume,0));
  const loads={};detalhes.forEach(d=>loads[d.name]=d.load);
  DB.history.push({id:uid(),alunoId:session,workoutName:w.name,date:today(),
    minutes:Math.max(1,Math.round((Date.now()-exec.started)/60000)),volume,loads,detalhes});
  const minutos=Math.max(1,Math.round((Date.now()-exec.started)/60000));
  save();exec=null;view='progresso';render();
  celebracaoTreino(session,w.name,minutos,volume);
};


/* ---------- Conquistas, sequência e cartão social ----------
   Cartão de conquista em imagem (1080x1920, formato stories) gerado
   no aparelho, com a marca DiFit e o link, para compartilhar no
   Instagram/WhatsApp e motivar outros a usarem. Sem copiar
   identidade de ninguém: arte própria, preto/laranja do DiFit. */
function streakDays(hist){
  const dias=new Set(hist.map(h=>h.date));
  const d=new Date();let n=0;
  if(!dias.has(d.toISOString().slice(0,10)))d.setDate(d.getDate()-1);
  while(dias.has(d.toISOString().slice(0,10))){n++;d.setDate(d.getDate()-1)}
  return n;
}
function weekCount(hist){
  const now=new Date(),dow=(now.getDay()+6)%7;
  const ini=new Date(now);ini.setDate(now.getDate()-dow);ini.setHours(0,0,0,0);
  return hist.filter(h=>new Date(h.date+'T12:00:00')>=ini).length;
}
function conquistas(alunoId){
  const hist=DB.history.filter(h=>h.alunoId===alunoId);
  const meas=DB.measures.filter(m=>m.alunoId===alunoId);
  const seq=streakDays(hist),semana=weekCount(hist);
  const perda=meas.length>=2?+(meas[0].weight-meas[meas.length-1].weight).toFixed(1):0;
  const medalhas=[];
  [[1,'🌱 Primeiro treino'],[5,'🔥 5 treinos'],[10,'💪 10 treinos'],
   [25,'🏅 25 treinos'],[50,'🏆 50 treinos'],[100,'👑 100 treinos']]
    .forEach(([n,t])=>{if(hist.length>=n)medalhas.push(t)});
  if(seq>=3)medalhas.push('⚡ Sequência de '+seq+' dias');
  if(semana>=3)medalhas.push('📅 Meta da semana batida');
  if(perda>=2)medalhas.push('⚖ −'+String(perda).replace('.',',')+' kg');
  return {hist,meas,seq,semana,perda,medalhas,total:hist.length};
}
const FRASES_DIA=[
 'Constância vence motivação. Um treino de cada vez. 💪',
 'Você não precisa ser o melhor hoje. Só precisa aparecer.',
 'Pequeno progresso todo dia vira grande resultado.',
 'Cuide do corpo que Deus te deu. Bora treinar! 🙏',
 'Daqui a um ano você vai desejar ter começado hoje.',
 'Disciplina é fazer mesmo sem vontade. Você consegue!',
 'Seu único concorrente é quem você era ontem.'];
const fraseDoDia=()=>FRASES_DIA[new Date().getDate()%FRASES_DIA.length];

function desenharCartao(aluno,tipo){
  const c=conquistas(aluno.id);
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;
  const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,0,1920);
  g.addColorStop(0,'#141414');g.addColorStop(.55,'#000');g.addColorStop(1,'#1a0d00');
  x.fillStyle=g;x.fillRect(0,0,1080,1920);
  const glow=(cx,cy,r,cor)=>{const rg=x.createRadialGradient(cx,cy,0,cx,cy,r);
    rg.addColorStop(0,cor);rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;
    x.fillRect(cx-r,cy-r,r*2,r*2)};
  glow(880,260,560,'rgba(255,106,0,.42)');glow(120,1650,520,'rgba(255,149,0,.26)');
  x.strokeStyle='rgba(255,255,255,.20)';x.lineWidth=3;
  x.beginPath();x.roundRect(54,54,972,1812,56);x.stroke();
  const titulo=tipo==='sequencia'?'Sequência\nem chamas! 🔥'
    :tipo==='evolucao'?'Minha\nevolução 📈':'Treino\nconcluído! 🎉';
  const ultimo=c.hist[c.hist.length-1];
  const stats=tipo==='evolucao'
    ?[[c.total,['treinos','feitos']],[c.seq,[c.seq===1?'dia':'dias','de sequência']],
      [c.perda>0?'−'+String(c.perda).replace('.',',')+' kg':'—',['desde','o início']]]
    :[[c.seq,[c.seq===1?'dia':'dias','de sequência']],
      [c.semana,[c.semana===1?'treino':'treinos','esta semana']],
      [c.total,['treinos','no total']]];
  const desenhar=logo=>{
    x.textAlign='center';x.font='150px system-ui,sans-serif';x.fillText('🏆',540,300);
    x.textAlign='center';x.fillStyle='#fff';
    x.font='300 118px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    titulo.split('\n').forEach((l,i)=>x.fillText(l,540,470+i*132));
    x.fillStyle='#ff9500';x.font='600 54px system-ui,sans-serif';
    x.fillText(aluno.name.split(' ')[0]+(ultimo&&tipo==='treino'?' · '+ultimo.workoutName:''),540,730);
    stats.forEach(([v,l],i)=>{
      const bx=110+i*300;
      x.fillStyle='rgba(255,255,255,.09)';
      x.beginPath();x.roundRect(bx,820,260,240,40);x.fill();
      x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=2;x.stroke();
      x.fillStyle='#fff';
      x.font='300 '+(String(v).length>6?54:76)+'px system-ui,sans-serif';
      x.fillText(String(v),bx+130,925);
      x.fillStyle='rgba(235,235,245,.75)';x.font='500 34px system-ui,sans-serif';
      (Array.isArray(l)?l:[l]).forEach((linha,li)=>x.fillText(linha,bx+130,982+li*40));
    });
    x.fillStyle='#fff';x.font='italic 500 46px system-ui,sans-serif';
    x.fillText('“Constância vence motivação.”',540,1210);
    if(logo){const lw=280,lh=lw*logo.height/logo.width;x.globalAlpha=.95;x.drawImage(logo,(1080-lw)/2,1330,lw,lh);x.globalAlpha=1}
    x.fillStyle='#ff6a00';x.font='700 58px system-ui,sans-serif';
    x.fillText('difit.vercel.app',540,1560);
    x.fillStyle='rgba(235,235,245,.8)';x.font='500 40px system-ui,sans-serif';
    x.fillText('Personal monta. Aluno executa.',540,1635);
    x.fillText('Toque em “Quero começar” e venha treinar!',540,1705);
  };
  return new Promise(res=>{
    const img=new Image();
    img.onload=()=>{desenhar(img);res(cv)};
    img.onerror=()=>{desenhar(null);res(cv)};
    img.src='logo-difit-horizontal.png?v=21';
  });
}
window.cartaoConquista=async(alunoId,tipo)=>{
  const aluno=userById(alunoId)||me();if(!aluno)return;
  toast('Gerando seu cartão…');
  const cv=await desenharCartao(aluno,tipo||'treino');
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  const url=URL.createObjectURL(blob);
  const file=new File([blob],'difit-conquista.png',{type:'image/png'});
  const texto='Treino feito no DiFit! 💪 Personal monta, aluno executa. Quer começar também? '+APP_URL;
  document.querySelector('.cartao-sheet')?.remove();
  const el=document.createElement('div');
  el.className='install-sheet cartao-sheet';
  el.innerHTML=`<div class="share-card install-card cartao-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>🏆 Cartão de conquista</h3>
    <p class="sub">Pronto para stories e WhatsApp. Mostre sua evolução e motive alguém a começar!</p>
    <img class="cartao-img" src="${url}" alt="Cartão de conquista DiFit">
    <div class="row mt">
      <button class="btn ghost" data-tipo="treino">🎉 Treino</button>
      <button class="btn ghost" data-tipo="sequencia">🔥 Sequência</button>
      <button class="btn ghost" data-tipo="evolucao">📈 Evolução</button>
    </div>
    <button class="btn lime mt" data-share>↗ Compartilhar imagem</button>
    <a class="btn ghost mt" href="${url}" download="difit-conquista.png">⬇ Baixar imagem</a>
    <a class="btn ghost mt" href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">${WHATS_ICON} Enviar texto no WhatsApp</a>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  el.querySelectorAll('[data-tipo]').forEach(b=>b.onclick=()=>{el.remove();cartaoConquista(alunoId,b.dataset.tipo)});
  el.querySelector('[data-share]').onclick=async()=>{
    try{
      if(navigator.canShare&&navigator.canShare({files:[file]}))
        await navigator.share({files:[file],title:'Minha conquista no DiFit',text:texto});
      else if(navigator.share)await navigator.share({title:'Minha conquista no DiFit',text:texto,url:APP_URL});
      else toast('Use “Baixar imagem” e poste nos stories 📸');
    }catch(e){if(e&&e.name!=='AbortError')toast('Não consegui compartilhar; baixe a imagem 📸')}
  };
  document.body.appendChild(el);
};

/* ---------- Postar o treino no Instagram ----------
   Arte pronta (stories 1080x1920 ou feed 1080x1350) com o breve
   levantamento do treino + frase motivacional, legenda pronta para
   copiar e compartilhamento nativo (o Instagram aparece ali).
   Honesto: o Instagram não aceita postagem automática de fora;
   o caminho é compartilhar a arte e colar a legenda — 2 toques. */
const FRASES_TREINO=[
 'Constância vence motivação. Um treino de cada vez. 💪',
 'Tudo posso naquele que me fortalece. (Fp 4.13) 🙏',
 'Cuide do corpo que Deus te deu. Hoje eu cuidei do meu!',
 'Você não precisa ser o melhor hoje. Só precisa aparecer.',
 'Pequeno progresso todo dia vira grande resultado.',
 'Disciplina é fazer mesmo sem vontade. Feito! ✅',
 'O corpo alcança o que a mente acredita. Bora!',
 'Seu único concorrente é quem você era ontem.',
 'Força e coragem: não desista no meio do caminho. (Js 1.9)',
 'Daqui a um ano você vai desejar ter começado hoje.',
 'Treino feito é promessa cumprida com você mesmo.',
 'Alegria do Senhor é a nossa força — e hoje teve treino! (Ne 8.10)'];
function levantamentoTreino(aluno,h){
  const c=conquistas(aluno.id);
  let itens=(h.detalhes&&h.detalhes.length)?h.detalhes:null;
  if(!itens){ /* treino antigo, sem detalhes: monta da ficha + cargas */
    const w=DB.workouts.find(x=>x.alunoId===aluno.id&&x.name===h.workoutName);
    itens=w?w.items.map(i=>({name:exById(i.exId).name,sets:i.sets,reps:String(i.reps),
      load:(h.loads&&h.loads[exById(i.exId).name])||i.load||0,doneSets:i.sets}))
      :Object.keys(h.loads||{}).map(n=>({name:n,sets:0,reps:'',load:h.loads[n],doneSets:0}));
  }
  const series=itens.reduce((s,i)=>s+(i.doneSets||i.sets||0),0);
  const reps=itens.reduce((s,i)=>s+(i.repsDone!=null?i.repsDone:(i.doneSets||i.sets||0)*(parseInt(i.reps)||0)),0);
  return {h,itens,series,reps,seq:c.seq,semana:c.semana,total:c.total,perda:c.perda};
}
function fraseTreino(lev,extra){
  const base=(lev.total+lev.h.date.split('-').join('')*1+(extra||0))%FRASES_TREINO.length;
  return FRASES_TREINO[Math.abs(base)%FRASES_TREINO.length];
}
function legendaInstagram(aluno,lev,frase){
  const linhas=lev.itens.slice(0,8).map(i=>
    '• '+i.name+(i.sets?' — '+(i.doneSets||i.sets)+' séries'+
      (i.repsDone?' · '+i.repsDone+' reps':' · '+i.reps+' reps'):'')+(i.load?' · '+i.load+' kg':''));
  return ['Treino feito! 💪 '+lev.h.workoutName+' ('+fmtDate(lev.h.date)+')','',
    '⏱ '+lev.h.minutes+' min'+(lev.series?' · '+lev.series+' séries':'')+
    (lev.reps?' · '+lev.reps+' repetições':'')+
    (Number(lev.h.volume)?' · volume '+Number(lev.h.volume).toLocaleString('pt-BR')+' kg':''),
    ...linhas,
    lev.seq>1?'🔥 '+lev.seq+' dias de sequência!':'',
    lev.perda>0?'⚖ Já foram −'+String(lev.perda).replace('.',',')+' kg desde o início!':'',
    '',frase,'',
    'Treino montado pelo meu personal no DiFit. Quer começar também? '+APP_URL,
    '#treino #academia #saude #disciplina #constancia #fe #DiFit']
    .filter(l=>l!=='').join('\n');
}
/* Estilos da arte: foto cheia, foto com faixa inferior, escuro
   (o de sempre) e claro. A foto escolhida (galeria ou câmera)
   fica guardada aqui para trocar de formato/frase sem perder. */
const ESTILOS_ARTE=[
  ['foto','📸 Foto cheia'],['faixa','🖼 Foto + faixa'],
  ['escuro','🌙 Escuro'],['claro','☀️ Claro']];
let arteEstilo='escuro',arteFoto=null,arteFotoUrl=null;
function desenharFotoCover(x,foto,dx,dy,dw,dh){
  const fw=foto.width,fh=foto.height,esc=Math.max(dw/fw,dh/fh);
  const sw=dw/esc,sh=dh/esc;
  x.drawImage(foto,(fw-sw)/2,(fh-sh)/2,sw,sh,dx,dy,dw,dh);
}
function desenharArteTreino(aluno,lev,frase,formato,estilo,foto){
  estilo=estilo||'escuro';
  const W=1080,H=formato==='feed'?1350:1920,feed=formato==='feed';
  const claro=estilo==='claro',comFoto=(estilo==='foto'||estilo==='faixa')&&foto;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const x=cv.getContext('2d');
  const pal=claro?{titulo:'#141414',sub:'rgba(20,20,20,.68)',statBg:'rgba(255,255,255,.82)',
      statStroke:'rgba(20,20,20,.14)',statVal:'#141414',statLabel:'rgba(20,20,20,.62)',
      item:'#1c1c1e',itemVal:'rgba(20,20,20,.72)',extra:'#d64f00',frase:'#141414',
      rodape:'rgba(20,20,20,.68)',borda:'rgba(20,20,20,.16)'}
    :{titulo:'#fff',sub:'rgba(235,235,245,.85)',
      statBg:comFoto?'rgba(0,0,0,.45)':'rgba(255,255,255,.09)',
      statStroke:'rgba(255,255,255,.30)',statVal:'#fff',statLabel:'rgba(235,235,245,.8)',
      item:'#fff',itemVal:'rgba(235,235,245,.9)',extra:'#ffb020',frase:'#fff',
      rodape:'rgba(235,235,245,.85)',borda:'rgba(255,255,255,.22)'};
  const glow=(cx,cy,r,cor)=>{const rg=x.createRadialGradient(cx,cy,0,cx,cy,r);
    rg.addColorStop(0,cor);rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;
    x.fillRect(cx-r,cy-r,r*2,r*2)};
  const fotoH=feed?600:860;
  if(estilo==='faixa'){
    x.fillStyle='#000';x.fillRect(0,0,W,H);
    if(foto)desenharFotoCover(x,foto,0,0,W,fotoH);
    else{const g=x.createLinearGradient(0,0,W,fotoH);
      g.addColorStop(0,'#3a3a3c');g.addColorStop(1,'#1a0d00');
      x.fillStyle=g;x.fillRect(0,0,W,fotoH);
      x.textAlign='center';x.font='150px system-ui,sans-serif';
      x.fillText('📸',W/2,fotoH/2+30);
      x.fillStyle='rgba(255,255,255,.85)';x.font='500 42px system-ui,sans-serif';
      x.fillText('Escolha uma foto abaixo',W/2,fotoH/2+120)}
    const gf=x.createLinearGradient(0,fotoH-220,0,fotoH+2);
    gf.addColorStop(0,'rgba(0,0,0,0)');gf.addColorStop(1,'#000');
    x.fillStyle=gf;x.fillRect(0,fotoH-220,W,222);
    glow(920,H-160,460,'rgba(255,106,0,.30)');
  }else if(estilo==='foto'&&foto){
    desenharFotoCover(x,foto,0,0,W,H);
    const g=x.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.45,'rgba(0,0,0,.38)');
    g.addColorStop(1,'rgba(0,0,0,.84)');
    x.fillStyle=g;x.fillRect(0,0,W,H);
  }else if(estilo==='foto'){
    const g=x.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'#3a3a3c');g.addColorStop(.6,'#141414');g.addColorStop(1,'#1a0d00');
    x.fillStyle=g;x.fillRect(0,0,W,H);
    glow(900,220,540,'rgba(255,106,0,.42)');
    x.textAlign='center';x.font='170px system-ui,sans-serif';
    x.fillText('📸',W/2,H/2-160);
    x.fillStyle='rgba(255,255,255,.9)';x.font='500 46px system-ui,sans-serif';
    x.fillText('Escolha uma foto abaixo',W/2,H/2-40);
  }else{
    const g=x.createLinearGradient(0,0,0,H);
    if(claro){g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#f3f6f9');g.addColorStop(1,'#ffe9d6')}
    else{g.addColorStop(0,'#141414');g.addColorStop(.55,'#000');g.addColorStop(1,'#1a0d00')}
    x.fillStyle=g;x.fillRect(0,0,W,H);
    glow(900,220,540,claro?'rgba(255,149,0,.30)':'rgba(255,106,0,.42)');
    glow(110,H-240,500,claro?'rgba(255,106,0,.16)':'rgba(255,149,0,.26)');
  }
  x.strokeStyle=pal.borda;x.lineWidth=3;
  x.beginPath();x.roundRect(48,48,W-96,H-96,52);x.stroke();
  const wrap=(texto,maxLargura)=>{const palavras=String(texto).split(' ');const linhas=[];let atual='';
    palavras.forEach(pa=>{const teste=atual?atual+' '+pa:pa;
      if(x.measureText(teste).width>maxLargura&&atual){linhas.push(atual);atual=pa}else atual=teste});
    if(atual)linhas.push(atual);return linhas};
  const stats=[[lev.h.minutes+' min','de treino'],
    [lev.itens.length,lev.itens.length===1?'exercício':'exercícios'],
    lev.series?[lev.series,'séries feitas']:[lev.total,'treinos no total']];
  const extras=[];
  if(lev.seq>1)extras.push('🔥 '+lev.seq+' dias de sequência');
  if(lev.semana>=3)extras.push('📅 Meta da semana batida');
  if(lev.perda>0)extras.push('⚖ −'+String(lev.perda).replace('.',',')+' kg desde o início');
  if(Number(lev.h.volume))extras.push('🏋 Volume '+Number(lev.h.volume).toLocaleString('pt-BR')+' kg');
  const rodape=logo=>{
    if(logo){const lw=168,lh=lw*logo.height/logo.width;
      x.globalAlpha=.92;x.drawImage(logo,64,H-64-lh,lw,lh);x.globalAlpha=1}
    x.textAlign='center';x.fillStyle='#ff6a00';x.font='700 56px system-ui,sans-serif';
    x.fillText('difit.vercel.app',W/2,H-(feed?128:168));
    x.fillStyle=pal.rodape;x.font='500 40px system-ui,sans-serif';
    x.fillText('Personal monta. Aluno executa.',W/2+96,H-(feed?66:98));
  };
  const desenharFaixa=logo=>{
    let y=fotoH+(feed?58:76);
    x.textAlign='center';x.fillStyle=pal.titulo;
    x.font='300 '+(feed?68:84)+'px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    x.fillText('Treino feito! 💪',W/2,y);y+=feed?56:68;
    x.fillStyle='#ff9500';x.font='600 '+(feed?40:46)+'px system-ui,sans-serif';
    x.fillText(aluno.name.split(' ')[0]+' · '+lev.h.workoutName+' · '+fmtDate(lev.h.date),W/2,y);
    y+=feed?34:44;
    stats.forEach(([v,l],i)=>{const bx=104+i*304,bw=272,bh=feed?132:168;
      x.fillStyle=pal.statBg;x.beginPath();x.roundRect(bx,y,bw,bh,34);x.fill();
      x.strokeStyle=pal.statStroke;x.lineWidth=2;x.stroke();
      x.fillStyle=pal.statVal;x.font='300 '+(String(v).length>6?50:62)+'px system-ui,sans-serif';
      x.fillText(String(v),bx+bw/2,y+(feed?66:86));
      x.fillStyle=pal.statLabel;x.font='500 32px system-ui,sans-serif';
      x.fillText(l,bx+bw/2,y+(feed?108:138))});
    y+=feed?176:216;
    const maxItens=feed?2:4;
    x.textAlign='left';
    lev.itens.slice(0,maxItens).forEach(i=>{
      x.fillStyle='#ff9500';x.font='700 40px system-ui,sans-serif';x.fillText('✓',128,y);
      x.fillStyle=pal.item;x.font='500 40px system-ui,sans-serif';
      let nome=i.name;
      if(x.measureText(nome).width>524){while(x.measureText(nome+'…').width>524&&nome.length>4)nome=nome.slice(0,-1);
        nome=nome.trim()+'…'}
      x.fillText(nome,188,y);
      x.textAlign='right';x.fillStyle=pal.itemVal;x.font='600 38px system-ui,sans-serif';
      x.fillText((i.sets?(i.doneSets||i.sets)+'×'+(i.repsDone&&i.doneSets?Math.round(i.repsDone/i.doneSets):i.reps)+' ':'')+(i.load?i.load+' kg':''),952,y);
      x.textAlign='left';y+=feed?56:70});
    if(extras.length){x.textAlign='center';x.fillStyle=pal.extra;
      x.font='600 40px system-ui,sans-serif';
      x.fillText(extras.slice(0,2).join('   ·   '),W/2,y+6);y+=feed?48:60}
    x.textAlign='center';x.fillStyle=pal.frase;
    x.font='italic 500 '+(feed?40:46)+'px system-ui,sans-serif';
    wrap('“'+frase.replace(/\s*[💪🙏✅]+$/,'')+'”',880).slice(0,2)
      .forEach(l=>{x.fillText(l,W/2,y+10);y+=feed?50:62});
    rodape(logo);
  };
  const desenhar=logo=>{
    if(estilo==='faixa'){desenharFaixa(logo);return}
    if(comFoto){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=18;x.shadowOffsetY=3}
    let y=feed?92:246; /* logo discreto no rodapé, sem roubar a cena */
    x.textAlign='center';x.fillStyle=pal.titulo;
    x.font='300 '+(feed?92:112)+'px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    x.fillText('Treino feito! 💪',W/2,y+(feed?86:104));y+=feed?150:188;
    x.fillStyle=claro?'#d64f00':'#ff9500';x.font='600 '+(feed?46:52)+'px system-ui,sans-serif';
    wrap(aluno.name.split(' ')[0]+' · '+lev.h.workoutName,880)
      .forEach(l=>{x.fillText(l,W/2,y);y+=feed?56:62});
    x.fillStyle=pal.sub;x.font='500 40px system-ui,sans-serif';
    x.fillText(fmtDate(lev.h.date),W/2,y+6);y+=feed?64:78;
    stats.forEach(([v,l],i)=>{const bx=104+i*304,bw=272,bh=feed?176:244;
      x.shadowBlur=0;x.shadowOffsetY=0;
      x.fillStyle=pal.statBg;
      x.beginPath();x.roundRect(bx,y,bw,bh,38);x.fill();
      x.strokeStyle=pal.statStroke;x.lineWidth=2;x.stroke();
      if(comFoto){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=18;x.shadowOffsetY=3}
      x.fillStyle=pal.statVal;x.font='300 '+(String(v).length>6?56:72)+'px system-ui,sans-serif';
      x.fillText(String(v),bx+bw/2,y+(feed?88:118));
      x.fillStyle=pal.statLabel;x.font='500 34px system-ui,sans-serif';
      x.fillText(l,bx+bw/2,y+(feed?140:188))});
    y+=feed?214:306;
    const maxItens=feed?4:7;
    x.textAlign='left';
    lev.itens.slice(0,maxItens).forEach(i=>{
      x.fillStyle='#ff9500';x.font='700 42px system-ui,sans-serif';
      x.fillText('✓',128,y);
      x.fillStyle=pal.item;x.font='500 '+(feed?40:42)+'px system-ui,sans-serif';
      let nome=i.name;
      if(x.measureText(nome).width>524){while(x.measureText(nome+'…').width>524&&nome.length>4)nome=nome.slice(0,-1);
        nome=nome.trim()+'…'}
      x.fillText(nome,188,y);
      x.textAlign='right';x.fillStyle=pal.itemVal;
      x.font='600 '+(feed?38:40)+'px system-ui,sans-serif';
      x.fillText((i.sets?(i.doneSets||i.sets)+'×'+(i.repsDone&&i.doneSets?Math.round(i.repsDone/i.doneSets):i.reps)+' ':'')+(i.load?i.load+' kg':''),952,y);
      x.textAlign='left';y+=feed?62:88});
    if(lev.itens.length>maxItens){x.fillStyle=pal.sub;
      x.font='500 38px system-ui,sans-serif';
      x.fillText('+ '+(lev.itens.length-maxItens)+' exercícios',188,y);y+=feed?58:80}
    y+=feed?8:44;
    if(extras.length){x.textAlign='center';x.fillStyle=pal.extra;
      x.font='600 '+(feed?40:44)+'px system-ui,sans-serif';
      wrap(extras.join('   ·   '),900).slice(0,2).forEach(l=>{x.fillText(l,W/2,y);y+=feed?52:66})}
    x.textAlign='center';x.fillStyle=pal.frase;
    x.font='italic 500 '+(feed?44:50)+'px system-ui,sans-serif';
    y+=feed?18:52;
    wrap('“'+frase.replace(/\s*[💪🙏✅]+$/,'')+'”',880).slice(0,3)
      .forEach(l=>{x.fillText(l,W/2,y);y+=feed?56:72});
    x.shadowBlur=0;x.shadowOffsetY=0;
    rodape(logo);
  };
  return new Promise(res=>{
    const img=new Image();
    img.onload=()=>{desenhar(img);res(cv)};
    img.onerror=()=>{desenhar(null);res(cv)};
    img.src=(claro?'logo-difit-horizontal-clara.png':'logo-difit-horizontal.png')+'?v=21';
  });
}
async function carregarFotoArte(file){
  if(!file)return false;
  try{
    let bmp=null;
    if(window.createImageBitmap){
      try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}
      catch(e){try{bmp=await createImageBitmap(file)}catch(e2){}}
    }
    if(!bmp){
      const url=URL.createObjectURL(file);
      bmp=await new Promise((res,rej)=>{const im=new Image();
        im.onload=()=>res(im);im.onerror=rej;im.src=url});
      if(arteFotoUrl)URL.revokeObjectURL(arteFotoUrl);
      arteFotoUrl=url;
    }
    arteFoto=bmp;
    if(arteEstilo!=='foto'&&arteEstilo!=='faixa')arteEstilo='foto';
    return true;
  }catch(e){toast('Não consegui abrir essa foto 📸');return false}
}
window.postarInstagram=async(alunoId,histId,formato,fraseExtra)=>{
  const aluno=userById(alunoId)||me();if(!aluno)return;
  const hist=DB.history.filter(h=>h.alunoId===aluno.id);
  const h=histId?hist.find(x=>x.id===histId):hist[hist.length-1];
  if(!h){toast('Conclua um treino primeiro 💪');return}
  formato=formato==='feed'?'feed':'stories';
  const lev=levantamentoTreino(aluno,h);
  const frase=fraseTreino(lev,fraseExtra||0);
  const legenda=legendaInstagram(aluno,lev,frase);
  toast('Gerando a arte do treino…');
  const cv=await desenharArteTreino(aluno,lev,frase,formato,arteEstilo,arteFoto);
  /* miniaturas dos 4 estilos para a grade de seleção */
  const thumbs={};
  for(const [id] of ESTILOS_ARTE){
    const t=id===arteEstilo?cv:await desenharArteTreino(aluno,lev,frase,formato,id,arteFoto);
    const mc=document.createElement('canvas');
    mc.width=216;mc.height=Math.round(216*t.height/t.width);
    mc.getContext('2d').drawImage(t,0,0,mc.width,mc.height);
    thumbs[id]=mc.toDataURL('image/jpeg',.82);
  }
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  const url=URL.createObjectURL(blob);
  const nomeArq='difit-treino-'+formato+'.png';
  const file=new File([blob],nomeArq,{type:'image/png'});
  document.querySelector('.insta-sheet')?.remove();
  const el=document.createElement('div');
  el.className='install-sheet insta-sheet';
  el.innerHTML=`<div class="share-card install-card cartao-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>📸 Postar no Instagram</h3>
    <p class="sub">Escolha o estilo da arte. Depois toque em <b>Compartilhar arte</b>, escolha o Instagram e cole a legenda — 2 toques.</p>
    <img class="cartao-img ${formato==='feed'?'feed':''}" src="${url}" alt="Arte do treino para o Instagram">
    <label class="estilo-label">Seleção de estilo</label>
    <div class="estilo-grid ${formato==='feed'?'feed':''}">
      ${ESTILOS_ARTE.map(([id,nome])=>`<button type="button" class="estilo-opt ${id===arteEstilo?'sel':''}" data-estilo="${id}" aria-pressed="${id===arteEstilo}">
        <img src="${thumbs[id]}" alt="Estilo ${nome}"><span>${nome}</span></button>`).join('')}
    </div>
    <div class="row mt">
      <button class="btn ghost" data-galeria>🖼 Foto da galeria</button>
      <button class="btn ghost" data-camera>📷 Tirar foto agora</button>
    </div>
    ${arteFoto?'<button class="btn ghost mt" data-remover-foto>✕ Remover foto</button>':''}
    <input type="file" accept="image/*" data-input-galeria hidden>
    <input type="file" accept="image/*" capture="environment" data-input-camera hidden>
    <div class="row mt">
      <button class="btn ${formato==='stories'?'lime':'ghost'}" data-formato="stories">📱 Stories</button>
      <button class="btn ${formato==='feed'?'lime':'ghost'}" data-formato="feed">🖼 Feed</button>
      <button class="btn ghost" data-frase>🔄 Outra frase</button>
    </div>
    <label>Legenda pronta</label>
    <textarea class="legenda-box" readonly rows="7">${esc(legenda)}</textarea>
    <button class="btn ghost mt" data-copiar>📋 Copiar legenda</button>
    <button class="btn insta mt" data-share>↗ Compartilhar arte</button>
    <a class="btn ghost mt" href="${url}" download="${nomeArq}">⬇ Baixar imagem</a>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  const refazer=()=>{el.remove();postarInstagram(alunoId,h.id,formato,fraseExtra||0)};
  el.querySelectorAll('[data-estilo]').forEach(b=>b.onclick=()=>{
    if(b.dataset.estilo!==arteEstilo){arteEstilo=b.dataset.estilo;refazer()}});
  const inpGaleria=el.querySelector('[data-input-galeria]');
  const inpCamera=el.querySelector('[data-input-camera]');
  el.querySelector('[data-galeria]').onclick=()=>inpGaleria.click();
  el.querySelector('[data-camera]').onclick=()=>inpCamera.click();
  const aoEscolherFoto=async inp=>{
    if(await carregarFotoArte(inp.files&&inp.files[0]))refazer()};
  inpGaleria.onchange=()=>aoEscolherFoto(inpGaleria);
  inpCamera.onchange=()=>aoEscolherFoto(inpCamera);
  const btnRemover=el.querySelector('[data-remover-foto]');
  if(btnRemover)btnRemover.onclick=()=>{
    arteFoto=null;
    if(arteFotoUrl){URL.revokeObjectURL(arteFotoUrl);arteFotoUrl=null}
    if(arteEstilo==='foto'||arteEstilo==='faixa')arteEstilo='escuro';
    refazer()};
  el.querySelectorAll('[data-formato]').forEach(b=>b.onclick=()=>{
    if(b.dataset.formato!==formato){el.remove();postarInstagram(alunoId,h.id,b.dataset.formato,fraseExtra||0)}});
  el.querySelector('[data-frase]').onclick=()=>{el.remove();
    postarInstagram(alunoId,h.id,formato,(fraseExtra||0)+1)};
  el.querySelector('[data-copiar]').onclick=async()=>{
    const ta=el.querySelector('.legenda-box');
    try{await navigator.clipboard.writeText(legenda);toast('Legenda copiada ✓ Cole no Instagram')}
    catch(e){ta.focus();ta.select();
      try{document.execCommand('copy');toast('Legenda copiada ✓ Cole no Instagram')}
      catch(e2){toast('Selecione o texto e copie 📋')}}};
  el.querySelector('[data-share]').onclick=async()=>{
    try{
      if(navigator.canShare&&navigator.canShare({files:[file]}))
        await navigator.share({files:[file],title:'Meu treino no DiFit',text:legenda});
      else if(navigator.share)await navigator.share({title:'Meu treino no DiFit',text:legenda,url:APP_URL});
      else toast('Use “Baixar imagem” e poste no Instagram 📸');
    }catch(e){if(e&&e.name!=='AbortError')toast('Não consegui compartilhar; baixe a imagem 📸')}
  };
  document.body.appendChild(el);
};
window.convidarAmigo=()=>{
  const u=me();
  const texto=u&&u.role==='personal'
    ?'Treine comigo no DiFit! Eu monto seu treino, você executa e acompanhamos sua evolução. Abra o link, toque em “Quero começar”, preencha a avaliação inicial e eu envio seu acesso:'
    :'Estou treinando com o DiFit e está funcionando! 💪 Personal monta o treino, a gente executa e acompanha a evolução. Abra o link, toque em “Quero começar” e preencha a avaliação inicial:';
  shareLink('Convidar para o DiFit',texto,APP_URL);
};
function celebracaoTreino(alunoId,workoutName,minutes,volume){
  const c=conquistas(alunoId);
  const el=document.createElement('div');
  el.className='install-sheet celebra-sheet';
  el.innerHTML=`<div class="share-card install-card center celebra-card">
    <div class="confetti" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
    <div class="celebra-emoji">🎉</div>
    <h3>Treino concluído!</h3>
    <p class="sub">${esc(workoutName)} · ${minutes} min · volume ${Number(volume).toLocaleString('pt-BR')} kg</p>
    <div class="grid2">
      <div class="stat"><b>🔥 ${c.seq}</b><span>dias de sequência</span></div>
      <div class="stat"><b>${c.semana}/3</b><span>meta da semana</span></div>
    </div>
    ${c.medalhas.length?`<p class="sub mt">${esc(c.medalhas[c.medalhas.length-1])}</p>`:''}
    <button class="btn insta mt" data-insta>📸 Postar no Instagram</button>
    <button class="btn ghost mt" data-cartao>🏆 Compartilhar conquista</button>
    <button class="btn ghost mt" data-ok>Ver meu progresso</button>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('[data-ok]').onclick=()=>el.remove();
  el.querySelector('[data-cartao]').onclick=()=>{el.remove();cartaoConquista(alunoId,'treino')};
  el.querySelector('[data-insta]').onclick=()=>{el.remove();postarInstagram(alunoId)};
  document.body.appendChild(el);
  try{navigator.vibrate&&navigator.vibrate([80,60,160])}catch(e){}
}

/* ---------- Progresso / medidas ---------- */
function chart(points,label){
  if(points.length<2)return '<p class="sub">Registre mais vezes para ver o gráfico.</p>';
  const vals=points.map(p=>p.v),min=Math.min(...vals),max=Math.max(...vals),rg=(max-min)||1;
  const pts=points.map((p,i)=>`${20+i*(300/(points.length-1))},${105-((p.v-min)/rg)*80}`).join(' ');
  return `<svg class="chart" viewBox="0 0 340 130" role="img" aria-label="${label}">
    <polyline points="${pts}" fill="none" stroke="#ff7a00" stroke-width="3.5" stroke-linecap="round"/>
    ${points.map((p,i)=>`<circle cx="${20+i*(300/(points.length-1))}" cy="${105-((p.v-min)/rg)*80}" r="5" fill="#ffb020" stroke="#1a0d00" stroke-width="2"/>`).join('')}
    <text x="20" y="126" font-size="12" fill="#6b7d76">${fmtDate(points[0].d)}</text>
    <text x="270" y="126" font-size="12" fill="#6b7d76">${fmtDate(points[points.length-1].d)}</text></svg>`;
}
function alunoPicker(u){
  if(u.role!=='personal')return '';
  const alunos=myAlunos();
  if(!alunos.some(a=>a.id===selectedAlunoId))selectedAlunoId=alunos[0]?.id||'';
  return `<label>Aluno</label><select onchange="selectedAlunoId=this.value;render()">
    ${alunos.map(a=>`<option value="${a.id}" ${selectedAlunoId===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select>`;
}
function vProgresso(u){
  const alunoId=u.role==='aluno'?u.id:(myAlunos().some(a=>a.id===selectedAlunoId)?selectedAlunoId:(myAlunos()[0]?.id||''));
  const hist=DB.history.filter(h=>h.alunoId===alunoId);
  const meas=DB.measures.filter(m=>m.alunoId===alunoId);
  const lastM=meas[meas.length-1];
  return `${header(u,'Progresso',u.role==='personal'?'Evolução dos seus alunos.':'Sua evolução, treino a treino.')}${alunoPicker(u)}
  <div class="grid2">
    <div class="stat"><b>${hist.length}</b><span>Treinos feitos</span></div>
    <div class="stat"><b>${lastM?lastM.weight+' kg':'—'}</b><span>Peso atual</span></div>
    <div class="stat"><b>🔥 ${conquistas(alunoId).seq}</b><span>Dias de sequência</span></div>
    <div class="stat"><b>${conquistas(alunoId).semana}/3</b><span>Meta da semana</span></div>
  </div>
  ${conquistas(alunoId).medalhas.length?`<div class="card mt"><h3>🏅 Conquistas</h3>
    <div class="medalhas">${conquistas(alunoId).medalhas.map(m=>`<span class="medalha">${esc(m)}</span>`).join('')}</div></div>`:''}
  ${hist.length?`<button class="btn insta mt" onclick="postarInstagram('${alunoId}')">📸 Postar treino no Instagram</button>`:''}
  <button class="btn lime mt" onclick="cartaoConquista('${alunoId}','evolucao')">🏆 Compartilhar conquista</button>
  <button class="btn ghost mt" onclick="convidarAmigo()">👥 Convidar um amigo para treinar</button>
  <div class="card mt"><h3>⚖ Peso</h3>${chart(meas.map(m=>({d:m.date,v:m.weight})),'Gráfico de peso')}</div>
  <div class="card"><h3>🏋 Volume por treino</h3>${chart(hist.map(h=>({d:h.date,v:h.volume})),'Gráfico de volume')}</div>
  <h2>Histórico</h2>
  ${[...hist].reverse().map(h=>`<div class="item"><div class="avatar teal">✓</div>
    <div class="grow"><h3>${esc(h.workoutName)}</h3><small>${fmtDate(h.date)} · ${h.minutes} min · volume ${Number(h.volume).toLocaleString('pt-BR')} kg</small>
    ${h.detalhes&&h.detalhes.length?`<small>${h.detalhes.map(d=>esc(d.name)+' '+(d.doneSets||0)+'/'+d.sets+' séries'+(d.repsDone?' · '+d.repsDone+' reps':'')+(d.load?' · '+d.load+' kg':'')).join('<br>')}</small>`:''}</div>
    <button class="hist-share" onclick="postarInstagram('${alunoId}','${h.id}')" aria-label="Postar este treino no Instagram" title="Postar no Instagram">📸</button></div>`).join('')
    ||'<div class="card empty">Nenhum treino registrado ainda.</div>'}
  <button class="btn ghost" onclick="go('medidas')">＋ Registrar medidas</button>`;
}
function vMedidas(u){
  const alunoId=u.role==='aluno'?u.id:(myAlunos().some(a=>a.id===selectedAlunoId)?selectedAlunoId:(myAlunos()[0]?.id||''));
  const meas=DB.measures.filter(m=>m.alunoId===alunoId);
  return `${header(u,'Avaliação e medidas','Peso, cintura e braço ao longo do tempo.')}${alunoPicker(u)}
  <div class="card"><h3>Nova medida</h3>
    <div class="row"><div><label>Peso (kg)</label><input id="md-weight" type="number" step="0.1" placeholder="86,0"></div>
    <div><label>Cintura (cm)</label><input id="md-waist" type="number" step="0.5" placeholder="99"></div>
    <div><label>Braço (cm)</label><input id="md-arm" type="number" step="0.5" placeholder="36"></div></div>
    <button class="btn lime mt" onclick="saveMeasure('${alunoId}')">Salvar medida</button></div>
  ${[...meas].reverse().map(m=>`<div class="item"><div class="avatar">⚖</div><div class="grow">
    <h3>${m.weight} kg</h3><small>${fmtDate(m.date)} · cintura ${m.waist||'—'} cm · braço ${m.arm||'—'} cm</small></div></div>`).join('')
    ||'<div class="card empty">Sem medidas ainda.</div>'}`;
}
window.saveMeasure=alunoId=>{
  const u=me();
  if(u.role==='aluno')alunoId=u.id;
  else if(!myAlunos().some(a=>a.id===alunoId)){toast('Escolha um aluno seu');return}
  const weight=parseFloat(($('#md-weight').value||'').replace(',','.'));
  if(!weight){toast('Informe o peso');return}
  DB.measures.push({id:uid(),alunoId,date:today(),weight,
    waist:parseFloat($('#md-waist').value)||'',arm:parseFloat($('#md-arm').value)||''});
  save();render();toast('Medida salva ✓');
};

/* ---------- Alunos: gestão exclusiva do personal ---------- */
function alunoStatusTag(a){
  if(a.blocked)return '<span class="tag late">Bloqueado</span>';
  const oc=openCharges(a.id);
  if(oc.some(c=>c.status==='aguardando'))return '<span class="tag wait">Comprovante em análise</span>';
  if(oc.some(c=>c.due<today()))return '<span class="tag late">Mensalidade atrasada</span>';
  return '<span class="tag ok">Ativo</span>';
}
function nextDueDate(dueDay){
  const now=new Date();let y=now.getFullYear(),m=now.getMonth();
  const make=()=>{const last=new Date(y,m+1,0).getDate();
    return new Date(y,m,Math.min(dueDay||10,last)).toISOString().slice(0,10)};
  let d=make();
  if(d<today()){m++;if(m>11){m=0;y++}d=make()}
  return d;
}
function vAlunos(u){
  const alunos=myAlunos();
  return `${header(u,'Meus alunos','Só você cadastra, edita, cobra, bloqueia e exclui alunos.')}
  ${alunos.map(a=>{const h=DB.history.filter(x=>x.alunoId===a.id);
    const oc=openCharges(a.id);
    return `<button class="item" onclick="openAluno('${a.id}')">
    <div class="avatar">${esc(a.name[0])}</div><div class="grow"><h3>${esc(a.name)}</h3>
    <small>${esc(a.goal||'Sem objetivo')} · ${h.length} treinos feitos${oc.length?' · '+money(oc.reduce((sum,c)=>sum+c.value,0))+' em aberto':''}</small>
    ${alunoStatusTag(a)}</div><span>›</span></button>`}).join('')
    ||'<div class="card empty">Nenhum aluno ainda.</div>'}
  ${alunoFormOpen?`<div class="card"><h3>Cadastrar aluno</h3>
    <label>Nome completo</label><input id="na-name" placeholder="Nome do aluno" autocomplete="name">
    <label>E-mail (login do aluno)</label><input id="na-email" type="email" placeholder="aluno@email.com">
    <div class="row"><div><label>WhatsApp</label><input id="na-whats" placeholder="(74) 99999-9999" inputmode="tel"></div>
    <div><label>Senha inicial</label>${passField('na-pass','6+ letras','off')}</div></div>
    <label>Objetivo</label><input id="na-goal" placeholder="Ex.: Hipertrofia">
    <div class="row"><div><label>Mensalidade (R$)</label><input id="na-monthly" type="number" min="0" step="0.01" placeholder="150"></div>
    <div><label>Dia do vencimento</label><input id="na-due" type="number" min="1" max="31" value="10"></div></div>
    <label class="checkline"><input type="checkbox" id="na-charge" checked> Criar a primeira mensalidade</label>
    <button class="btn lime mt" onclick="createAluno()">Cadastrar aluno</button>
    <button class="btn ghost mt" onclick="alunoFormOpen=false;render()">Cancelar</button></div>`
  :`<button class="btn lime" onclick="alunoFormOpen=true;render()">＋ Cadastrar aluno</button>`}
  <button class="btn ghost mt" onclick="invite()">Convidar aluno por link</button>
  <button class="btn ghost mt" onclick="go('solicitacoes')">🌱 Solicitações de avaliação inicial${solicitacoesPendentes().length?' ('+solicitacoesPendentes().length+' pendente'+(solicitacoesPendentes().length>1?'s':'')+')':''}</button>
  ${backendAtivo()?'<div class="demo">✓ <b>Servidor ligado:</b> alunos, treinos e cobranças sincronizam entre os aparelhos.</div>':'<div class="demo">Nesta versão os dados ficam <b>neste aparelho</b>. Para você e os alunos usarem em aparelhos diferentes compartilhando tudo, será preciso ligar um servidor depois.</div>'}`;
}
window.createAluno=()=>{
  const name=$('#na-name').value.trim(),email=$('#na-email').value.trim().toLowerCase(),pass=$('#na-pass').value;
  if(!name||!email.includes('@')||pass.length<6){toast('Preencha nome, e-mail válido e senha com 6+ letras');return}
  if(DB.users.some(x=>x.email===email)){toast('Este e-mail já tem conta');return}
  const monthly=parseFloat($('#na-monthly').value)||0;
  const dueDay=Math.min(31,Math.max(1,parseInt($('#na-due').value)||10));
  const a={id:uid(),name,email,pass,role:'aluno',personalId:session,
    whats:$('#na-whats').value.trim(),goal:$('#na-goal').value.trim(),
    blocked:false,monthlyValue:monthly,dueDay};
  DB.users.push(a);
  if($('#na-charge').checked&&monthly>0){
    const due=nextDueDate(dueDay);
    DB.charges.push({id:uid(),alunoId:a.id,desc:'Mensalidade '+new Date(due+'T12:00:00').toLocaleDateString('pt-BR',{month:'long'}),
      value:monthly,due,paid:false,status:'pendente',createdAt:Date.now()});
  }
  alunoFormOpen=false;save();selectedAlunoId=a.id;view='aluno';render();
  toast('Aluno cadastrado ✓ Passe e-mail e senha inicial para ele.');
};
function vAluno(u){
  const a=myAlunos().find(x=>x.id===selectedAlunoId);
  if(!a)return header(u,'Aluno','')+'<div class="card empty">Aluno não encontrado.</div><button class="btn ghost" onclick="go(\'alunos\')">← Meus alunos</button>';
  const ws=DB.workouts.filter(w=>w.alunoId===a.id);
  const hist=DB.history.filter(h=>h.alunoId===a.id);
  const meas=DB.measures.filter(m=>m.alunoId===a.id);
  const oc=openCharges(a.id);
  return `${header(u,esc(a.name),esc(a.email)+(a.whats?' · '+esc(a.whats):''))}
  <button class="btn ghost mb" onclick="go('alunos')">← Meus alunos</button>
  <div class="card"><div class="row" style="align-items:center"><div>${alunoStatusTag(a)}
    <p class="sub" style="margin:8px 0 0">${esc(a.goal||'Sem objetivo definido')}</p></div>
    <div style="text-align:right"><div class="money">${a.monthlyValue?money(a.monthlyValue)+'/mês':'Sem mensalidade'}</div>
    <small style="color:var(--muted)">vence dia ${a.dueDay||10}</small></div></div></div>
  <div class="grid2">
    <div class="stat"><b>${hist.length}</b><span>Treinos feitos</span></div>
    <div class="stat"><b>${money(oc.reduce((sum,c)=>sum+c.value,0))}</b><span>Em aberto</span></div>
  </div>
  <div class="action-grid mt">
    <button class="btn ghost" onclick="newWorkout('${a.id}')">🏋 Montar treino</button>
    <button class="btn ghost" onclick="chargeAlunoId='${a.id}';go('financeiro')">$ Cobrar</button>
    <button class="btn ghost" onclick="chatWith='${a.id}';go('chat')">💬 Mensagens</button>
    <button class="btn ghost" onclick="selectedAlunoId='${a.id}';go('progresso')">📈 Progresso</button>
    <button class="btn ghost" onclick="selectedAlunoId='${a.id}';go('medidas')">⚖ Avaliações</button>
    <button class="btn ${a.blocked?'lime':'danger'}" onclick="toggleBlockAluno('${a.id}')">${a.blocked?'🔓 Desbloquear':'🔒 Bloquear uso'}</button>
  </div>
  <h2>Treinos do aluno</h2>
  ${ws.map(w=>`<div class="item"><div class="avatar teal">🏋</div>
    <div class="grow"><h3>${esc(w.name)}</h3><small>${w.items.length} exercícios</small></div>
    <div class="actions"><button class="btn small ghost" onclick="editWorkout('${w.id}')">Editar</button>
    <button class="icon-btn" title="Excluir" onclick="delWorkout('${w.id}')">🗑</button></div></div>`).join('')
    ||'<div class="card empty">Nenhuma ficha ainda para este aluno.</div>'}
  <h2>Cobranças</h2>
  ${alunoCharges(a.id).map(c=>chargeCard(c,u)).join('')||'<div class="card empty">Nenhuma cobrança.</div>'}
  ${meas.length?`<h2>Última avaliação</h2><div class="item"><div class="avatar">⚖</div>
    <div class="grow"><h3>${meas[meas.length-1].weight} kg</h3>
    <small>${fmtDate(meas[meas.length-1].date)} · cintura ${meas[meas.length-1].waist||'—'} cm · braço ${meas[meas.length-1].arm||'—'} cm</small></div></div>`:''}
  <div class="card"><h3>Editar dados do aluno</h3>
    <label>Nome</label><input id="ea-name" value="${esc(a.name)}">
    <label>E-mail</label><input id="ea-email" type="email" value="${esc(a.email)}">
    <div class="row"><div><label>WhatsApp</label><input id="ea-whats" value="${esc(a.whats||'')}"></div>
    <div><label>Objetivo</label><input id="ea-goal" value="${esc(a.goal||'')}"></div></div>
    <div class="row"><div><label>Mensalidade (R$)</label><input id="ea-monthly" type="number" min="0" step="0.01" value="${a.monthlyValue||''}"></div>
    <div><label>Dia do vencimento</label><input id="ea-due" type="number" min="1" max="31" value="${a.dueDay||10}"></div></div>
    <button class="btn lime mt" onclick="saveAluno('${a.id}')">Salvar dados</button></div>
  <div class="card"><h3>Senha do aluno</h3>
    ${a.passRequestAt?`<p class="pill">🔑 ${esc(a.name.split(' ')[0])} solicitou nova senha pelo aplicativo</p>`:''}
    <p class="sub">Redefina se o aluno esquecer. Passe a nova senha para ele.</p>
    <label>Nova senha</label>${passField('ea-pass','6+ letras','off')}
    <button class="btn ghost mt" onclick="resetAlunoPass('${a.id}')">Modificar senha do aluno</button></div>
  <button class="btn danger" onclick="deleteAluno('${a.id}')">Excluir aluno</button>`;
}
window.saveAluno=id=>{
  const a=myAlunos().find(x=>x.id===id);if(!a)return;
  const email=$('#ea-email').value.trim().toLowerCase();
  if(!$('#ea-name').value.trim()||!email.includes('@')){toast('Nome e e-mail válido são obrigatórios');return}
  if(DB.users.some(x=>x.id!==id&&x.email===email)){toast('Este e-mail já tem conta');return}
  a.name=$('#ea-name').value.trim();a.email=email;a.whats=$('#ea-whats').value.trim();
  a.goal=$('#ea-goal').value.trim();a.monthlyValue=parseFloat($('#ea-monthly').value)||0;
  a.dueDay=Math.min(31,Math.max(1,parseInt($('#ea-due').value)||10));
  save();render();toast('Dados do aluno salvos ✓');
};
window.resetAlunoPass=id=>{
  const a=myAlunos().find(x=>x.id===id);if(!a)return;
  const pass=$('#ea-pass').value;
  if(pass.length<6){toast('Senha com 6+ letras');return}
  if(!confirm('Modificar a senha de '+a.name+'?'))return;
  a.pass=pass;a.passRequestAt=0;notify(a.id,'Sua senha do DiFit foi redefinida pelo personal.');
  save();render();toast('Senha modificada ✓ Passe a nova senha ao aluno.');
};
window.toggleBlockAluno=id=>{
  const a=myAlunos().find(x=>x.id===id);if(!a)return;
  const msg=a.blocked?'Desbloquear o acesso de '+a.name+'?'
    :'Bloquear o uso de '+a.name+'? Ele só verá o aviso, as cobranças para pagar e as mensagens.';
  if(!confirm(msg))return;
  a.blocked=!a.blocked;
  notify(a.id,a.blocked?'Seu acesso ao DiFit foi bloqueado pelo personal. Regularize o pagamento para voltar a treinar.'
    :'Seu acesso ao DiFit foi desbloqueado. Bons treinos! 💪');
  save();render();toast(a.blocked?'Aluno bloqueado 🔒':'Aluno desbloqueado 🔓');
};
window.deleteAluno=id=>{
  const a=myAlunos().find(x=>x.id===id);if(!a)return;
  if(!confirm('Excluir '+a.name+' e todos os treinos, cobranças, medidas e mensagens dele? Não tem volta.'))return;
  DB.charges.filter(c=>c.alunoId===id&&c.receipt).forEach(c=>receiptDelete(c.receipt.id));
  DB.users=DB.users.filter(x=>x.id!==id);
  DB.workouts=DB.workouts.filter(w=>w.alunoId!==id);
  DB.history=DB.history.filter(h=>h.alunoId!==id);
  DB.measures=DB.measures.filter(m=>m.alunoId!==id);
  DB.charges=DB.charges.filter(c=>c.alunoId!==id);
  DB.messages=DB.messages.filter(m=>m.from!==id&&m.to!==id);
  save();view='alunos';render();toast('Aluno excluído');
};

/* ---------- Mensagens ---------- */
function vChat(u){
  if(u.role==='personal'){
    const alunos=myAlunos();
    if(!alunos.length)return header(u,'Mensagens','')+'<div class="card empty">Cadastre um aluno primeiro.</div>';
    if(!alunos.some(a=>a.id===chatWith)){
      return `${header(u,'Mensagens','Escolha o aluno para conversar.')}
      ${alunos.map(a=>{const msgs=DB.messages.filter(m=>(m.from===u.id&&m.to===a.id)||(m.from===a.id&&m.to===u.id));
        const last=msgs[msgs.length-1];
        return `<button class="item" onclick="chatWith='${a.id}';render()"><div class="avatar">${esc(a.name[0])}</div>
        <div class="grow"><h3>${esc(a.name)}</h3><small>${last?esc(last.text):'Sem mensagens ainda'}</small></div><span>›</span></button>`}).join('')}`;
    }
  }
  const other=u.role==='personal'?myAlunos().find(a=>a.id===chatWith):DB.users.find(x=>x.id===u.personalId);
  if(!other)return header(u,'Mensagens','')+'<div class="card empty">Nenhum contato ainda.</div>';
  const msgs=DB.messages.filter(m=>(m.from===u.id&&m.to===other.id)||(m.from===other.id&&m.to===u.id));
  return `${header(u,'💬 '+esc(other.name),'Avisos e conversa rápida.')}
  ${u.role==='personal'?`<button class="btn ghost mb" onclick="chatWith='';render()">← Todos os alunos</button>`:''}
  ${msgs.map(m=>`<div class="msg ${m.from===u.id?'me':''}">${esc(m.text)}
    <small>${new Date(m.at).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small></div>`).join('')
    ||'<div class="card empty">Nenhuma mensagem ainda.</div>'}
  <div class="chatbox"><input id="chat-in" placeholder="Escrever mensagem…" onkeydown="if(event.key==='Enter')sendMsg('${other.id}')">
  <button onclick="sendMsg('${other.id}')" aria-label="Enviar">➤</button></div>`;
}
window.sendMsg=to=>{
  const u=me(),t=$('#chat-in').value.trim();if(!t||!u)return;
  const ok=u.role==='personal'?myAlunos().some(a=>a.id===to):to===u.personalId;
  if(!ok)return;
  DB.messages.push({id:uid(),from:session,to,text:t,at:Date.now()});save();render();
};

/* ---------- Financeiro, Pix e comprovantes ---------- */
function chargeCard(c,u){
  const a=userById(c.alunoId);
  const info=chargeInfo(c);
  const personal=u.role==='personal';
  return `<div class="item charge"><div class="avatar teal">$</div>
    <div class="grow"><h3>${esc(c.desc)}</h3>
    <small>${personal?esc(a?.name||'')+' · ':''}vence ${fmtDate(c.due)}${c.status==='pago'&&c.paidAt?' · pago em '+fmtDT(c.paidAt):''}</small>
    ${c.status==='aguardando'&&c.receipt?`<small>🧾 Comprovante enviado em ${fmtDT(c.receipt.at)} (${esc(c.receipt.name)})</small>`:''}
    ${receiptCheckHTML(c)}
    ${c.status==='pago'&&c.validUntil&&c.paidVia!=='automatico'?`<small>Acesso liberado até ${fmtDate(c.validUntil)}</small>`:''}
    ${c.status==='recusado'?`<small>Motivo: ${esc(c.rejectReason||'não informado')}</small>`:''}
    <div class="charge-actions">
    ${!personal&&c.status!=='pago'?`<button class="btn small lime" onclick="payChargeId='${c.id}';render()">${c.status==='aguardando'?'Ver Pix / trocar comprovante':'Pagar com Pix'}</button>`:''}
    ${c.receipt?`<button class="btn small ghost" onclick="viewReceipt('${c.id}')">Ver comprovante</button>`:''}
    ${personal&&c.status==='aguardando'?`<button class="btn small lime" onclick="approveCharge('${c.id}')">✓ Aprovar pagamento</button>
      <button class="btn small ghost" onclick="rejectCharge('${c.id}')">Recusar</button>`:''}
    ${personal&&c.status!=='pago'&&c.status!=='aguardando'?`<button class="btn small ghost" onclick="markPaid('${c.id}')">Marcar pago</button>
      <button class="btn small ghost" onclick="remindCharge('${c.id}')">Cobrar aluno</button>`:''}
    ${personal?`<button class="btn small ghost" onclick="editCharge('${c.id}')">Editar</button>
      <button class="icon-btn" title="Excluir cobrança" onclick="deleteCharge('${c.id}')">🗑</button>`:''}
    </div></div>
    <div style="text-align:right;flex:0"><div class="money">${money(c.value)}</div>${chargeTag(c)}</div></div>`;
}
function vFinanceiro(u){
  if(u.role==='personal'){
    const alunos=myAlunos();
    const all=DB.charges.filter(c=>alunos.some(a=>a.id===c.alunoId));
    const open=all.filter(c=>c.status!=='pago');
    const waiting=all.filter(c=>c.status==='aguardando');
    const filters=[['todas','Todas'],['pendentes','Pendentes'],['aguardando','Comprovantes'],
      ['atrasadas','Atrasadas'],['pagas','Pagas']];
    const list=all.filter(c=>{
      if(finFilter==='pendentes')return ['pendente','recusado'].includes(c.status);
      if(finFilter==='aguardando')return c.status==='aguardando';
      if(finFilter==='atrasadas')return c.status!=='pago'&&c.status!=='aguardando'&&c.due<today();
      if(finFilter==='pagas')return c.status==='pago';
      return true;
    }).sort((a,b)=>a.due<b.due?-1:1);
    const editing=DB.charges.find(c=>c.id===editingChargeId);
    return `${header(u,'Financeiro','Você cobra, o aluno paga no Pix e envia o comprovante, você aprova.')}
    <div class="hero"><span class="pill">Em aberto</span>
      <h1 class="mt">${money(open.reduce((sum,c)=>sum+c.value,0))}</h1>
      <p class="sub">${waiting.length} comprovante${waiting.length===1?'':'s'} aguardando aprovação</p></div>
    <div class="card"><h3>◆ Minha chave Pix</h3>
      <label>Chave Pix (CPF, CNPJ, e-mail, celular ou aleatória)</label>
      <input id="pix-key" value="${esc(u.pixKey||'')}" placeholder="Sua chave Pix">
      <div class="row"><div><label>Nome do recebedor</label><input id="pix-name" value="${esc(u.pixName||u.name)}"></div>
      <div><label>Cidade</label><input id="pix-city" value="${esc(u.pixCity||'')}" placeholder="Sua cidade"></div></div>
      <button class="btn lime mt" onclick="savePix()">Salvar chave Pix</button>
      <label class="checkline" style="margin-top:14px"><input type="checkbox" id="auto-approve" ${u.autoApprove!==false?'checked':''} onchange="toggleAutoApprove(this.checked)">
      Liberação automática pelo comprovante</label>
      <p class="sub" style="margin:8px 0 0">Ligado: ao enviar o comprovante, o app lê <b>valor, destinatário e data</b> e, se conferir com a cobrança (e o comprovante não tiver sido usado antes), baixa e libera o aluno na hora pelo período correspondente. Se algo divergir, cai para sua aprovação manual, mostrando o que foi lido. Desligado: você aprova todos manualmente.</p>
      <p class="sub" style="margin:8px 0 0">⚠ É <b>leitura do comprovante</b>, sem consulta ao banco — não é confirmação bancária. Confira de vez em quando no seu banco e desligue se preferir aprovar tudo você mesmo.</p></div>
    <div class="chips">${filters.map(([k,l])=>`<button class="chip ${finFilter===k?'on':''}" onclick="finFilter='${k}';render()">${l}</button>`).join('')}</div>
    ${list.map(c=>chargeCard(c,u)).join('')||'<div class="card empty">Nenhuma cobrança aqui.</div>'}
    <h2>🗂 Comprovantes por aluno / período / data</h2>
    <div class="card"><h3>Pasta do Drive: ${DRIVE_PASTA}</h3>
      <p class="sub" style="margin:8px 0 0">Cada comprovante fica organizado em <b>aluno → período (ano-mês) → arquivo com a data</b>, pronto para a pasta do Google Drive.</p>
      ${backendAtivo()?'<p class="sub" style="margin:8px 0 0">✓ <b>Servidor ligado:</b> cada comprovante enviado pelo aluno é arquivado direto no seu Google Drive, nessa estrutura. O zip abaixo continua como cópia de segurança.</p>':'<p class="sub" style="margin:8px 0 0">⚠ Sem servidor, o DiFit <b>não grava sozinho no seu Drive</b>: baixe o zip já organizado em pastas e guarde no Drive, ou compartilhe direto para o aplicativo do Drive. Quando houver login Google/backend, o envio será direto para essa mesma estrutura.</p>'}
      <button class="btn lime mt" onclick="exportReceipts(false)">⬇ Baixar comprovantes organizados (.zip)</button>
      <button class="btn ghost mt" onclick="exportReceipts(true)">Compartilhar para o Drive</button></div>
    ${receiptsTreeHTML()}
    <div class="card"><h3>${editing?'Editar cobrança':'Nova cobrança'}</h3>
      <label>Aluno</label><select id="fc-aluno">${alunos.map(a=>`<option value="${a.id}" ${(editing?editing.alunoId:chargeAlunoId)===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
      <label>Descrição</label><input id="fc-desc" placeholder="Ex.: Mensalidade fevereiro" value="${esc(editing?.desc||'')}">
      <div class="row"><div><label>Valor (R$)</label><input id="fc-value" type="number" min="0" step="0.01" placeholder="150" value="${editing?.value||''}"></div>
      <div><label>Vencimento</label><input id="fc-due" type="date" value="${editing?.due||''}"></div></div>
      <button class="btn lime mt" onclick="saveCharge()">${editing?'Salvar cobrança':'Criar cobrança'}</button>
      ${editing?`<button class="btn ghost mt" onclick="editingChargeId='';render()">Cancelar edição</button>`:''}
      <button class="btn ghost mt" onclick="generateMonthly()">Gerar mensalidades do mês de todos</button></div>`;
  }
  const list=alunoCharges(u.id);
  const open=list.filter(c=>c.status!=='pago');
  const personal=userById(u.personalId);
  return `${header(u,'Financeiro','Pague no Pix e envie o comprovante para o personal aprovar.')}
  <div class="hero"><span class="pill">Em aberto</span>
    <h1 class="mt">${money(open.reduce((sum,c)=>sum+c.value,0))}</h1>
    <p class="sub">${personal&&personal.pixKey?'Chave Pix do personal cadastrada ✓':'O personal ainda não cadastrou a chave Pix.'}${u.accessUntil&&u.accessUntil>=today()?' · Acesso liberado até '+fmtDate(u.accessUntil):''}</p></div>
  <h2>Minhas cobranças</h2>
  ${list.map(c=>chargeCard(c,u)).join('')||'<div class="card empty">Nenhuma cobrança.</div>'}
  <h2>Histórico de pagamentos</h2>
  ${list.filter(c=>c.status==='pago').map(c=>chargeCard(c,u)).join('')||'<div class="card empty">Nenhum pagamento aprovado ainda.</div>'}
  ${backendAtivo()?'<div class="demo">✓ O comprovante enviado chega ao personal e fica arquivado no Drive dele, por aluno, período e data.</div>':'<div class="demo">O comprovante fica guardado <b>neste aparelho</b> nesta versão, organizado por aluno, período e data para o personal exportar para a pasta do Drive. Para ele ver no aparelho dele, será preciso o servidor depois.</div>'}`;
}
window.savePix=()=>{
  const u=me();if(!u||u.role!=='personal')return;
  u.pixKey=$('#pix-key').value.trim();u.pixName=$('#pix-name').value.trim()||u.name;
  u.pixCity=$('#pix-city').value.trim();
  const auto=$('#auto-approve');if(auto)u.autoApprove=auto.checked;
  save();render();
  toast(u.pixKey?'Chave Pix salva ✓':'Chave Pix apagada');
};
window.toggleAutoApprove=on=>{
  const u=me();if(!u||u.role!=='personal')return;
  u.autoApprove=!!on;save();
  toast(on?'Liberação automática ligada 🤖':'Liberação automática desligada: você aprova tudo');
};
window.saveCharge=()=>{
  const alunoId=$('#fc-aluno').value,value=parseFloat($('#fc-value').value),due=$('#fc-due').value;
  const desc=$('#fc-desc').value.trim()||'Mensalidade';
  if(!myAlunos().some(a=>a.id===alunoId)){toast('Cadastre um aluno primeiro');return}
  if(!value||value<=0||!due){toast('Informe valor e vencimento');return}
  if(editingChargeId){
    const c=DB.charges.find(x=>x.id===editingChargeId);
    if(c){c.alunoId=alunoId;c.desc=desc;c.value=value;c.due=due}
    editingChargeId='';save();render();toast('Cobrança atualizada ✓');return;
  }
  DB.charges.push({id:uid(),alunoId,desc,value,due,paid:false,status:'pendente',createdAt:Date.now()});
  notify(alunoId,'Nova cobrança no DiFit: '+desc+' de '+money(value)+', vence '+fmtDate(due)+'. Pague no Pix pelo Financeiro e envie o comprovante.');
  chargeAlunoId='';save();render();toast('Cobrança criada e aluno avisado ✓');
};
window.editCharge=id=>{editingChargeId=id;view='financeiro';render();window.scrollTo(0,document.body.scrollHeight)};
window.deleteCharge=id=>{
  const c=DB.charges.find(x=>x.id===id);if(!c)return;
  if(!confirm('Excluir a cobrança "'+c.desc+'" de '+money(c.value)+'?'))return;
  if(c.receipt)receiptDelete(c.receipt.id);
  DB.charges=DB.charges.filter(x=>x.id!==id);save();render();toast('Cobrança excluída');
};
window.generateMonthly=()=>{
  const now=new Date();
  const monthName=now.toLocaleDateString('pt-BR',{month:'long'});
  let made=0;
  myAlunos().forEach(a=>{
    if(!a.monthlyValue)return;
    const due=nextDueDate(a.dueDay||10);
    const desc='Mensalidade '+monthName;
    if(DB.charges.some(c=>c.alunoId===a.id&&c.desc.toLowerCase()===desc.toLowerCase()))return;
    DB.charges.push({id:uid(),alunoId:a.id,desc,value:a.monthlyValue,due,paid:false,status:'pendente',createdAt:Date.now()});
    notify(a.id,'Mensalidade de '+monthName+': '+money(a.monthlyValue)+', vence '+fmtDate(due)+'.');
    made++;
  });
  save();render();toast(made?made+' mensalidade(s) gerada(s) ✓':'Nada novo: mensalidades já geradas ou sem valor definido');
};
window.remindCharge=id=>{
  const c=DB.charges.find(x=>x.id===id);if(!c)return;
  const a=userById(c.alunoId);
  const text='Olá, '+a.name.split(' ')[0]+'! Passando para lembrar: '+c.desc+' de '+money(c.value)+
    ' vence '+fmtDate(c.due)+'. Você pode pagar no Pix pelo DiFit (Financeiro) e enviar o comprovante por lá. Obrigado!';
  notify(a.id,text);save();render();toast('Cobrança enviada nas mensagens ✓');
  const digits=(a.whats||'').replace(/\D/g,'');
  if(digits&&confirm('Também abrir o WhatsApp do aluno com a cobrança pronta?')){
    window.open('https://wa.me/'+(digits.startsWith('55')?digits:'55'+digits)+'?text='+encodeURIComponent(text),'_blank');
  }
};
window.markPaid=id=>{
  const c=DB.charges.find(x=>x.id===id);if(!c)return;
  if(!confirm('Marcar "'+c.desc+'" como paga (recebido fora do app)?'))return;
  applyPayment(c,'manual');
  notify(c.alunoId,'Pagamento confirmado: '+c.desc+' de '+money(c.value)+'. Obrigado! 💪');
  maybeUnblock(c.alunoId);save();render();toast('Pagamento baixado ✓');
};
function maybeUnblock(alunoId){
  const a=userById(alunoId);
  if(a&&a.blocked&&!openCharges(alunoId).some(c=>c.due<today()&&c.status!=='aguardando')){
    a.blocked=false;
    notify(alunoId,'Pagamento aprovado e acesso desbloqueado. Bons treinos! 💪');
    return true;
  }
  return false;
}
window.approveCharge=id=>{
  const c=DB.charges.find(x=>x.id===id);if(!c)return;
  applyPayment(c,'manual');
  notify(c.alunoId,'Comprovante aprovado: '+c.desc+' de '+money(c.value)+' paga. Obrigado! 💪');
  const unblocked=maybeUnblock(c.alunoId);
  save();render();toast(unblocked?'Pagamento aprovado e aluno desbloqueado 🔓':'Pagamento aprovado ✓');
};
window.rejectCharge=id=>{
  const c=DB.charges.find(x=>x.id===id);if(!c)return;
  const reason=prompt('Por que o comprovante foi recusado? O aluno verá este motivo.','Valor ou comprovante não confere');
  if(reason===null)return;
  c.status='recusado';c.paid=false;c.rejectReason=reason.trim()||'Não informado';
  notify(c.alunoId,'Seu comprovante de '+c.desc+' foi recusado: '+c.rejectReason+'. Envie um novo comprovante pelo Financeiro.');
  save();render();toast('Comprovante recusado; aluno avisado');
};
window.viewReceipt=async id=>{
  const c=DB.charges.find(x=>x.id===id);
  if(!c||!c.receipt){toast('Sem comprovante nesta cobrança');return}
  const blob=await receiptGet(c.receipt.id)||await baixarComprovanteServidor(c);
  if(!blob){toast(backendAtivo()?'Não consegui baixar o comprovante do servidor':'Comprovante não está neste aparelho (versão local)');return}
  const url=URL.createObjectURL(blob);
  let m=document.querySelector('#receipt-modal');if(m)m.remove();
  m=document.createElement('div');m.id='receipt-modal';m.className='gif-modal';
  const isImg=(c.receipt.type||'').startsWith('image/');
  m.innerHTML=`<div class="gif-card receipt-card">
    <button class="gif-close" onclick="document.querySelector('#receipt-modal').remove()" aria-label="Fechar">×</button>
    <h3>Comprovante</h3><small>${esc(c.desc)} · ${money(c.value)} · enviado ${fmtDT(c.receipt.at)}</small>
    <small style="display:block;margin-top:4px">🗂 ${esc(driveReceiptPath(c))}</small>
    ${isImg?`<img class="receipt-img" src="${url}" alt="Comprovante de pagamento">`
      :`<iframe class="receipt-pdf" src="${url}" title="Comprovante em PDF"></iframe>`}
    <a class="btn ghost mt" href="${url}" download="${esc(receiptFileName(c))}">Baixar comprovante</a></div>`;
  m.addEventListener('click',ev=>{if(ev.target===m)m.remove()});
  document.body.appendChild(m);
};
function payModal(u){
  if(!payChargeId||u.role!=='aluno')return '';
  const c=DB.charges.find(x=>x.id===payChargeId&&x.alunoId===u.id);
  if(!c)return '';
  const personal=userById(u.personalId);
  const payload=personal&&personal.pixKey?pixPayload(personal,c):'';
  return `<div class="gif-modal" onclick="if(event.target===this){payChargeId='';render()}">
  <div class="gif-card receipt-card pay-card">
    <button class="gif-close" onclick="payChargeId='';render()" aria-label="Fechar">×</button>
    <span class="pill">◆ Pix</span>
    <h3>${esc(c.desc)}</h3>
    <div class="pay-value">${money(c.value)}</div>
    <small>Vence ${fmtDate(c.due)} · ${chargeInfo(c).label}</small>
    ${personal&&personal.pixKey?`
    <label>Chave Pix do personal (${esc(personal.pixName||personal.name)})</label>
    <div class="copyrow"><input readonly value="${esc(personal.pixKey)}">
      <button class="btn small lime" onclick="copyText('${esc(personal.pixKey).replace(/'/g,"\\'")}','Chave Pix copiada ✓')">Copiar</button></div>
    <label>Pix copia-e-cola (já com o valor)</label>
    <textarea readonly rows="3" id="pix-payload">${esc(payload)}</textarea>
    <button class="btn ghost mt" onclick="copyText(document.querySelector('#pix-payload').value,'Pix copia-e-cola copiado ✓')">Copiar Pix copia-e-cola</button>
    <p class="sub" style="margin:12px 0 0">1. Pague no aplicativo do seu banco.<br>2. Volte aqui e envie o comprovante.<br>3. O app lê <b>valor, destinatário e data</b> do comprovante e, se conferir, libera seu acesso na hora pelo período correspondente. Se algo não conferir, o personal confere e aprova.</p>
    ${receiptCheckHTML(c)}
    <label>Comprovante (imagem ou PDF)</label>
    <input type="file" accept="image/*,application/pdf" onchange="sendReceipt(this,'${c.id}')">
    ${c.receipt?`<button class="btn ghost mt" onclick="viewReceipt('${c.id}')">Ver comprovante já enviado</button>`:''}
    ${backendAtivo()?'<div class="demo">✓ Ao enviar, o comprovante chega ao personal e é arquivado no Drive dele, por aluno, período e data.</div>':'<div class="demo">O comprovante fica guardado <b>neste aparelho</b> nesta versão, organizado por aluno, período e data para a pasta do Drive do personal, até o servidor ligar personal e alunos.</div>'}`
    :`<div class="demo">O personal ainda não cadastrou a chave Pix. Fale com ele nas mensagens.</div>
      <button class="btn ghost mt" onclick="payChargeId='';go('chat')">💬 Falar com o personal</button>`}
  </div></div>`;
}
window.sendReceipt=async(input,chargeId)=>{
  const file=input.files&&input.files[0];if(!file)return;
  const u=me(),c=DB.charges.find(x=>x.id===chargeId&&x.alunoId===u.id);
  if(!c)return;
  if(!/^(image\/|application\/pdf)/.test(file.type)){toast('Envie uma imagem ou PDF do comprovante');return}
  if(file.size>8*1024*1024){toast('Arquivo muito grande (máximo 8 MB)');return}
  const receiptId='rc-'+uid();
  const ok=await receiptPut(receiptId,file);
  if(!ok){toast('Não consegui guardar o comprovante neste aparelho');return}
  if(c.receipt)receiptDelete(c.receipt.id);
  const hash=await fileHash(file);
  c.receipt={id:receiptId,name:file.name,type:file.type,size:file.size,at:Date.now(),hash};
  c.status='aguardando';c.paid=false;c.rejectReason='';
  save();
  /* Leitura automática: valor, destinatário, data e ID da transação. */
  receiptReading=true;render();
  const personal=userById(u.personalId);
  let parsed=null,source='',readError='';
  try{
    const r=await extractReceiptText(file);
    source=r.source;parsed=parseReceiptText(r.text);
    if(!parsed.text.trim())throw new Error('texto vazio');
  }catch(e){readError=(e&&e.message)||'erro de leitura'}
  receiptReading=false;
  if(parsed&&personal){
    const result=checkReceipt(c,personal,parsed,hash);
    c.receiptCheck={at:Date.now(),source,value:parsed.value,values:parsed.values,
      recipient:parsed.recipient,keys:parsed.keys,date:parsed.date,time:parsed.time,
      e2e:parsed.e2e,checks:result.checks,divergences:result.divergences,
      text:parsed.text,autoApproved:false};
    if(result.ok&&personal.autoApprove!==false){
      c.receiptCheck.autoApproved=true;
      const validUntil=applyPayment(c,'automatico');
      const wasBlocked=u.blocked;
      maybeUnblock(c.alunoId);
      notify(u.personalId,'🤖 Comprovante de '+u.name+' reconhecido automaticamente: '+money(parsed.value)+
        ' para '+(parsed.recipient||personal.pixName||personal.name)+' em '+fmtDate(parsed.date)+
        (parsed.time?' às '+parsed.time:'')+'. '+c.desc+' baixada e acesso liberado até '+fmtDate(validUntil)+
        '. É leitura do comprovante, sem consulta ao banco — confira no seu banco quando puder.');
      await enviarComprovanteServidor(c,file);
      payChargeId='';save();view=u.blocked?'bloqueado':'financeiro';render();
      toast(u.blocked?'Pagamento reconhecido ✓ Ainda há cobrança vencida em aberto'
        :'Pagamento reconhecido ✓ Acesso liberado até '+fmtDate(validUntil));
      return;
    }
    if(result.ok)c.receiptCheck.divergences=['Liberação automática desligada pelo personal: aguardando aprovação manual'];
    notify(u.personalId,'Enviei o comprovante de '+c.desc+' ('+money(c.value)+'). Leitura automática: valor '+
      (parsed.value!==null?money(parsed.value):'não reconhecido')+', destino '+(parsed.recipient||'não reconhecido')+
      ', data '+(parsed.date?fmtDate(parsed.date):'não reconhecida')+'. '+
      (c.receiptCheck.divergences.length?'Divergências: '+c.receiptCheck.divergences.join('; ')+'. Pode conferir no Financeiro?':'Aguardando sua aprovação.'));
    await enviarComprovanteServidor(c,file);
    payChargeId='';save();view='financeiro';render();
    toast('Comprovante enviado ✓ Aguardando aprovação do personal');
    return;
  }
  c.receiptCheck={at:Date.now(),source:'falha',value:null,values:[],recipient:'',keys:[],
    date:'',time:'',e2e:'',checks:{valor:null,destino:null,data:null,reuso:null},
    divergences:['Não foi possível ler o comprovante automaticamente ('+readError+'). Aprovação manual necessária.'],
    text:'',autoApproved:false};
  notify(u.personalId,'Enviei o comprovante de '+c.desc+' ('+money(c.value)+'). A leitura automática não conseguiu ler; pode aprovar no Financeiro?');
  await enviarComprovanteServidor(c,file);
    payChargeId='';save();view='financeiro';render();
  toast('Comprovante enviado ✓ Leitura automática não conseguiu; o personal vai conferir');
};

/* ---------- Aluno bloqueado ---------- */
function vBloqueado(u){
  const open=openCharges(u.id);
  return `${header(u,'🔒 Acesso bloqueado','Seu personal bloqueou o uso do DiFit. Regularize abaixo para voltar a treinar.')}
  <div class="hero blocked-hero"><span class="pill">Bloqueado pelo personal</span>
    <h1 class="mt">Treinos pausados</h1>
    <p class="sub">Você ainda pode ver suas cobranças, pagar no Pix, enviar o comprovante e falar com o personal.</p></div>
  <h2>Cobranças em aberto</h2>
  ${open.map(c=>chargeCard(c,u)).join('')||'<div class="card empty">Nenhuma cobrança em aberto. Fale com o personal para desbloquear.</div>'}
  <button class="btn ghost mt" onclick="go('chat')">💬 Falar com o personal</button>
  <button class="btn ghost mt" onclick="go('financeiro')">Ver financeiro completo</button>
  <button class="btn danger mt" onclick="logout()">Sair da conta</button>`;
}

function vMais(u){
  return `${header(u,esc(u.name),esc(u.email))}
  ${u.role==='personal'?`<button class="item" onclick="go('solicitacoes')"><div class="avatar">🌱</div><div class="grow"><h3>Solicitações de avaliação</h3><small>${solicitacoesPendentes().length?solicitacoesPendentes().length+' aguardando aprovação':'Quem quer começar aparece aqui'}</small></div><span>›</span></button>
  <button class="item" onclick="go('alunos')"><div class="avatar">👥</div><div class="grow"><h3>Meus alunos</h3><small>Cadastrar, editar, bloquear e excluir</small></div><span>›</span></button>
  <button class="item" onclick="go('financeiro')"><div class="avatar">◆</div><div class="grow"><h3>Minha chave Pix</h3><small>${u.pixKey?esc(u.pixKey):'Ainda não cadastrada'}</small></div><span>›</span></button>`:''}
  <button class="item" onclick="go('medidas')"><div class="avatar">⚖</div><div class="grow"><h3>Avaliação e medidas</h3><small>Peso, cintura e braço</small></div><span>›</span></button>
  <button class="item" onclick="go('chat')"><div class="avatar teal">💬</div><div class="grow"><h3>Mensagens</h3><small>${u.role==='personal'?'Falar com aluno':'Falar com seu personal'}</small></div><span>›</span></button>
  <button class="item" onclick="go('financeiro')"><div class="avatar teal">$</div><div class="grow"><h3>Financeiro</h3><small>Mensalidades e Pix</small></div><span>›</span></button>
  <button class="item" onclick="go('musica')"><div class="avatar teal">🎧</div><div class="grow"><h3>Música para treino</h3><small>Academia e evangélicas, escolha o estilo</small></div><span>›</span></button>
  <button class="item" onclick="convidarAmigo()"><div class="avatar">👥</div><div class="grow"><h3>Convidar um amigo</h3><small>Treinar acompanhado motiva mais</small></div><span>›</span></button>
  <button class="item" onclick="shareApp()"><div class="avatar">↗</div><div class="grow"><h3>Compartilhar o DiFit</h3><small>Enviar o link do aplicativo</small></div><span>›</span></button>
  ${u.role==='personal'?`<button class="item" onclick="invite()"><div class="avatar">✉</div><div class="grow"><h3>Convidar aluno por link</h3><small>O aluno entra ligado a você</small></div><span>›</span></button>`:''}
  ${installBtnHTML()}
  <h2>Suporte</h2>
  ${contatoBtns()}
  <button class="item" onclick="showNovidades()"><div class="avatar">✨</div><div class="grow"><h3>Novidades desta versão</h3><small>O que atualizou no DiFit</small></div><span>›</span></button>
  <div class="card"><h3>Minha senha</h3>
    <label>Senha atual</label>${passField('my-pass-now','Sua senha atual','current-password')}
    <label>Nova senha</label>${passField('my-pass-new','6+ letras','new-password')}
    <button class="btn ghost mt" onclick="changeMyPass()">Trocar minha senha</button></div>
  ${syncCardHTML(u)}
  <button class="item" onclick="toggleTheme()"><div class="avatar">${theme==='dark'?'☀':'☾'}</div><div class="grow"><h3>Tema ${theme==='dark'?'claro':'escuro'}</h3><small>Liquid glass nos dois</small></div><span>›</span></button>
  <div class="demo">Animações dos exercícios: Exercise data by <a href="https://repdb.co" rel="nofollow" target="_blank" style="color:var(--accent);font-weight:600">RepDB (repdb.co)</a></div>
  <button class="btn danger mt" onclick="logout()">Sair da conta</button>`;
}
window.changeMyPass=async()=>{
  const u=me();
  const atual=$('#my-pass-now').value, pass=$('#my-pass-new').value;
  if(pass.length<6){toast('Nova senha com 6+ letras');return}
  if(backendAtivo()&&backendToken){
    try{
      const resp=await apiBackend('trocarSenha',{atual,nova:pass});
      if(!resp.ok){toast(resp.erro||'Não consegui trocar a senha');return}
      u.pass=SYNC.MARCA_SENHA;u.passRequestAt=0;
      localStorage.setItem('difit-db',JSON.stringify(DB));
      render();toast('Senha trocada ✓');return;
    }catch(e){toast('Sem conexão: a senha não foi trocada. Tente com internet.');return}
  }
  if(atual!==u.pass){toast('Senha atual incorreta');return}
  u.pass=pass;u.passRequestAt=0;save();render();toast('Senha trocada ✓');
};
/* ---------- Instalar aplicativo em 2 cliques ----------
   Android/Chrome: prompt nativo (beforeinstallprompt), 1-2 toques.
   iPhone/Safari: a Apple não permite instalar por botão, então abre
   uma folha curta e visual com os 2 passos. Já instalado
   (standalone): o botão vira “Aplicativo instalado”. */
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null;toast('DiFit instalado ✓');render()});
const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installBtnHTML(){
  if(isStandalone())
    return `<button class="btn ghost install-btn" disabled>✓ Aplicativo instalado</button>`;
  return `<button class="btn lime install-btn" onclick="installApp()">⬇ Instalar aplicativo</button>
  <p class="center install-hint">2 cliques e o DiFit fica na sua tela inicial</p>`;
}
const SAFARI_SHARE_ICON='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 12H4a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1"/></svg>';
const PLUS_SQUARE_ICON='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/></svg>';
const MENU_ICON='<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>';
function installSheet(){
  document.querySelector('.install-sheet')?.remove();
  const ios=isIOS();
  const passos=ios?`
    <div class="install-step"><span class="install-num">1</span>
      <span class="install-ico">${SAFARI_SHARE_ICON}</span>
      <div><h3>Toque em Compartilhar</h3><small>É o botão com a setinha para cima, embaixo no Safari.</small></div></div>
    <div class="install-step"><span class="install-num">2</span>
      <span class="install-ico">${PLUS_SQUARE_ICON}</span>
      <div><h3>“Adicionar à Tela de Início”</h3><small>Depois toque em <b>Adicionar</b> e pronto: o DiFit vira aplicativo.</small></div></div>`
  :`
    <div class="install-step"><span class="install-num">1</span>
      <span class="install-ico">${MENU_ICON}</span>
      <div><h3>Abra o menu do navegador</h3><small>Os três pontinhos, no canto da tela.</small></div></div>
    <div class="install-step"><span class="install-num">2</span>
      <span class="install-ico">${PLUS_SQUARE_ICON}</span>
      <div><h3>“Instalar aplicativo”</h3><small>Ou “Adicionar à tela inicial”. Confirme e pronto.</small></div></div>`;
  const el=document.createElement('div');
  el.className='install-sheet';
  el.innerHTML=`<div class="share-card install-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>⬇ Instalar o DiFit</h3>
    <p class="sub">${ios?'No iPhone são só 2 passos:':'São só 2 passos:'}</p>
    ${passos}
    <button class="btn lime mt" data-ok>Entendi</button>
  </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove()});
  el.querySelector('.gif-close').onclick=()=>el.remove();
  el.querySelector('[data-ok]').onclick=()=>el.remove();
  document.body.appendChild(el);
}
window.installApp=async()=>{
  if(isStandalone()){toast('O DiFit já está instalado ✓');return}
  if(installPrompt){
    installPrompt.prompt();
    const escolha=await installPrompt.userChoice;
    installPrompt=null;
    if(escolha&&escolha.outcome==='accepted')toast('Instalando o DiFit ✓');
    render();return;
  }
  installSheet();
};

/* ---------- Novidades da versão (uma vez por versão) ---------- */
window.showNovidades=()=>{
  document.querySelector('.novidades-sheet')?.remove();
  const el=document.createElement('div');
  el.className='novidades-sheet';
  el.innerHTML=`<div class="share-card novidades-card">
    <button class="gif-close" aria-label="Fechar">✕</button>
    <h3>✨ O DiFit atualizou</h3>
    <p class="sub">Veja o que mudou nesta versão:</p>
    <ul class="novidades-list">${NOVIDADES_ATUALIZACAO.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>
    <button class="btn lime mt" data-ok>Entendi</button>
  </div>`;
  const fechar=()=>{localStorage.setItem('difit-versao-vista',APP_VERSION);el.remove()};
  el.addEventListener('click',e=>{if(e.target===el)fechar()});
  el.querySelector('.gif-close').onclick=fechar;
  el.querySelector('[data-ok]').onclick=fechar;
  document.body.appendChild(el);
};
function novidadesSeNovaVersao(){
  const vista=localStorage.getItem('difit-versao-vista');
  if(vista===APP_VERSION)return;
  if(!JA_USAVA&&!vista){localStorage.setItem('difit-versao-vista',APP_VERSION);return}
  showNovidades();
}

/* ---------- Atualização forçada do PWA ----------
   Correção do iPhone (app instalado na tela inicial): lá o
   index.html e o próprio service worker podem vir do cache HTTP e
   os eventos de foco nem sempre disparam ao voltar ao app, então a
   versão nova não chegava sozinha. Agora são três frentes juntas:
   1) verificador de versão: ao abrir/voltar (pageshow, visibilidade,
      foco, online e a cada 5 min) o app busca version.json SEM cache
      e compara com APP_VERSION; se houver versão nova publicada,
      força a troca (limpa os caches, na 2ª tentativa desregistra o
      service worker preso e recarrega com ?v=N na URL, que fura
      qualquer cache do index);
   2) service worker registrado com updateViaCache:'none' (o sw.js
      nunca vem do cache HTTP) e navegação network-first sem cache;
   3) se mesmo assim não trocar (tentativas esgotadas), aparece uma
      faixa com botão "Atualizar agora" — nunca fica preso em silêncio
      nem recarregando em loop. */
let swReg=null, verificandoVersao=false, ultimaVerificacao=0;
async function forcarAtualizacao(versaoNova,manual){
  const chave='difit-force-update';
  let tentativas=0;
  try{
    const reg=JSON.parse(sessionStorage.getItem(chave)||'{}');
    tentativas=(reg.versao===versaoNova)?(reg.tentativas||0):0;
  }catch(e){}
  if(!manual&&tentativas>=3){mostrarFaixaAtualizacao(versaoNova);return}
  /* Manual é a última cartada (desregistra o SW e limpa tudo): se
     mesmo assim voltar na versão antiga, a faixa reaparece sem
     ficar recarregando em loop. */
  tentativas=manual?3:tentativas+1;
  try{sessionStorage.setItem(chave,JSON.stringify({versao:versaoNova,tentativas,em:Date.now()}))}catch(e){}
  toast('Atualizando o DiFit…');
  try{
    if(swReg){
      await swReg.update().catch(()=>{});
      if(swReg.waiting)swReg.waiting.postMessage({type:'SKIP_WAITING'});
      /* 2ª tentativa em diante: o service worker está preso na
         versão antiga; desregistrar e limpar os caches destrava. */
      if(tentativas>=2)await swReg.unregister().catch(()=>{});
    }
  }catch(e){}
  try{
    if('caches' in window){
      const nomes=await caches.keys();
      await Promise.all(nomes.map(n=>caches.delete(n)));
    }
  }catch(e){}
  const destino=location.pathname+'?v='+encodeURIComponent(versaoNova)+
    '&atualizado='+Date.now();
  location.replace(destino);
}
function mostrarFaixaAtualizacao(versaoNova){
  if(document.querySelector('.update-banner'))return;
  const el=document.createElement('div');
  el.className='update-banner';
  el.innerHTML=`<span>✨ Há uma versão nova do DiFit.</span>
    <button type="button">Atualizar agora</button>`;
  el.querySelector('button').onclick=()=>{el.remove();forcarAtualizacao(versaoNova,true)};
  document.body.appendChild(el);
}
async function verificarVersaoPublicada(forcar){
  if(!location.protocol.startsWith('http')||verificandoVersao)return;
  const agora=Date.now();
  if(!forcar&&agora-ultimaVerificacao<30000)return;
  ultimaVerificacao=agora;verificandoVersao=true;
  try{
    const res=await fetch('version.json?ts='+agora,{cache:'no-store'});
    if(!res.ok)return;
    const dados=await res.json();
    const publicada=parseInt(dados&&dados.version,10);
    const atual=parseInt(APP_VERSION,10);
    if(Number.isFinite(publicada)&&publicada>atual){
      await forcarAtualizacao(String(publicada),false);
    }else{
      /* Já está na versão certa: limpa o ?v=N da URL de atualização
         e zera o contador de tentativas. */
      try{sessionStorage.removeItem('difit-force-update')}catch(e){}
      if(/[?&](v|atualizado)=/.test(location.search))
        history.replaceState(null,'',location.pathname);
    }
  }catch(e){/* sem internet: tenta de novo ao voltar/ficar online */}
  finally{verificandoVersao=false}
}
window.verificarVersaoPublicada=verificarVersaoPublicada;
if(location.protocol.startsWith('http')){
  /* Ao abrir e ao VOLTAR ao app (o iOS standalone nem sempre dispara
     foco; pageshow e visibilidade são os sinais confiáveis). */
  verificarVersaoPublicada(true);
  window.addEventListener('pageshow',()=>verificarVersaoPublicada(true));
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')verificarVersaoPublicada(false)});
  window.addEventListener('focus',()=>verificarVersaoPublicada(false));
  window.addEventListener('online',()=>verificarVersaoPublicada(true));
  setInterval(()=>verificarVersaoPublicada(false),5*60*1000);
}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  let recarregando=false;
  let jaControlava=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!jaControlava){jaControlava=true;return}
    if(recarregando)return;
    const ultima=+sessionStorage.getItem('difit-update-reload')||0;
    if(Date.now()-ultima<15000)return;
    recarregando=true;
    sessionStorage.setItem('difit-update-reload',String(Date.now()));
    /* Recarrega já conferindo a versão: se o index vier velho do
       cache, o verificador força a troca pelo ?v=N. */
    location.reload();
  });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    swReg=reg;
    const procurar=()=>{reg.update().catch(()=>{})};
    const ativar=()=>{if(reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'})};
    ativar();procurar();
    reg.addEventListener('updatefound',()=>{
      const novo=reg.installing;
      if(!novo)return;
      novo.addEventListener('statechange',()=>{
        if(novo.state==='installed'&&navigator.serviceWorker.controller)ativar();
      });
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible'){procurar();ativar()}});
    window.addEventListener('pageshow',()=>{procurar();ativar()});
    window.addEventListener('focus',procurar);
    window.addEventListener('online',procurar);
    setInterval(procurar,5*60*1000);
  }).catch(()=>{});
}
render();
novidadesSeNovaVersao();
/* Servidor ligado e sessão salva: sincroniza ao abrir. */
if(backendAtivo()&&backendToken&&session)agendarSincronizacao(800);
