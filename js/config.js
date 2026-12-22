// O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR
window.ARTCODE = {
  // Sua VSL. Basta salvar o arquivo com este nome. MP4 (H.264), horizontal ou vertical.
  video: 'video/vsl.mp4',
  capa: '',                // opcional: 'video/capa.jpg'
  legenda: '',             // opcional: 'video/vsl.vtt'

  // Libera o próximo passo quando faltarem X segundos.
  faltando: 10,
  travaAtiva: true,        // false = libera tudo (use só para testar)

  // Para onde vão os leads. Preencha pelo menos um.
  whatsapp: '',            // com DDI e DDD, só números: '5585999999999'
  planilha: ''             // URL do Apps Script terminada em /exec (ver crm/Codigo.gs)
};
