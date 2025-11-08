
# Como Tornar um Usuário Administrador

O arquivo `set-admin.js` é um script de exemplo para ser executado em um ambiente Node.js (ou seja, no seu computador local, não no navegador) para conceder permissões de administrador a um usuário no Firebase.

**Este script não faz parte do aplicativo web e não deve ser executado pelo navegador.**

## O que ele faz?

Ele usa o **Firebase Admin SDK** (um conjunto de ferramentas para gerenciar o Firebase a partir de um servidor) para encontrar um usuário pelo seu endereço de e-mail e, em seguida, atribui a ele uma "permissão personalizada" (`custom claim`) chamada `admin` com o valor `true`.

Uma vez que um usuário tem `{ admin: true }` em seu token de autenticação, as Regras de Segurança do Firestore (`firestore.rules`) e o código do aplicativo (como o `side-menu.tsx`) podem verificar essa permissão e conceder acesso a recursos de administrador.

## Como Usar (em um ambiente de desenvolvimento real)

1.  **Instale o Firebase Admin SDK:**
    No seu terminal, na pasta do projeto, execute:
    ```bash
    npm install firebase-admin
    ```

2.  **Obtenha suas Credenciais de Administrador:**
    *   Vá para o **Console do Firebase** do seu projeto.
    *   Clique no ícone de engrenagem (Configurações do Projeto) ao lado de "Visão geral do projeto".
    *   Vá para a aba **Contas de Serviço**.
    *   Clique em **Gerar nova chave privada** e salve o arquivo `.json` que será baixado. **TRATE ESTE ARQUILO COMO UMA SENHA!** Não o compartilhe e não o adicione ao seu controle de versão (Git).

3.  **Configure a Variável de Ambiente:**
    Para que o script encontre suas credenciais, você precisa dizer a ele onde o arquivo `.json` está. No seu terminal, execute (substitua `caminho/para/seu/arquivo.json` pelo caminho real):

    *No macOS/Linux:*
    ```bash
    export GOOGLE_APPLICATION_CREDENTIALS="caminho/para/seu/arquivo.json"
    ```

    *No Windows (PowerShell):*
    ```powershell
    $env:GOOGLE_APPLICATION_CREDENTIALS="caminho\para\seu\arquivo.json"
    ```

4.  **Execute o Script:**
    Finalmente, execute o script a partir do seu terminal, passando o e-mail do usuário que você deseja tornar administrador como argumento:
    ```bash
    node set-admin.js email.do.futuro.admin@exemplo.com
    ```

Após executar esses passos, o usuário especificado terá privilégios de administrador em todo o sistema.
