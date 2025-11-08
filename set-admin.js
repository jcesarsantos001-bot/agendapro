
// Este é um script de exemplo para ser executado em um ambiente Node.js.
// Ele NÃO faz parte do aplicativo Next.js e serve apenas como documentação.

// Para usar isso em um projeto real:
// 1. Instale o Firebase Admin SDK: npm install firebase-admin
// 2. Baixe o arquivo de credenciais da sua conta de serviço no Console do Firebase
//    (Configurações do Projeto > Contas de Serviço > Gerar nova chave privada)
// 3. Salve o arquivo .json baixado com segurança (não o envie para o controle de versão).
// 4. Configure a variável de ambiente GOOGLE_APPLICATION_CREDENTIALS para apontar para este arquivo.
// 5. Execute o script: node set-admin.js <email_do_usuario>

const admin = require('firebase-admin');

// Inicializa o Admin SDK. As credenciais são encontradas automaticamente
// se a variável de ambiente GOOGLE_APPLICATION_CREDENTIALS estiver configurada.
admin.initializeApp();

const userEmail = process.argv[2];

if (!userEmail) {
  console.error('Erro: Forneça o email do usuário como um argumento.');
  console.log('Uso: node set-admin.js seu-email@exemplo.com');
  process.exit(1);
}

async function setAdminClaim(email) {
  try {
    // Busca o usuário pelo email
    const user = await admin.auth().getUserByEmail(email);
    
    // Define o custom claim 'admin' como true
    await admin.auth().setCustomUserClaims(user.uid, { admin: true });
    
    console.log(`Sucesso! O usuário ${email} (UID: ${user.uid}) agora é um administrador.`);
    console.log('Pode ser necessário que o usuário faça logout e login novamente para que as alterações tenham efeito.');

  } catch (error) {
    console.error(`Erro ao definir a permissão de administrador para ${email}:`, error);
    if (error.code === 'auth/user-not-found') {
        console.error('Nenhum usuário encontrado com este email.');
    }
  }
}

setAdminClaim(userEmail);
