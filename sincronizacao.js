// ==========================================
// MINHA ROTINA — SINCRONIZAÇÃO
// ETAPA 1: IDENTIFICAR ALTERAÇÕES LOCAIS
// ==========================================
const CHAVES_SINCRONIZAVEIS = new Set([
  "sono",
  "rotinaManha",
  "habitos",
  "dias",
  "estudosTarde",
  "estudos",
  "minhaRotina_fichasTreino",
  "alimentacao",
  "registroAgua",
  "transacoes",
  "contas",
  "jornadasTrabalho",
  "jornadaTrabalho",
  "tarefasTrabalho",
  "livrosLeitura",
  "ultimaLeituraRotina",
  "metas",
  "diarioSaudeMental",
  "modelosFinanceirosV2",
  "movimentacoesFinanceirasV2",
  "ultimoMesProcessadoFinancas"
]);

// ==========================================
// FILA DE SINCRONIZAÇÃO PENDENTE
// ==========================================
const CHAVE_FILA_SINCRONIZACAO = "minhaRotina_sincronizacaoPendente";

function registrarAlteracaoPendente(chave, tipo) {
  if (!CHAVES_SINCRONIZAVEIS.has(chave)) return;

  let fila;

  try {
    fila = JSON.parse(
      localStorage.getItem(CHAVE_FILA_SINCRONIZACAO) || "{}"
    );

    if (
      !fila ||
      typeof fila !== "object" ||
      Array.isArray(fila)
    ) {
      console.warn("Fila inválida. Registro não realizado.");
      return;
    }

  } catch (erro) {
    console.error("Erro ao ler a fila:", erro);
    return;
  }

  fila[chave] = {
    tipo: tipo,
    alteradoEm: new Date().toISOString()
  };

  localStorage.setItem(
    CHAVE_FILA_SINCRONIZACAO,
    JSON.stringify(fila)
  );

  console.log("Pendente de sincronização:", chave);
}

// ==========================================
// CONTROLE DO MONITORAMENTO DE SINCRONIZAÇÃO
// ==========================================
window.suprimirMonitoramentoSincronizacao = false;

const salvarOriginal = Storage.prototype.setItem;

Storage.prototype.setItem = function(chave, valor) {
  const monitorar =
    this === localStorage &&
    !window.suprimirMonitoramentoSincronizacao &&
    CHAVES_SINCRONIZAVEIS.has(chave);

  const valorAnterior = monitorar ? this.getItem(chave) : null;

  // Mantém o salvamento original
  salvarOriginal.call(this, chave, valor);

  // Só identifica quando o conteúdo realmente mudou
  if (
    monitorar &&
    valorAnterior !== this.getItem(chave)
  ) {
    console.log(
      "Alteração real identificada:",
      chave
    );

    registrarAlteracaoPendente(chave, "salvar");
  }
};

console.log("Monitor de alterações iniciado.");

// ==========================================
// MONITORAMENTO DE EXCLUSÕES
// ==========================================
const removerOriginal = Storage.prototype.removeItem;

Storage.prototype.removeItem = function(chave) {
  const monitorar =
    this === localStorage &&
    !window.suprimirMonitoramentoSincronizacao &&
    CHAVES_SINCRONIZAVEIS.has(chave);
    
  const existia = monitorar && this.getItem(chave) !== null;

  // Mantém a exclusão original
  removerOriginal.call(this, chave);

  if (existia) {
    console.log(
      "Exclusão local identificada:",
      chave
    );

    registrarAlteracaoPendente(chave, "excluir");
  }
};

// ==========================================
// CONSULTAR VERSÃO ATUAL DA NUVEM
// ==========================================
async function consultarVersaoSincronizacao() {
  try {
    const cliente = window.supabaseClient;

    if (!cliente) {
      console.error("Supabase não conectado.");
      return null;
    }

    const { data: autenticacao, error: erroAuth } =
      await cliente.auth.getUser();

    if (erroAuth || !autenticacao?.user) {
      console.warn("Usuário não autenticado.");
      return null;
    }

    const { data: registro, error: erroConsulta } =
      await cliente
        .from("dados_usuario")
        .select("updated_at")
        .eq("user_id", autenticacao.user.id)
        .maybeSingle();

    if (erroConsulta) {
      console.error("Erro ao consultar versão:", erroConsulta);
      return null;
    }

    if (!registro) {
      console.warn("Nenhum registro encontrado na nuvem.");
      return null;
    }

    console.log(
      "Versão atual da nuvem:",
      registro.updated_at
    );

    return registro.updated_at;

  } catch (erro) {
    console.error("Erro na consulta:", erro);
    return null;
  }
}

