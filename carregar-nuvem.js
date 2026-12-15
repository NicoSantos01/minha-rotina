// ==========================================
// MINHA ROTINA — CARREGAMENTO DA NUVEM
// ==========================================

// Aguarda o aplicativo disponibilizar
// a conexão compartilhada com o Supabase.

async function consultarBackupNaNuvem() {

    const cliente = window.supabaseClient;

    if (!cliente) {
        console.error("Conexão com Supabase não encontrada.");
        return;
    }

    const { data: autenticacao, error: erroAuth } =
        await cliente.auth.getUser();

    if (erroAuth || !autenticacao.user) {
        console.log("Aguardando autenticação.");
        return;
    }

    const { data: registro, error: erroConsulta } =
        await cliente
        .from("dados_usuario")
        .select("dados, updated_at")
        .eq("user_id", autenticacao.user.id)
        .maybeSingle();

    if (erroConsulta) {
        console.error("Erro ao consultar backup:", erroConsulta);
        return;
    }

    if (!registro) {
        console.log("Nenhum backup encontrado na nuvem.");
        return;
    }

    console.log(
        "☁️ Carregador conectado! Chaves disponíveis:",
        Object.keys(registro.dados || {}).length
    );

    // ==========================================
    // INFORMAÇÕES DA VERSÃO NA NUVEM
    // ==========================================
    console.log(
        "☁️ Última atualização na nuvem:",
        registro.updated_at || "Não informada"
    );

    console.log(
        "☁️ Chaves armazenadas:",
        Object.keys(registro.dados || {})
    );

    console.log(
        "Nenhum dado local foi alterado."
    );
}

// Disponibiliza a função para testes.
window.consultarBackupNaNuvem = consultarBackupNaNuvem;

// ==========================================
// RESTAURAÇÃO MANUAL DOS DADOS DA NUVEM
// ==========================================
async function restaurarDadosDaNuvem() {
  try {
    const cliente = window.supabaseClient;

    if (!cliente) {
      alert("Conexão com Supabase não encontrada.");
      return;
    }

    const { data: usuario, error: erroUsuario } =
      await cliente.auth.getUser();

    if (erroUsuario || !usuario.user) {
      alert("Faça login antes de restaurar os dados.");
      return;
    }

    const { data: registro, error: erroConsulta } =
      await cliente
        .from("dados_usuario")
        .select("dados")
        .eq("user_id", usuario.user.id)
        .maybeSingle();

    if (erroConsulta || !registro?.dados) {
      alert("Não foi possível localizar o backup na nuvem.");
      return;
    }

    const dados = registro.dados;
    const chaves = Object.keys(dados);

    // Valida todos os registros antes de alterar o PC
    for (const chave of chaves) {
      if (
        !CHAVES_SINCRONIZAVEIS.has(chave) ||
        chave.startsWith("sb-") ||
        chave.toLowerCase().includes("auth-token") ||
        typeof dados[chave] !== "string"
      ) {
        throw new Error("Chave inválida: " + chave);
      }

      if (chave === "ultimoMesProcessadoFinancas") {
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(dados[chave])) {
          throw new Error("Formato de mês inválido: " + dados[chave]);
        }
      } else {
        JSON.parse(dados[chave]);
      }

    }

    // Identificar quais dados da nuvem já existem neste PC
    const chavesExistentes = chaves.filter(
      chave => localStorage.getItem(chave) !== null
    );

    const chavesNovas = chaves.filter(
      chave => localStorage.getItem(chave) === null
    );

    const confirmar = confirm(
      "RESTAURAR BACKUP DA NUVEM NESTE PC?\n\n" +
      "Total de chaves na nuvem: " + chaves.length + "\n" +
      "Chaves que serão atualizadas: " + chavesExistentes.length + "\n" +
      "Chaves novas que serão adicionadas: " + chavesNovas.length + "\n\n" +
      "Os dados locais correspondentes serão substituídos.\n" +
      "As chaves que existem somente neste PC serão preservadas.\n" +
      "O backup na nuvem não será alterado.\n\n" +
      "Deseja continuar?"
    );

    if (!confirmar) return;

    // Guardar os valores atuais para permitir reversão
    const anteriores = {};

    for (const chave of chaves) {
      anteriores[chave] = localStorage.getItem(chave);
    }

    window.suprimirMonitoramentoSincronizacao = true;
    
    try {
      for (const chave of chaves) {
        localStorage.setItem(chave, dados[chave]);
      }
    } catch (erroGravacao) {
      // Tentar restaurar os valores anteriores
      try {
        for (const chave of chaves) {
          if (anteriores[chave] === null) {
            localStorage.removeItem(chave);
          } else {
            localStorage.setItem(chave, anteriores[chave]);
          }
        }
      } catch (erroReversao) {
        console.error("Erro ao reverter dados locais:", erroReversao);
      }

      throw erroGravacao;
    } finally {
      window.suprimirMonitoramentoSincronizacao = false;
    }

    alert(
      "Dados restaurados com sucesso!\n\n" +
      "Chaves atualizadas: " + chavesExistentes.length +
      "\nChaves adicionadas: " + chavesNovas.length +
      "\n\nO aplicativo será atualizado."
    );

    location.reload();


  } catch (erro) {
    console.error("Erro na restauração:", erro);
    alert("Restauração interrompida. Confira o console.");
  }
}

window.restaurarDadosDaNuvem = restaurarDadosDaNuvem;
