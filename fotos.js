// Envio das fotos dos convidados para o Google Drive do casal (script em drive/Codigo.gs).
const D = window.DADOS;
const $ = (id) => document.getElementById(id);
const CODIGO = new URLSearchParams(location.search).get('c') || ''; // vem no link do QR code
const LADO_MAX = 2560;            // boa para imprimir 20x15 e leve para o 4G da festa
const BRUTO_MAX = 15 * 1024 * 1024;
const LIMITE = 30;
const plural = (n) => (n === 1 ? '1 foto' : `${n} fotos`);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

let fotos = []; // { arquivo, figura, legenda, ok }
let enviando = false;
$('noivos').textContent = D.noivos.join(' e ');
const de = new URLSearchParams(location.search).get('de');
if (['modelo2', 'modelo3'].includes(de)) $('voltar').href = `${de}.html#convite`;
$('demo').hidden = !!D.driveUrl;

function atualizar() {
  const faltam = fotos.filter((f) => !f.ok).length;
  $('enviar').hidden = !faltam;
  $('enviar').disabled = $('arquivos').disabled = enviando;
  $('enviar').textContent = enviando ? 'Enviando' : `Enviar ${plural(faltam)}`;
  $('escolher-texto').textContent = fotos.length ? 'Escolher mais fotos' : 'Escolher fotos';
}

$('arquivos').addEventListener('change', (e) => {
  const novas = [...e.target.files].filter((f) => f.type.startsWith('image/') || /\.hei[cf]$/i.test(f.name));
  const cabem = novas.slice(0, Math.max(0, LIMITE - fotos.filter((f) => !f.ok).length));
  for (const arquivo of cabem) {
    const figura = document.createElement('figure'), img = document.createElement('img'), legenda = document.createElement('figcaption');
    img.alt = ''; img.src = URL.createObjectURL(arquivo);
    img.onload = img.onerror = () => URL.revokeObjectURL(img.src);
    figura.className = 'espera'; legenda.hidden = true;
    figura.append(img, legenda); $('previas').append(figura);
    fotos.push({ arquivo, figura, legenda, ok: false });
  }
  $('estado').textContent = cabem.length < novas.length ? `Dá para enviar ${LIMITE} por vez. Mande estas e depois escolha as outras.` : '';
  e.target.value = '';
  atualizar();
});

// Diminui a foto; se o navegador não conseguir abrir (ex.: HEIC), manda o arquivo original.
async function preparar(arquivo) {
  try {
    const bmp = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
    const k = Math.min(1, LADO_MAX / Math.max(bmp.width, bmp.height));
    const tela = document.createElement('canvas');
    tela.width = Math.round(bmp.width * k); tela.height = Math.round(bmp.height * k);
    tela.getContext('2d').drawImage(bmp, 0, 0, tela.width, tela.height);
    bmp.close();
    const blob = await new Promise((r) => tela.toBlob(r, 'image/jpeg', .88));
    if (blob) return blob;
  } catch { /* segue com o original */ }
  if (arquivo.size > BRUTO_MAX) throw new Error('grande');
  return arquivo;
}
const base64 = (blob) => new Promise((ok, erro) => {
  const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.onerror = erro; l.readAsDataURL(blob);
});

async function enviar(foto) {
  const blob = await preparar(foto.arquivo);
  if (!D.driveUrl) return esperar(350);
  // text/plain evita a checagem prévia (CORS) que o Apps Script não responde.
  const corpo = JSON.stringify({ codigo: CODIGO, nome: $('nome').value.trim(), tipo: blob.type || 'image/heic', dados: await base64(blob) });
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await fetch(D.driveUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: corpo });
      const j = await r.json();
      if (j.ok) return;
      if (j.erro === 'codigo') throw Object.assign(new Error('codigo'), { fim: true });
      throw new Error(j.erro);
    } catch (e) {
      if (e.fim || tentativa === 3) throw e;
      await esperar(1500 * tentativa + Math.random() * 1500); // muita gente enviando junto: espera e tenta de novo
    }
  }
}

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fila = fotos.filter((f) => !f.ok);
  if (enviando || !fila.length) return;
  enviando = true; atualizar();
  $('barra').hidden = false; $('barra').max = fila.length; $('barra').value = 0;
  let falhas = 0, semCodigo = false;
  for (const [i, foto] of fila.entries()) {
    $('estado').textContent = `Enviando ${i + 1} de ${fila.length}. Não feche esta página.`;
    try { await enviar(foto); foto.ok = true; foto.legenda.textContent = 'Enviada'; foto.figura.className = ''; }
    catch (erro) {
      falhas++;
      foto.legenda.textContent = erro.message === 'grande' ? 'Muito grande' : 'Falhou';
      if (erro.message === 'codigo') { semCodigo = true; foto.legenda.hidden = false; break; }
    }
    foto.legenda.hidden = false; $('barra').value = i + 1;
  }
  enviando = false; $('barra').hidden = true; atualizar();
  const certas = fila.filter((f) => f.ok).length;
  $('estado').textContent = semCodigo ? 'Abra esta página pelo QR code da mesa: o envio só funciona por ele.'
    : falhas ? `${plural(falhas)} não ${falhas === 1 ? 'foi' : 'foram'}. Confira a internet e toque em enviar de novo.`
    : !D.driveUrl ? `Demonstração concluída com ${plural(certas)}. Nada foi enviado.`
    : `${certas === 1 ? 'Sua foto chegou' : `Suas ${certas} fotos chegaram`}. Obrigado por dividir com a gente!`;
});
addEventListener('beforeunload', (e) => { if (enviando) e.preventDefault(); });
atualizar();
