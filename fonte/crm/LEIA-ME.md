# Ligar o formulário à sua planilha (uns 5 minutos)

1. Abra a planilha do CRM no Google Sheets. Os títulos das colunas precisam estar na **linha 1**.
2. Menu **Extensões > Apps Script**. Apague o que estiver lá e cole todo o conteúdo de `Codigo.gs`.
3. Se o CRM não está na primeira aba, escreva o nome dela em `ABA`, no topo do código. Para receber um e-mail a cada lead, preencha `AVISAR_EMAIL`. Salve.
4. Escolha a função **testar** e clique em **Executar**. Autorize com a sua conta. Uma linha "TESTE (pode apagar)" aparece na planilha.
5. **Implantar > Nova implantação > App da Web**. Em *Executar como*, "Eu". Em *Quem pode acessar*, "Qualquer pessoa". Copie a URL que termina em `/exec`.
6. Cole a URL em `planilha`, no arquivo `config.js` do site.
7. Preencha o formulário do site uma vez e confira a linha nova.

**O que ele faz na sua planilha:** reconhece colunas como Nome, Telefone, Clínica e Status, em qualquer ordem. O que não existir entra como coluna nova à direita. Nada seu é movido nem apagado.

**Mudou o código depois?** Vá em *Implantar > Gerenciar implantações > Editar > Nova versão*. Sem isso, a versão antiga continua no ar.

**"Qualquer pessoa" expõe a planilha?** Não. A URL só recebe leads; ninguém lê a planilha por ela. Mas quem descobrir a URL pode mandar lead falso. Se virar problema, dá para acrescentar um captcha.
