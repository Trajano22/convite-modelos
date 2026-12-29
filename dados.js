// ============================================================
//  DADOS DO CONVITE: tudo o que muda fica aqui.
//  Troque os textos entre aspas. Não apague vírgulas nem aspas.
// ============================================================
window.DADOS = {
  // true mostra o aviso "Versão de exemplo". Mude para false quando os dados forem os reais.
  exemplo: true,

  noivos: ['André Matheus', 'Agatha Florencio'],

  // Data e hora da cerimônia: ano-mês-diaThora:minuto. O -03:00 é o horário de Brasília.
  data: '2027-09-18T16:30:00-03:00',
  cidade: 'Atibaia, São Paulo',

  // Fotos: coloque o arquivo na pasta img/ e escreva o caminho aqui.
  fotoPrincipal: 'img/exemplo-1.svg',
  fotoCapaVintage: 'img/m3/casal-danca.webp', // casal do topo do modelo 3 (recortado, sem fundo)
  fotoCapa: 'img/m2/capa.webp', // foto do topo do modelo 2 (em pé, com o casal mais para baixo)
  galeria: ['img/exemplo-2.svg', 'img/exemplo-1.svg', 'img/exemplo-3.svg'],

  mensagem: 'Depois de tantos fins de tarde juntos, escolhemos um para dizer sim. Queremos você ao nosso lado quando o sol baixar e a festa começar.',

  locais: [
    { titulo: 'Cerimônia', hora: '16h30', nome: 'Capela Santa Aurora', endereco: 'Estrada das Laranjeiras, 1200, Atibaia, SP' },
    { titulo: 'Festa', hora: '18h', nome: 'Fazenda Santa Aurora', endereco: 'Estrada das Laranjeiras, 1250, Atibaia, SP' },
  ],

  // O último item é o ícone usado no modelo 2: chegada, aliancas, brinde, jantar ou musica.
  programa: [
    ['16h', 'Chegada', 'chegada'],
    ['16h30', 'Cerimônia', 'aliancas'],
    ['17h30', 'Brinde ao pôr do sol', 'brinde'],
    ['19h', 'Jantar', 'jantar'],
    ['21h', 'Pista aberta', 'musica'],
  ],

  traje: {
    nome: 'Esporte fino',
    texto: 'A festa é ao ar livre e o chão é de grama: prefira salto grosso ou sapato baixo. Pedimos só que o branco fique para a noiva.',
    cores: [['Terracota', '#b5532f'], ['Laranja queimado', '#d9813c'], ['Pêssego', '#efbd97'], ['Areia', '#d8b48c'], ['Marrom', '#74391f']],
  },

  presentes: {
    texto: 'Sua presença já é o que mais queremos. Se quiser nos dar algo, vamos amar receber uma lembrança para a casa nova.',
    // Pode ter uma ou mais lojas. O botão só aparece no modelo 1; o modelo 2 mostra só os desenhos.
    lojas: [{ nome: 'Ver a lista de presentes', link: '' }],
  },

  confirmacao: {
    ate: '18 de agosto de 2027',
    // Só números, com 55 e DDD. Ex.: '5511999998888'. Vazio: o WhatsApp pergunta para quem enviar.
    whatsapp: '',
  },

  // Endereço do script do Google Drive (veja drive/COMO-LIGAR.md). Vazio: a página de fotos fica só em demonstração.
  driveUrl: '',
};
