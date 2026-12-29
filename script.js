// Preenche o convite com os dados de dados.js. Tudo entra como texto (nunca HTML).
const D = window.DADOS;
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const FUSO = 'America/Sao_Paulo';

function avisar(texto) {
  $('aviso').textContent = texto; $('aviso').hidden = false;
  clearTimeout(avisar.t); avisar.t = setTimeout(() => { $('aviso').hidden = true; }, 5000);
}

// ---------- Textos ----------
const [a, b] = D.noivos;
document.title = `${a} & ${b}: convite de casamento`;
document.querySelectorAll('[data-nomes]').forEach((n) => n.append(el('span', { textContent: a }), ' ', el('span', { className: 'e', textContent: '&' }), ' ', el('span', { textContent: b })));
document.querySelectorAll('[data-ano]').forEach((n) => { n.textContent = new Date().getFullYear(); });
document.documentElement.style.setProperty('--letras', Math.max(a.length, b.length)); // nome comprido encolhe
$('faixa').hidden = !D.exemplo;
$('foto').src = D[$('foto').dataset.campo || 'fotoPrincipal'];
const quando = new Date(D.data);
const dataTexto = quando.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: FUSO });
const partes = quando.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: FUSO }).split('/');
if ($('data').dataset.formato === 'partes') $('data').append(...partes.map((p) => el('span', { textContent: p })));
else $('data').textContent = dataTexto[0].toUpperCase() + dataTexto.slice(1);
document.querySelectorAll('[data-dia]').forEach((n) => { n.textContent = partes.join('.'); });
if ($('cidade')) $('cidade').textContent = D.cidade;
if ($('calendario')) { // folhinha do mês com o dia do casamento marcado (modelo 3)
  const [dia, mes, ano] = partes.map(Number);
  const vazios = new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay();
  const nomeMes = quando.toLocaleDateString('pt-BR', { month: 'long', timeZone: FUSO });
  $('calendario').append(el('h2', { textContent: `${nomeMes[0].toUpperCase()}${nomeMes.slice(1)} ${ano}` }));
  const grade = el('ol', { ariaHidden: 'true' });
  ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].forEach((d) => grade.append(el('li', { className: 'semana', textContent: d })));
  for (let i = 0; i < vazios; i++) grade.append(el('li'));
  for (let i = 1; i <= new Date(Date.UTC(ano, mes, 0)).getUTCDate(); i++) grade.append(el('li', { className: i === dia ? 'dia' : '', textContent: i }));
  $('calendario').append(grade, el('p', { className: 'miudo', textContent: dataTexto }));
}
$('mensagem').textContent = D.mensagem;

D.locais.forEach((l) => $('locais').append(el('div', { className: 'local' },
  el('h3', {}, l.titulo, el('span', { textContent: l.hora })),
  el('p', {}, el('b', { textContent: l.nome }), el('br'), l.endereco),
  el('a', { className: 'botao vazado', target: '_blank', rel: 'noopener', textContent: 'Abrir no mapa', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${l.nome}, ${l.endereco}`) }))));
const comIcones = 'icones' in $('programa').dataset;
D.programa.forEach(([hora, oque, icone]) => $('programa').append(comIcones
  ? el('li', {}, el('div', {}, el('b', { textContent: oque }), el('time', { textContent: hora })), el('img', { src: `img/m2/icone-${icone}.svg`, alt: '' }))
  : el('li', {}, el('time', { textContent: hora }), oque)));

if ($('galeria')) {
  D.galeria.forEach((src) => $('galeria').append(el('img', { src, alt: 'Foto dos noivos', loading: 'lazy' })));
  $('galeria').hidden = !D.galeria.length;
}

$('traje-nome').textContent = D.traje.nome;
$('traje-texto').textContent = D.traje.texto;
D.traje.cores.forEach(([nome, cor]) => { const i = el('i'); i.style.setProperty('--c', cor); $('cores').append(el('li', {}, i, nome)); });

$('presentes-texto').textContent = D.presentes.texto;
if ($('lojas')) D.presentes.lojas.forEach((l) => {
  const link = el('a', { className: 'botao', textContent: l.nome, href: l.link || '#', target: l.link ? '_blank' : '', rel: 'noopener' });
  if (!l.link) link.addEventListener('click', (e) => { e.preventDefault(); avisar('O link da lista de presentes ainda não foi colocado.'); });
  $('lojas').append(link);
});
$('ver-fotos').hidden = !!D.driveUrl; // com o Drive ligado, o envio só funciona pelo QR code
$('ate').textContent = D.confirmacao.ate;

// ---------- Contagem regressiva ----------
const casas = $('contagem').querySelectorAll('dd');
function contar() {
  const falta = quando - Date.now();
  if (falta <= 0) {
    const hoje = -falta < 12 * 36e5;
    $('contagem').hidden = true; $('contagem-fim').hidden = false;
    $('contagem-fim').textContent = hoje ? 'É hoje!' : 'Nós casamos!';
    clearInterval(relogio); return;
  }
  const s = Math.floor(falta / 1000);
  [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => { casas[i].textContent = i ? String(v).padStart(2, '0') : v; });
}
const relogio = setInterval(contar, 1000);
contar();

// ---------- Envelope ----------
function abrir() {
  const env = $('envelope');
  if (env.classList.contains('aberto')) return;
  env.classList.add('aberto');
  document.body.classList.remove('fechado');
  $('convite').inert = false;
  setTimeout(() => { env.hidden = true; }, 1900);
}
$('envelope').addEventListener('click', abrir);
if (location.hash === '#convite') { $('envelope').hidden = true; abrir(); } // volta da página de fotos

// ---------- Confirmação pelo WhatsApp ----------
$('abrir-form')?.addEventListener('click', () => $('dialogo').showModal());
$('fechar-form')?.addEventListener('click', () => $('dialogo').close());
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = e.target.nome.value.trim(), vai = e.submitter?.value !== 'nao', qtd = Number(e.target.qtd.value);
  $('erro').hidden = !!nome;
  if (!nome) { e.target.nome.focus(); return; }
  const texto = vai
    ? `Oi! Aqui é ${nome}. Confirmo presença no casamento de ${a} e ${b}. ${qtd === 1 ? 'Vou só eu.' : `Seremos ${qtd} pessoas.`}`
    : `Oi! Aqui é ${nome}. Infelizmente não vou conseguir ir ao casamento de ${a} e ${b}. Desejo toda a felicidade para vocês!`;
  window.open(`https://wa.me/${D.confirmacao.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
});
