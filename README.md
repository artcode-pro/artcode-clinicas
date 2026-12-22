# Site da Art Code

Vídeo (`index.html`) > Como funciona (`como-funciona.html`) > Prévia (`previa.html`) > linha na planilha.

- **Configurar:** `fonte/public/config.js` (planilha, vídeo, WhatsApp), depois `npm run build`. Para mudar só o que está no ar, edite `config.js` na raiz com os mesmos valores.
- **Planilha:** `fonte/crm/LEIA-ME.md`
- **Vídeo:** `fonte/guia/roteiro-vsl.md`
- **Publicar:** dentro de `fonte`, `npm install && npm run build` gera o site na raiz, que o GitHub Pages publica (`main`, `/ (root)`).
- **Desenvolver:** `npm run dev`. **Testes:** `npm test`.

Eventos em `window.dataLayer`, prontos para o Google Tag Manager: `vsl_assistiu`, `vsl_som`, `vsl_como_funciona`, `vsl_pedir_previa`, `tsl_personalizou`, `tsl_hero`, `tsl_chat`, `tsl_garantia`, `tsl_final`, `form_etapa`, `lead_enviado`.

## Fotos

As fotos em `fonte/public/fotos/` foram geradas por IA para a clínica fictícia. Não mostram paciente, dentista nem clínica reais, e o site avisa que são ilustrativas. `mao.webp` e `note.webp` têm a tela recortada: o site e o vídeo rodam por trás delas.
