# Site da Art Code

Vídeo (`index.html`) > Como funciona (`como-funciona.html`) > Prévia (`previa.html`) > linha na planilha.

- **Configurar:** `public/config.js` (planilha, vídeo, WhatsApp), depois `npm run build`. Para mudar só o que está no ar, edite `docs/config.js` com os mesmos valores.
- **Planilha:** `crm/LEIA-ME.md`
- **Vídeo:** `guia/roteiro-vsl.md`
- **Publicar:** `npm install && npm run build` gera a pasta `docs`. No GitHub: Settings > Pages > Deploy from a branch > `main` e `/docs`.
- **Desenvolver:** `npm run dev`. **Testes:** `npm test`.

Eventos em `window.dataLayer`, prontos para o Google Tag Manager: `vsl_assistiu`, `vsl_som`, `vsl_como_funciona`, `vsl_pedir_previa`, `tsl_personalizou`, `tsl_hero`, `tsl_chat`, `tsl_garantia`, `tsl_final`, `form_etapa`, `lead_enviado`.