window.consultarVersaoSincronizacao =
  consultarVersaoSincronizacao;

// ==========================================
// REGISTRAR VERSÃO-BASE DA NUVEM
// ==========================================
async function registrarVersaoBaseSincronizacao() {
  const fila = JSON.parse(
    localStorage.getItem(
      "minhaRotina_sincronizacaoPendente"
    ) || "{}"
  );

  if (Object.keys(fila).length > 0) {
    console.warn(
      "Existem alterações pendentes. Versão-base não registrada."
    );
    return;
  }

  const versao = await consultarVersaoSincronizacao();

  if (!versao) return;

  const { data: autenticacao, error } =
    await window.supabaseClient.auth.getUser();

  if (error || !autenticacao?.user) return;

  const chave =
    "minhaRotina_versaoBase_" + autenticacao.user.id;

  localStorage.setItem(chave, versao);

  console.log("Versão-base registrada:", versao);
}

window.registrarVersaoBaseSincronizacao =
  registrarVersaoBaseSincronizacao;


// ==========================================
// ENVIO INICIAL SEGURO PARA A NUVEM
// ==========================================
async function enviarBackupParaNuvem() {
  try {
    const cliente = window.supabaseClient;

    if (!cliente) {
      alert("Conexão com Supabase não encontrada.");
      return;
    }

    // Identificar usuário autenticado
    const { data: autenticacao, error: erroAuth } =
      await cliente.auth.getUser();

    if (erroAuth || !autenticacao?.user) {
      alert("Faça login antes de enviar o backup.");
      return;
    }

    const userId = autenticacao.user.id;

    // Consultar backup existente
    const { data: registro, error: erroConsulta } =
      await cliente
        .from("dados_usuario")
        .select("dados")
        .eq("user_id", userId)
        .maybeSingle();

    if (erroConsulta) {
      throw erroConsulta;
    }

    const dadosNuvem = registro?.dados || {};

    if (
      typeof dadosNuvem !== "object" ||
      Array.isArray(dadosNuvem)
    ) {
      throw new Error("Formato inválido do backup na nuvem.");
    }

    // Coletar somente as chaves autorizadas
    const dadosLocais = {};

    for (const chave of CHAVES_SINCRONIZAVEIS) {
      const valor = localStorage.getItem(chave);

      if (valor !== null) {
        dadosLocais[chave] = valor;
      }
    }

    if (Object.keys(dadosLocais).length === 0) {
      alert("Nenhum dado local encontrado para enviar.");
      return;
    }

    // Identificar o que será preservado e atualizado
    const chavesLocais = Object.keys(dadosLocais);

    const chavesSobrepostas = chavesLocais.filter(
      chave => Object.prototype.hasOwnProperty.call(
        dadosNuvem,
        chave
      )
    );

    const chavesExclusivasNuvem = Object.keys(dadosNuvem)
      .filter(chave => !chavesLocais.includes(chave));

    // Dados locais prevalecem, mas dados exclusivos da nuvem ficam
    const dadosMesclados = {
      ...dadosNuvem,
      ...dadosLocais
    };

    const confirmar = confirm(
      "ENVIAR BACKUP DO DISPOSITIVO PARA A NUVEM?\n\n" +
      "Chaves locais encontradas: " +
      chavesLocais.length + "\n" +
      "Chaves que serão atualizadas: " +
      chavesSobrepostas.length + "\n" +
      "Chaves exclusivas da nuvem preservadas: " +
      chavesExclusivasNuvem.length + "\n\n" +
      "Os dados locais prevalecerão nas chaves em comum.\n" +
      "Nenhum dado local será apagado.\n\n" +
      "Deseja continuar?"
    );

    if (!confirmar) return;

    // Criar ou atualizar o registro
    const { error: erroEnvio } =
      await cliente
        .from("dados_usuario")
        .upsert(
          {
            user_id: userId,
            dados: dadosMesclados,
            updated_at: new Date().toISOString()
          },
          {
            onConflict: "user_id"
          }
        );

    if (erroEnvio) {
      throw erroEnvio;
    }

    alert(
      "Backup enviado com sucesso!\n\n" +
      "Chaves locais enviadas: " + chavesLocais.length +
      "\nChaves exclusivas da nuvem preservadas: " +
      chavesExclusivasNuvem.length
    );

    console.log("Backup enviado para o Supabase.");
    console.log("Chaves locais:", chavesLocais);
    console.log(
      "Chaves preservadas da nuvem:",
      chavesExclusivasNuvem
    );

  } catch (erro) {
    console.error("Erro ao enviar backup:", erro);
    alert("Não foi possível enviar o backup. Confira o console.");
  }
}

window.enviarBackupParaNuvem = enviarBackupParaNuvem;
