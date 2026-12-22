// Único arquivo que você precisa editar depois de publicar. Não exige novo build.
window.ARTCODE = {
  // URL do Apps Script da sua planilha (termina em /exec). Passo a passo: crm/LEIA-ME.md
  planilha: '',

  // VSL. Enquanto "arquivo" estiver vazio, o site mostra a versão animada, sem som.
  video: {
    arquivo: '',   // ex.: './vsl.mp4' (vertical, 9:16)
    legenda: '',   // ex.: './vsl.vtt' (obrigatória: muita gente assiste sem som)
    capa: '',      // ex.: './vsl.jpg'
  },

  // WhatsApp da Art Code, só números com DDI. Ex.: '5511999999999'
  // Aparece como saída de emergência se o envio do formulário falhar.
  whatsapp: '',
};
