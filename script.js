// ==========================================
// CONEXÃO COM O SUPABASE
// ==========================================
const supabaseClient = window.supabaseClient;

console.log("Supabase conec// ==========================================
// CONEXÃO COM O SUPABASE
// ==========================================
const supabaseClient = window.supabaseClient;

console.log("Supabase conectado:", !!supabaseClient);

// ==========================================
// AUTENTICAÇÃO — MINHA ROTINA
// ==========================================
  // Elementos da tela de login
  const telaAutenticacao = document.getElementById("telaAutenticacao");
  const formAutenticacao = document.getElementById("formAutenticacao");
  const authEmail = document.getElementById("authEmail");
  const authSenha = document.getElementById("authSenha");
  const btnEntrar = document.getElementById("btnEntrar");
  const btnCriarConta = document.getElementById("btnCriarConta");
  const mensagemAuth = document.getElementById("mensagemAuth");

  // Controle do modo de autenticação
  let modoCadastro = false;

// ==========================================
// ALTERNAR ENTRE LOGIN E CADASTRO
// ==========================================
btnCriarConta.addEventListener("click", () => {
  // Alterna entre login e cadastro
  modoCadastro = !modoCadastro;

  if (modoCadastro) {
    btnEntrar.textContent = "Criar minha conta";

    btnCriarConta.textContent = "Já tenho uma conta";

    authSenha.setAttribute(
      "autocomplete",
      "new-password"
    );

  } else {
    btnEntrar.textContent = "Entrar";

    btnCriarConta.textContent = "Criar conta";

    authSenha.setAttribute(
      "autocomplete",
      "current-password"
    );
  }

  mensagemAuth.textContent = "";
});

// ==========================================
// CADASTRO E LOGIN — SUPABASE
// ==========================================
formAutenticacao.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = authEmail.value.trim();
  const senha = authSenha.value;

  mensagemAuth.textContent = "";
  btnEntrar.disabled = true;

  const textoOriginal = btnEntrar.textContent;
  btnEntrar.textContent = "Aguarde...";

  try {
    if (modoCadastro) {
      // CADASTRAR NOVO USUÁRIO
      const { data, error } =
      await supabaseClient.auth.signUp({
        email: email,
        password: senha
      });

      if (error) throw error;

      if (data.session) {
        mensagemAuth.textContent = "Conta criada! Você já está conectado.";
      } else {
        mensagemAuth.textContent = "Cadastro recebido! Confira seu e-mail para confirmar a conta.";
      }
  } else {
      // ENTRAR EM UMA CONTA EXISTENTE
      const { error } =
      await supabaseClient.auth.signInWithPassword({
        email: email,
        password: senha
      });

      if (error) throw error;

      mensagemAuth.textContent = "Login realizado com sucesso!";
    }
  } catch (error) {
    console.error("Erro de autenticação:", error);

    mensagemAuth.textContent =
      "Não foi possível concluir a operação: " +
      error.message;
  } finally {
    btnEntrar.disabled = false;
    btnEntrar.textContent = textoOriginal;
  }
});

// ==========================================
// CONTROLE DE SESSÃO — SUPABASE
// ==========================================
const aplicativo = document.querySelector(".app");

// Exibe a tela correta conforme a sessão
function atualizarTelaAutenticacao(sessao) {
  const conectado = !!sessao?.user;

  const menuOpcoes = document.getElementById("menuOpcoesRotina");
  if (menuOpcoes) {
    menuOpcoes.hidden = !conectado;
  }

  if (conectado) {
    telaAutenticacao.hidden = true;
    aplicativo.hidden = false;
  } else {
    telaAutenticacao.hidden = false;
    aplicativo.hidden = true;
  }
}

// Verifica se já existe uma sessão salva
async function verificarSessao() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Erro ao verificar sessão:", error);
    return;
  }

  atualizarTelaAutenticacao(data.session);
}

// Acompanha login, logout e mudanças na sessão
supabaseClient.auth.onAuthStateChange(
  (evento, sessao) => {
    atualizarTelaAutenticacao(sessao);
  }
);

// Verificação inicial
verificarSessao();

// ==========================================
// SINCRONIZAÇÃO — ETAPA DE VERIFICAÇÃO
// ==========================================
async function verificarDadosParaSincronizacao() {
  // Confirma a identidade do usuário
  const { data: autenticacao, error: erroAuth } =
    await supabaseClient.auth.getUser();

  if (erroAuth || !autenticacao.user) {
    console.log("Nenhum usuário autenticado.");
    return;
  }

  // Consulta os dados desse usuário no Supabase
  const { data: registro, error: erroConsulta } =
    await supabaseClient
      .from("dados_usuario")
      .select("dados, updated_at")
      .eq("user_id", autenticacao.user.id)
      .maybeSingle();

  if (erroConsulta) {
    console.error("Erro ao consultar Supabase:", erroConsulta);
    return;
  }

  if (!registro) {
    console.log("Nenhum backup encontrado na nuvem.");
    return;
  }

  // Confere a estrutura dos dados recebidos
  const dadosNuvem = registro.dados;
  if (
    !dadosNuvem ||
    typeof dadosNuvem !== "object" ||
    Array.isArray(dadosNuvem)
  ) {
    console.error("Formato inesperado dos dados da nuvem.");
    return;
  }

  const chavesNuvem = Object.keys(dadosNuvem);

  console.log("☁️ Backup encontrado no Supabase!");
  console.log("Quantidade de chaves:", chavesNuvem.length);
  console.log("Chaves da nuvem:", chavesNuvem);
  console.log("Última atualização:", registro.updated_at);

  console.log(
    "Verificação concluída. Nenhum dado local foi alterado."
  );
}

// ==========================================
// TESTE TEMPORÁRIO DE LOGOUT
// ==========================================
window.sairDaConta = async function () {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    console.error("Erro ao sair da conta:", error);
    return;
  }

  console.log("Logout realizado com sucesso!");
};

// ==========================================
// CARREGAR HÁBITOS
// ==========================================
let habitos = JSON.parse(localStorage.getItem("habitos")) || [];

// ==========================================
// CARREGAR SONO
// ==========================================
let sono = JSON.parse(localStorage.getItem("sono")) || {};

// ==========================================
// CARREGAR ROTINA DA MANHÃ
// ==========================================
let rotinaManha = JSON.parse(localStorage.getItem("rotinaManha")) || {};

// ==========================================
// DATA DE HOJE
// ==========================================
const agora = new Date();

const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;

// ==========================================
// ELEMENTOS
// ==========================================
const lista = document.getElementById("listaHabitos");
const modal = document.getElementById("modal");
const input = document.getElementById("nomeHabito");
const categoria = document.getElementById("categoriaHabito");
const telaHoje = document.getElementById("telaHoje");
const telaHistorico = document.getElementById("telaHistorico");
const diasCalendario = document.getElementById("diasCalendario");
const detalhesDia = document.getElementById("detalhesDia");
const resumoHabitosDashboard = document.getElementById("resumoHabitosDashboard");
const resumoAlimentacaoDashboard = document.getElementById("resumoAlimentacaoDashboard");

// ==========================================
// SONO
// ==========================================
const horaDormiu = document.getElementById("horaDormiu");
const horaAcordou = document.getElementById("horaAcordou");
const resultadoSono = document.getElementById("resultadoSono");

console.log("SONO:", horaDormiu, horaAcordou, resultadoSono);

  // CALCULAR SONO
  function calcularSono() {
    console.log("CALCULANDO SONO");
  
    const inicio =
    horaDormiu.value;
    const fim =
    horaAcordou.value;
  
    if (!inicio || !fim) {
      resultadoSono.textContent =
        "⏱️ —";
      return;
    }
  
    let [horaInicio, minutoInicio] = inicio.split(":").map(Number);
    let [horaFim, minutoFim] = fim.split(":").map(Number);
    let minutosInicio = horaInicio * 60 + minutoInicio;
    let minutosFim = horaFim * 60 + minutoFim;
  
    // Se acordou no dia seguinte
    if (minutosFim <= minutosInicio) {
      minutosFim += 24 * 60;
    }
  
    const duracao = minutosFim - minutosInicio;
    const horas = Math.floor(duracao / 60);
    const minutos = duracao % 60;
  
    // SALVAR SONO
    sono[hoje] = {
      dormiu: inicio,
      acordou: fim,
      duracao: duracao
    };
    
    localStorage.setItem("sono",JSON.stringify(sono));
  
    console.log("Sono salvo:", sono[hoje]);
  
    resultadoSono.textContent =
    `⏱️ ${horas}h ${minutos}min`;
  
    const metaSono = 8 * 60;
    const minutosDormidos = duracao;
  
    if (minutosDormidos >= metaSono) {  
      resultadoSono.textContent +=
        " — ✅ Meta atingida";
    } else {
      const faltam = metaSono - minutosDormidos;
      const horasFaltam = Math.floor(faltam / 60);
      const minutosFaltam = faltam % 60;
  
      resultadoSono.textContent += ` — ⚠️ Faltam ${horasFaltam}h ${minutosFaltam}min`;
    }
  
  }
  
  horaDormiu.addEventListener(
    "change",
    calcularSono
  );
  
  horaAcordou.addEventListener(
    "change",
    calcularSono
  );
  
  // CARREGAR SONO DE HOJE
  const sonoHoje = sono[hoje];
  
  if (sonoHoje) {
    horaDormiu.value = sonoHoje.dormiu;
    horaAcordou.value = sonoHoje.acordou;
    calcularSono();
  }

// ==========================================
// ROTINA DA MANHÃ
// ==========================================
const blocoHigieneManha = document.getElementById("blocoHigieneManha");
const abrirHigieneManha = document.getElementById("abrirHigieneManha");
const modalHigieneManha = document.getElementById("modalHigieneManha");
const fecharHigieneManha = document.getElementById("fecharHigieneManha");

// ==========================================
// BOTÃO ABRIR HIGIENE MANHÃ
// ==========================================
abrirHigieneManha.addEventListener(
  "click",
  () => {
    modalHigieneManha.classList.add(
      "ativo"
    );
  }
);

// ==========================================
// BOTÃO FECHAR HIGIENE MANHÃ
// ==========================================
fecharHigieneManha.addEventListener(
  "click",
  () => {
    modalHigieneManha.classList.remove(
      "ativo"
    );
  }
);

// ==========================================
// CHECKLIST DA ROTINA DA MANHÃ
// ==========================================
const itensHigiene =
  document.querySelectorAll(
    ".itemHigiene"
  );

const progressoHigieneManha =
  document.getElementById(
    "progressoHigieneManha"
  );

const resumoHigieneManha =
  document.getElementById(
    "abrirHigieneManha"
  );

// ==========================================
// CONTADOR
// ==========================================
function atualizarProgressoHigiene() {
  const concluidos =
    document.querySelectorAll(
      ".itemHigiene:checked"
    ).length;

  const total =
    itensHigiene.length;

  const porcentagem =
    (concluidos / total) * 100;
  
  if (porcentagem >= 60) {
    progressoHigieneManha.textContent =
      `${concluidos}/${total} concluídos ✅`;
  } else {
    progressoHigieneManha.textContent =
      `${concluidos}/${total} concluídos`;
  }
  
  if (porcentagem >= 60) {
    resumoHigieneManha.textContent =
      `${concluidos}/${total} concluídos ✅`;
  } else {
    resumoHigieneManha.textContent =
      `${concluidos}/${total} concluídos`;
  }
  
  // SALVAR ROTINA DO DIA
  rotinaManha[hoje] =
    {};
  
  itensHigiene.forEach(
    (item) => {
      rotinaManha[hoje][
          item.dataset.item
      ] = item.checked;
    }
  );
  
  localStorage.setItem(
    "rotinaManha",
    JSON.stringify(rotinaManha)
  );
}

// ==========================================
// CHECKBOX ATUALIZAR
// ==========================================
itensHigiene.forEach(
  (item) => {
    item.addEventListener(
        "change",
        atualizarProgressoHigiene
    );
  }
);

// ==========================================
// ATUALIZAR ALIMENTAÇÃO NA ROTINA
// ==========================================
  function atualizarAlimentacaoRotina() {
    const alimentacao =
      JSON.parse(
        localStorage.getItem("alimentacao") || "{}"
      );
  
    const refeicoesHoje =
      alimentacao[hoje] || {};
  
    const refeicoes = {
      cafe: statusCafeRotina,
      lanche: statusLancheManhaRotina,
      almoco: statusAlmocoRotina,
      pre_treino: statusPreTreinoRotina,
      jantar: statusJantarRotina,
      ceia: statusCeiaRotina
    };
  
    Object.keys(refeicoes).forEach((refeicao) => {
      const alimentos = refeicoesHoje[refeicao];
      const elemento = refeicoes[refeicao];
  
      if (!elemento) return;
  
      if (
        Array.isArray(alimentos) &&
        alimentos.length > 0
      ) {
        elemento.textContent = `✓ ${alimentos.length}`;
      } else {
        elemento.textContent = "—";
      }
    });
  }
  
  // ELEMENTOS DO RESUMO DE ALIMENTAÇÃO NA ROTINA
  const statusCafeRotina = document.getElementById("statusCafeRotina");
  const statusLancheManhaRotina = document.getElementById("statusLancheManhaRotina");
  const statusAlmocoRotina = document.getElementById("statusAlmocoRotina");
  const statusPreTreinoRotina = document.getElementById("statusPreTreinoRotina");
  const statusJantarRotina = document.getElementById("statusJantarRotina");
  const statusCeiaRotina = document.getElementById("statusCeiaRotina");
  
  atualizarAlimentacaoRotina();

// ==========================================
// CARREGAR ROTINA DA MANHÃ DE HOJE
// ==========================================
const rotinaManhaHoje = rotinaManha[hoje];

if (rotinaManhaHoje) {
  itensHigiene.forEach(
    (item) => {
      item.checked =
        rotinaManhaHoje[
          item.dataset.item
        ] === true;
    }
  );

  atualizarProgressoHigiene();
}

// ==========================================
// VARIÁVEL DE EDIÇÃO
// ==========================================
let habitoEditando = null;

// ==========================================
// DATA DE HOJE
// ==========================================
function dataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// ==========================================
// CRIAR DATA
// ==========================================
function criarData(ano, mes, dia) {
  return `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

// ==========================================
// SALVAR
// ==========================================
function salvarHabitos() {
  localStorage.setItem(
    "habitos",
    JSON.stringify(habitos)
  );
}

// ==========================================
// SISTEMA DE DIAS
// ==========================================
let dias = JSON.parse(localStorage.getItem("dias")) || [];

// ==========================================
// SALVAR DIAS
// ==========================================
function salvarDias() {
  localStorage.setItem(
    "dias",
    JSON.stringify(dias)
  );
}

// ==========================================
// OBTER DIA
// ==========================================
function obterDia(data) {
  let dia =
    dias.find(
      item => item.data === data
    );

  if (!dia) {
    dia = {
      data: data,
      manha: {},
      tarde: {},
      noite: {}
    };

    dias.push(dia);

    salvarDias();
  }

  return dia;

}

// Cria o registro do dia atual
obterDia(dataHoje());

// ==========================================
// RESUMO DE HÁBITOS DO DIA
// ==========================================
function obterHabitosDoDia(data) {

  console.log("OBTER HÁBITOS FOI EXECUTADA");
  console.log("Data recebida:", data);
  console.log("Hábitos existentes:", habitos);

  // aqui vamos consultar "habitos"
  const habitosDoDia =
        habitos.filter(
            habito =>
                !habito.arquivado
        );

    const total =
        habitosDoDia.length;

    const concluidos =
        habitosDoDia.filter(
            habito =>
                habito.conclucoes &&
                habito.conclucoes[data]
        ).length;

    const percentual =
        total === 0
            ? 0
            : Math.round(
                (concluidos / total) * 100
            );

    return {

        total: total,

        concluidos: concluidos,

        percentual: percentual,

        lista: habitosDoDia

    };

}

// ==========================================
// RESUMO DE ALIMENTAÇÃO DO DIA
// ==========================================
function obterAlimentacaoDoDia(data) {
    const alimentacao =
        JSON.parse(
            localStorage.getItem("alimentacao")
        ) || {};

    const refeicoesHoje =
        alimentacao[data] || {};

    const refeicoesRegistradas =
        Object.keys(refeicoesHoje).filter(
            refeicao =>
                Array.isArray(refeicoesHoje[refeicao]) &&
                refeicoesHoje[refeicao].length > 0
        );

    const totalRefeicoes =
        refeicoesRegistradas.length;

    const totalItens =
        refeicoesRegistradas.reduce(
            (total, refeicao) =>
                total + refeicoesHoje[refeicao].length,
            0
        );

    return {
        registrada:
            totalRefeicoes > 0,

        refeicoes:
            totalRefeicoes,

        itens:
            totalItens,

        dados:
            refeicoesHoje
    };
}

// ==========================================
// RESUMO DE TREINO DO DIA
// ==========================================
function obterTreinoDoDia(data) {
    const treinoDoDia =
        treinos.find(
            item => item.data === data
        );

    if (!treinoDoDia) {

        return {
            registrado: false,
            dados: null
        };

    }

    return {
        registrado: true,
        dados: treinoDoDia
    };

}

// ==========================================
// RESUMO DE ESTUDOS DO DIA
// ==========================================
function obterEstudosDoDia(data) {
    const estudosDoDia =
        estudos.find(
            item => item.data === data
        );

    if (!estudosDoDia) {

        return {
            registrado: false,
            dados: null
        };

    }

    return {
        registrado: true,
        dados: estudosDoDia
    };

}

// ==========================================
// RESUMO DE TRABALHO DO DIA
// ==========================================
function obterTrabalhoDoDia(data) {
    const trabalhosDoDia =
        trabalhos.filter(
            trabalho =>
                trabalho.data === data
        );

    return {

        registrado:
            trabalhosDoDia.length > 0,

        total:
            trabalhosDoDia.length,

        lista:
            trabalhosDoDia

    };

}

// ==========================================
// RESUMO DE FINANÇAS DO DIA
// ==========================================
function obterFinancasDoDia(data) {
    const transacoesDoDia =
        transacoes.filter(
            transacao =>
                transacao.data === data
        );

    const entradas =
        transacoesDoDia
            .filter(
                transacao =>
                    transacao.tipo === "entrada"
            )
            .reduce(
                (total, transacao) =>
                    total + Number(transacao.valor || 0),
                0
            );

    const saidas =
        transacoesDoDia
            .filter(
                transacao =>
                    transacao.tipo === "saida"
            )
            .reduce(
                (total, transacao) =>
                    total + Number(transacao.valor || 0),
                0
            );

    const saldo =
        entradas - saidas;

    return {

        registrado:
            transacoesDoDia.length > 0,

        total:
            transacoesDoDia.length,

        entradas:
            entradas,

        saidas:
            saidas,

        saldo:
            saldo,

        lista:
            transacoesDoDia

    };

}

// ==========================================
// RESUMO DE TEMPO DE TELA DO DIA
// ==========================================
function obterTempoDeTelaDoDia(data) {
    const dia =
        obterDia(data);

    const tempoDeTela =
        dia.tempoDeTela;

    if (!tempoDeTela) {

        return {
            registrado: false,
            dados: null
        };

    }

    return {
        registrado: true,
        dados: tempoDeTela
    };

}

// ==========================================
// RESUMO COMPLETO DO DIA
// ==========================================
function obterResumoDoDia(data) {
    return {

        data: data,

        habitos:
            obterHabitosDoDia(data),

        alimentacao:
            obterAlimentacaoDoDia(data),

        treino:
            obterTreinoDoDia(data),

        estudos:
            obterEstudosDoDia(data),

        trabalho:
            obterTrabalhoDoDia(data),

        financas:
            obterFinancasDoDia(data),

        tempoDeTela:
            obterTempoDeTelaDoDia(data)

    };

}

// ==========================================
// DASHBOARD — RESUMO DE HÁBITOS
// ==========================================
function atualizarHabitosDashboard() {

    const resumo =
        obterHabitosDoDia(dataHoje());

    resumoHabitosDashboard.innerHTML = `

        <strong>
            ${resumo.concluidos} de ${resumo.total} concluídos
        </strong>

        <p>
            ${resumo.percentual}%
        </p>

    `;

}

atualizarHabitosDashboard();

// ==========================================
// DASHBOARD — RESUMO DE ALIMENTAÇÃO
// ==========================================
function atualizarAlimentacaoDashboard() {

    const resumo =
        obterAlimentacaoDoDia(dataHoje());

    if (!resumo.registrada) {

        resumoAlimentacaoDashboard.innerHTML = `
            <p>Nenhuma alimentação registrada hoje.</p>
        `;

        return;

    }

    resumoAlimentacaoDashboard.innerHTML = `
        <strong>
            ${resumo.refeicoes} refeições registradas
        </strong>

        <p>
            ${resumo.itens} itens registrados
        </p>
    `;

}

atualizarAlimentacaoDashboard();


// ==========================================
// MOSTRAR DATA ATUAL
// ==========================================
function mostrarData() {

    const hoje =
        new Date();

    document.getElementById(
        "dataAtual"
    ).textContent =

        hoje.toLocaleDateString(
            "pt-BR",
            {
                weekday: "long",
                day: "numeric",
                month: "long"
            }
        );

}

// ==========================================
// CALCULAR SEQUÊNCIA ATUAL
// ==========================================
function calcularSequenciaAtual(habito) {
    if (
        !habito.conclucoes ||
        Object.keys(habito.conclucoes).length === 0
    ) {

        return 0;

    }


    let sequencia = 0;

    const data =
        new Date();


    while (true) {

        const ano =
            data.getFullYear();

        const mes =
            String(data.getMonth() + 1)
            .padStart(2, "0");

        const dia =
            String(data.getDate())
            .padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        if (
            habito.conclucoes[dataFormatada]
        ) {

            sequencia++;

            data.setDate(
                data.getDate() - 1
            );

        } else {

            break;

        }

    }


    return sequencia;

}

// ==========================================
// CALCULAR MAIOR SEQUÊNCIA
// ==========================================
function calcularMaiorSequencia(habito) {
    if (
        !habito.conclucoes
    ) {

        return 0;

    }


    const datas =
        Object.keys(
            habito.conclucoes
        )
        .filter(
            data =>
                habito.conclucoes[data]
        )
        .sort();


    if (datas.length === 0) {

        return 0;

    }


    let maior = 1;

    let atual = 1;


    for (
        let i = 1;
        i < datas.length;
        i++
    ) {

        const anterior =
            new Date(
                datas[i - 1]
            );

        const atualData =
            new Date(
                datas[i]
            );


        const diferenca =
            (
                atualData -
                anterior
            ) /
            (
                1000 *
                60 *
                60 *
                24
            );


        if (diferenca === 1) {

            atual++;

            if (atual > maior) {

                maior = atual;

            }

        } else {

            atual = 1;

        }

    }


    return maior;

}

// ==========================================
// DASHBOARD
// ==========================================
function atualizarDashboard() {
    atualizarSequenciaGeral();
    atualizarRecordeGeral();
    atualizarDiasCumpridos();
    atualizarAproveitamento();
}

// ==========================================
// SEQUÊNCIA GERAL
// ==========================================
function atualizarSequenciaGeral() {
    if (habitos.length === 0) {

        document.getElementById(
            "sequenciaGeral"
        ).textContent = 0;

        return;

    }


    let sequencia = 0;

    let data =
        new Date();


    while (true) {

        const ano =
            data.getFullYear();

        const mes =
            String(
                data.getMonth() + 1
            ).padStart(2, "0");

        const dia =
            String(
                data.getDate()
            ).padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        const algumHabito =
            habitos.some(
                habito =>
                    habito.conclucoes &&
                    habito.conclucoes[dataFormatada]
            );


        if (!algumHabito) {

            break;

        }


        sequencia++;


        data.setDate(
            data.getDate() - 1
        );

    }


    document.getElementById(
        "sequenciaGeral"
    ).textContent =
        sequencia;

}

// ==========================================
// RECORDE GERAL
// ==========================================
function atualizarRecordeGeral() {
    let datas = new Set();

    habitos.forEach(
        habito => {
            if (!habito.conclucoes) {
                return;
            }

            Object.keys(
                habito.conclucoes
            ).forEach(
                data => {
                    if (
                        habito.conclucoes[data]
                    ) {
                        datas.add(data);
                    }
                }
            );
        }
    );

    const lista = Array.from(datas).sort();

    if (lista.length === 0) {
        document.getElementById(
            "recordeGeral"
        ).textContent = 0;
        return;
    }

    let maior = 1;
    let atual = 1;

    for (
        let i = 1;
        i < lista.length;
        i++
    ) {
        const anterior = new Date(lista[i - 1]);

        const atualData =new Date(lista[i]);

        const diferenca =(atualData - anterior) /
        (
          1000 *
          60 *
          60 *
          24
        );

        if (diferenca === 1) {
          atual++;
          maior =
            Math.max(
              maior,
              atual
            );
        } else {
            atual = 1;
        }
    }

    document.getElementById(
        "recordeGeral"
    ).textContent =
        maior;

}


// ==========================================
// DIAS CUMPRIDOS
// ==========================================

function atualizarDiasCumpridos() {

    const datas = new Set();


    habitos.forEach(
        habito => {

            if (!habito.conclucoes) {

                return;

            }


            Object.keys(
                habito.conclucoes
            ).forEach(
                data => {

                    if (
                        habito.conclucoes[data]
                    ) {

                        datas.add(data);

                    }

                }
            );

        }
    );


    document.getElementById(
        "diasCumpridos"
    ).textContent =
        datas.size;

}

// ==========================================
// APROVEITAMENTO
// ==========================================
function atualizarAproveitamento() {
    if (habitos.length === 0) {

        document.getElementById(
            "aproveitamento"
        ).textContent = "0%";

        return;

    }


    const hoje =
        new Date();


    let totalPossivel = 0;

    let totalConcluido = 0;


    // Últimos 30 dias

    for (
        let i = 0;
        i < 30;
        i++
    ) {

        const data =
            new Date(hoje);


        data.setDate(
            hoje.getDate() - i
        );


        const ano =
            data.getFullYear();

        const mes =
            String(
                data.getMonth() + 1
            ).padStart(2, "0");

        const dia =
            String(
                data.getDate()
            ).padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        habitos.forEach(
            habito => {

                totalPossivel++;


                if (
                    habito.conclucoes &&
                    habito.conclucoes[
                        dataFormatada
                    ]
                ) {

                    totalConcluido++;

                }

            }
        );

    }


    const porcentagem =
        totalPossivel === 0
            ? 0
            : Math.round(
                (
                    totalConcluido /
                    totalPossivel
                ) * 100
            );


    document.getElementById(
        "aproveitamento"
    ).textContent =
        `${porcentagem}%`;

}

// ==========================================
// SEMANA ATUAL
// ==========================================
function atualizarSemana() {
    const container =
        document.getElementById(
            "semanaAtual"
        );


    container.innerHTML = "";


    const hoje =
        new Date();


    const domingo =
        new Date(hoje);


    domingo.setDate(
        hoje.getDate() -
        hoje.getDay()
    );


    const nomes =
        [
            "Dom",
            "Seg",
            "Ter",
            "Qua",
            "Qui",
            "Sex",
            "Sáb"
        ];


    let diasConcluidos = 0;


    for (
        let i = 0;
        i < 7;
        i++
    ) {

        const data =
            new Date(domingo);


        data.setDate(
            domingo.getDate() + i
        );


        const ano =
            data.getFullYear();

        const mes =
            String(
                data.getMonth() + 1
            ).padStart(2, "0");

        const dia =
            String(
                data.getDate()
            ).padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        const algumHabito =
            habitos.some(
                habito =>
                    habito.conclucoes &&
                    habito.conclucoes[
                        dataFormatada
                    ]
            );


        const elemento =
            document.createElement("div");


        elemento.className =
            "dia-semana-dashboard";


        if (algumHabito) {

            elemento.classList.add(
                "concluido"
            );

            diasConcluidos++;

        }


        if (
            dataFormatada === dataHoje()
        ) {

            elemento.classList.add(
                "hoje"
            );

        }


        elemento.innerHTML = `

            ${nomes[i]}

            <span class="numero">
                ${dia}
            </span>

        `;


        container.appendChild(
            elemento
        );

    }


    const percentual =
        Math.round(
            (
                diasConcluidos / 7
            ) * 100
        );


    document.getElementById(
        "progressoSemana"
    ).textContent =
        `${percentual}% da semana`;

}

// ==========================================
// NAVEGAÇÃO — INÍCIO
// ==========================================
  // ATIVA O BOTÃO SELECIONADO
  document.querySelectorAll(
      ".item-navegacao"
  ).forEach(
    botao => {
      botao.addEventListener(
        "click",
        () => {
          document.querySelectorAll(
              ".item-navegacao"
          ).forEach(
            item => {
              item.classList.remove(
                "ativo"
              );
            }
          );

          botao.classList.add(
            "ativo"
          );
        }
      );
    }
  );
  
  // DEFINE AS TELAS DOS MÓDULOS
  const telasModulos = {
      inicio: document.getElementById("telaInicio"),
      habitos: document.getElementById("telaHabitos"),
      alimentacao: document.getElementById("telaAlimentacao"),
      financas: document.getElementById("telaFinancas"),
      treino: document.getElementById("telaTreino"),
      estudos: document.getElementById("telaEstudos"),
      trabalho: document.getElementById("telaTrabalho"),
      metas: document.getElementById("telaMetas"),
      saudeMental: document.getElementById("telaSaudeMental"),
      leitura: document.getElementById("telaLeitura")
  };
  
  // ESCONDE TODOS OS MÓDULOS
  Object.values(
      telasModulos
  ).forEach(
      modulo => {
          modulo.style.display = "none";
      }
  );
  
  // ABRE O DASHBOARD AO INICIAR
  telasModulos.inicio.style.display = "block";
  
  // ELEMENTOS DO MENU
  const btnMenu = document.getElementById("btnMenu");
  const menuModulos = document.getElementById("menuModulos");
  
  // TROCA ENTRE OS MÓDULOS
  document.querySelectorAll(
    ".item-navegacao"
  ).forEach(
    botao => {
      botao.addEventListener(
        "click",
        () => {
          const tela =
            botao.dataset.tela;
          Object.values(
            telasModulos
          ).forEach(
            modulo => {
              modulo.style.display = "none";
            }
          );

          telasModulos[tela].style.display = "block";

          // Fecha o menu lateral
          menuModulos.classList.remove("aberto");

          // Esconde o conteúdo exclusivo do Dashboard
          document.getElementById(
            "cabecalhoDashboard"
          ).style.display = "none";

          // Esconde somente o texto DASHBOARD
          document.getElementById(
            "tituloDashboard"
          ).style.display = "none";
        }
      );
    }
  );
  
  btnMenu.addEventListener("click", () => {
    menuModulos.classList.add("aberto");
  });
  
  const btnVoltarMenu = document.getElementById("btnVoltarMenu");
  
  btnVoltarMenu.addEventListener("click", () => {
    menuModulos.classList.remove("aberto");
  });
  
  document.addEventListener("click", (evento) => {
    const clicouDentroDoMenu = menuModulos.contains(evento.target);
    const clicouNoBotaoMenu = btnMenu.contains(evento.target);

    if (
      menuModulos.classList.contains("aberto") &&
      !clicouDentroDoMenu &&
      !clicouNoBotaoMenu
    ) {
      menuModulos.classList.remove("aberto");
    }
  });

// ==========================================
// GESTO DE ARRASTAR — MENU LATERAL
// ==========================================
let inicioToqueX = 0;
let inicioToqueY = 0;

const distanciaMinimaMenu = 60;

document.addEventListener("touchstart", (evento) => {
  const toque = evento.touches[0];

  inicioToqueX = toque.clientX;
  inicioToqueY = toque.clientY;
});


document.addEventListener("touchend", (evento) => {
  const toque = evento.changedTouches[0];

  const fimToqueX = toque.clientX;
  const fimToqueY = toque.clientY;

  const deslocamentoX = fimToqueX - inicioToqueX;

  const deslocamentoY = fimToqueY - inicioToqueY;


  // Ignora movimentos principalmente verticais
  if (
    Math.abs(deslocamentoX) <
    Math.abs(deslocamentoY)
  ) {
    return;
  }

  // ABRIR MENU
  if (
    deslocamentoX >= distanciaMinimaMenu &&
    inicioToqueX <= 40
  ) {
    menuModulos.classList.add("aberto");
  }

  // FECHAR MENU
  if (
    deslocamentoX <= -distanciaMinimaMenu &&
    menuModulos.classList.contains("aberto")
  ) {
    menuModulos.classList.remove("aberto");
  }
});

const btnDashboard = document.getElementById("btnDashboard");

btnDashboard.addEventListener("click", () => {
  Object.values(telasModulos).forEach(modulo => {
    modulo.style.display = "none";
  });

  telasModulos.inicio.style.display = "block";

  document.getElementById("cabecalhoDashboard").style.display = "block";
  document.getElementById("tituloDashboard").style.display = "inline";

  menuModulos.classList.remove("aberto");

  atualizarAlimentacaoDashboard();
});

// ==========================================
// DASHBOARD
// ==========================================
function atualizarInicio() {
  let maiorSequencia = 0;
  habitos.forEach(
    habito => {
      const sequencia =
        calcularSequenciaAtual(habito);
      if (sequencia > maiorSequencia) {
        maiorSequencia = sequencia;
      }
    }
  );

  document.getElementById(
    "inicioSequencia"
  ).textContent = maiorSequencia;
}

function atualizarHabitosInicio() {
  const container =
  document.getElementById(
    "inicioHabitos"
  );

  container.innerHTML = "";

  habitos.forEach(
    habito => {
      if (habito.arquivado) {
        return;
      }

      const concluido =
      habito.conclucoes &&
      habito.conclucoes[dataHoje()];

      const item = document.createElement("div");

      item.className = "habito-inicio";

      if (concluido) {
        item.classList.add(
          "concluido"
        );
      }

      item.innerHTML = `
        <span class="check-inicio">
          ${concluido ? "✓" : "○"}
        </span>
    
        <div class="conteudo-inicio">
          <span class="nome-inicio">
            ${habito.nome}
          </span>
  
          <span class="categoria-inicio">
            ${habito.categoria}
          </span>
        </div>
      `;

      container.appendChild(item);
    }
  );
}

document.querySelectorAll(
  ".card-modulo-inicio"
).forEach(
  card => {
    card.addEventListener(
      "click",
      () => {
        const modulo = card.dataset.modulo;

        const botao =
        document.querySelector(
          `.item-navegacao[data-tela="${modulo}"]`
        );

        if (botao) {
          botao.click();
        }
      }
    );
  }
);

// ==========================================
// MÓDULO DE HÁBITOS
// ==========================================
  // RENDERIZAR HÁBITOS DE HOJE
  function renderizar() {
      lista.innerHTML = "";
  
      const hoje =
          dataHoje();
  
      habitos.forEach(
          (habito, index) => {
  
              if (habito.arquivado) {
                  return;
              }
  
              const concluidoHoje =
                  habito.conclucoes &&
                  habito.conclucoes[hoje];
  
  
              const div =
                  document.createElement("div");
  
  
              div.className =
                  "habito";
  
  
              if (concluidoHoje) {
  
                  div.classList.add(
                      "completed"
                  );
  
              }
  
              const sequenciaAtual =
                calcularSequenciaAtual(habito);
  
              const maiorSequencia =
                calcularMaiorSequencia(habito);
  
  
              div.innerHTML = `
                  <button
                      class="check ${
                          concluidoHoje
                              ? "completed"
                              : ""
                      }">
                  </button>
              
                  <div class="conteudo-habito">
              
                      <div class="nome">
                          ${habito.nome}
                      
                          <div class="categoria">
                              ${habito.categoria}
                          </div>
                      </div>
              
                      <div class="estatisticas-habito">
              
                          <span class="estatistica">
                              🔥 ${sequenciaAtual} dia${
                                  sequenciaAtual !== 1
                                      ? "s"
                                      : ""
                              }
                          </span>
              
                          <span class="estatistica">
                              🏆 ${maiorSequencia} dia${
                                  maiorSequencia !== 1
                                      ? "s"
                                      : ""
                              }
                          </span>
              
                      </div>
              
                  </div>
              
                  <div class="acoes-habito">
  
                      <button class="subir-habito">
                          ↑
                      </button>
                  
                      <button class="descer-habito">
                          ↓
                      </button>
  
                      <button class="editar-habito">
                          ✏️
                      </button>
                  
                      <button class="arquivar-habito">
                          📦
                      </button>
                  
                      <button class="excluir-habito">
                          🗑️
                      </button>
                  
                  </div>
              `;
  
              div.querySelector(
                  ".check"
              ).addEventListener(
                  "click",
                  () => {
  
                      if (!habito.conclucoes) {
  
                          habito.conclucoes = {};
  
                      }
  
  
                      if (
                          habito.conclucoes[hoje]
                      ) {
  
                          delete habito.conclucoes[hoje];
  
                      } else {
  
                          habito.conclucoes[hoje] =
                              true;
  
                      }
  
  
                      salvarHabitos();
  
                      renderizar();
  
                  }
              );
  
            // EDITAR HÁBITO
            div.querySelector(
                ".editar-habito"
            ).addEventListener(
                "click",
                () => {
            
                    habitoEditando = habito;
            
                    input.value =
                        habito.nome || "";
            
                    categoria.value =
                        habito.categoria || "Pessoal";
            
                    document.getElementById(
                        "tituloModal"
                    ).textContent =
                        "Editar hábito";
            
                    modal.classList.add(
                        "ativo"
                    );
            
                }
            );
  
            // ARQUIVAR HÁBITO
            div.querySelector(
                ".arquivar-habito"
            ).addEventListener(
                "click",
                () => {
            
                    habito.arquivado = true;
            
                    salvarHabitos();
            
                    renderizar();
            
                }
            );
  
            // EXCLUIR HÁBITO
            div.querySelector(
                ".excluir-habito"
            ).addEventListener(
                "click",
                () => {
            
                    const confirmar =
                        confirm(
                            `Tem certeza que deseja excluir "${habito.nome}"?`
                        );
            
                    if (!confirmar) {
                        return;
                    }
            
                    habitos =
                        habitos.filter(
                            item =>
                                item.id !== habito.id
                        );
            
                    salvarHabitos();
            
                    renderizar();
            
                    renderizarCalendario();
            
                }
            );
  
            div.querySelector(
                ".subir-habito"
            ).addEventListener(
                "click",
                () => {
            
                    const indice =
                        habitos.indexOf(habito);
            
                    if (indice > 0) {
            
                        [
                            habitos[indice - 1],
                            habitos[indice]
                        ] = [
                            habitos[indice],
                            habitos[indice - 1]
                        ];
            
                        salvarHabitos();
            
                        renderizar();
            
                    }
            
                }
            );
  
            div.querySelector(
                ".descer-habito"
            ).addEventListener(
                "click",
                () => {
            
                    const indice =
                        habitos.indexOf(habito);
            
                    if (
                        indice <
                        habitos.length - 1
                    ) {
            
                        [
                            habitos[indice],
                            habitos[indice + 1]
                        ] = [
                            habitos[indice + 1],
                            habitos[indice]
                        ];
            
                        salvarHabitos();
            
                        renderizar();
            
                    }
            
                }
            );   
                
                  lista.appendChild(div);
      
              }
          );
  
      atualizarDashboard();
      
      atualizarTreinoHoje();
  
  }
  
  // ==========================================
  // PROGRESSO
  // ==========================================
  function atualizarProgresso() {
    const hoje = dataHoje();
  
    const total = habitos.length;
  
    const concluidos =
    habitos.filter(
      habito =>
      habito.conclucoes &&
      habito.conclucoes[hoje]
    ).length;
  
    const porcentagem =
    total === 0
    ? 0
    : Math.round(
      (concluidos / total) * 100
    );
  
    document.getElementById(
      "progressText"
    ).textContent =
    `${porcentagem}%`;
  
    document.getElementById(
      "inicioProgresso"
    ).textContent =
    `${porcentagem}%`;
  
    document.getElementById(
      "progressBar"
    ).style.width =
    `${porcentagem}%`;
  }
  
  // ==========================================
  // VARIÁVEL DO MÊS
  // ==========================================
  let mesVisualizado =
      new Date(
          new Date().getFullYear(),
          new Date().getMonth(),
          1
      );
  
  
  // ==========================================
  // DIA SELECIONADO
  // ==========================================
  
  let diaSelecionado =
      dataHoje();
  
  
  // ==========================================
  // RENDERIZAR CALENDÁRIO
  // ==========================================
  
  function renderizarCalendario() {
  
      diasCalendario.innerHTML = "";
  
  
      const ano =
          mesVisualizado.getFullYear();
  
      const mes =
          mesVisualizado.getMonth();
  
  
      const nomeMes =
          mesVisualizado.toLocaleDateString(
              "pt-BR",
              {
                  month: "long",
                  year: "numeric"
              }
          );
  
  
      document.getElementById(
          "mesAtual"
      ).textContent =
          nomeMes;
  
  
      // Primeiro dia do mês
  
      const primeiroDia =
          new Date(
              ano,
              mes,
              1
          ).getDay();
  
  
      // Último dia do mês
  
      const ultimoDia =
          new Date(
              ano,
              mes + 1,
              0
          ).getDate();
  
  
      // Espaços antes do primeiro dia
  
      for (
          let i = 0;
          i < primeiroDia;
          i++
      ) {
  
          const vazio =
              document.createElement("div");
  
          vazio.className =
              "dia vazio";
  
          diasCalendario.appendChild(
              vazio
          );
  
      }
  
  
      // Dias do mês
  
      for (
          let dia = 1;
          dia <= ultimoDia;
          dia++
      ) {
  
          const data =
              criarData(
                  ano,
                  mes,
                  dia
              );
  
  
          const elemento =
              document.createElement("div");
  
  
          elemento.className =
              "dia";
  
  
          elemento.textContent =
              dia;
  
  
          // ==================================
          // VERIFICAR HÁBITOS DO DIA
          // ==================================
  
          const quantidade =
              habitos.filter(
                  habito =>
                      habito.conclucoes &&
                      habito.conclucoes[data]
              ).length;
  
  
          if (quantidade > 0) {
  
              elemento.classList.add(
                  "com-habitos"
              );
  
          }
  
  
          // ==================================
          // HOJE
          // ==================================
  
          if (data === dataHoje()) {
  
              elemento.classList.add(
                  "hoje"
              );
  
          }
  
  
          // ==================================
          // SELECIONADO
          // ==================================
  
          if (data === diaSelecionado) {
  
              elemento.classList.add(
                  "selecionado"
              );
  
          }
  
  
          // ==================================
          // CLICAR NO DIA
          // ==================================
  
          elemento.addEventListener(
              "click",
              () => {
  
                  diaSelecionado =
                      data;
  
                  renderizarCalendario();
  
                  mostrarDetalhesDia();
  
              }
          );
  
  
          diasCalendario.appendChild(
              elemento
          );
  
      }
  
  
      mostrarDetalhesDia();
  
  }
  
  
  // ==========================================
  // DETALHES DO DIA
  // ==========================================
  
  function mostrarDetalhesDia() {
  
      detalhesDia.innerHTML = "";
  
  
      const data =
          diaSelecionado;
  
  
      const [ano, mes, dia] =
          data.split("-");
  
  
      const dataFormatada =
          new Date(
              Number(ano),
              Number(mes) - 1,
              Number(dia)
          ).toLocaleDateString(
              "pt-BR",
              {
                  weekday: "long",
                  day: "numeric",
                  month: "long"
              }
          );
  
  
      const titulo =
          document.createElement("h3");
  
  
      titulo.textContent =
          dataFormatada;
  
  
      detalhesDia.appendChild(
          titulo
      );
  
  
      // ==================================
      // HÁBITOS CONCLUÍDOS
      // ==================================
  
      const concluidos =
          habitos.filter(
              habito =>
                  habito.conclucoes &&
                  habito.conclucoes[data]
          );
  
  
      // ==================================
      // NENHUM
      // ==================================
  
      if (concluidos.length === 0) {
  
          const mensagem =
              document.createElement("p");
  
  
          mensagem.className =
              "sem-habitos";
  
  
          mensagem.textContent =
              "Nenhum hábito concluído neste dia.";
  
  
          detalhesDia.appendChild(
              mensagem
          );
  
  
          return;
  
      }
  
  
      // ==================================
      // LISTA
      // ==================================
  
      concluidos.forEach(
          habito => {
  
              const div =
                  document.createElement("div");
  
  
              div.className =
                  "habito-historico concluido";
  
  
              div.textContent =
                  `✓ ${habito.nome}`;
  
  
              detalhesDia.appendChild(
                  div
              );
  
          }
      );
  
  }
  
  
  // ==========================================
  // MUDAR MÊS - ANTERIOR
  // ==========================================
  
  document.getElementById(
      "mesAnterior"
  ).addEventListener(
      "click",
      () => {
  
          mesVisualizado =
              new Date(
                  mesVisualizado.getFullYear(),
                  mesVisualizado.getMonth() - 1,
                  1
              );
  
  
          renderizarCalendario();
  
      }
  );
  
  
  // ==========================================
  // MUDAR MÊS - PRÓXIMO
  // ==========================================
  
  document.getElementById(
      "mesProximo"
  ).addEventListener(
      "click",
      () => {
  
          mesVisualizado =
              new Date(
                  mesVisualizado.getFullYear(),
                  mesVisualizado.getMonth() + 1,
                  1
              );
  
  
          renderizarCalendario();
  
      }
  );
  
  // ==========================================
  // CANCELAR NOVO HÁBITO
  // ==========================================
  document.getElementById(
      "cancelarHabito"
  ).addEventListener(
      "click",
      () => {
          input.value = "";
  
          modal.classList.remove(
              "ativo"
          );
  
          habitoEditando = null;
      }
  );
  
  modal.addEventListener(
      "click",
      (evento) => {
  
          if (
              evento.target === modal
          ) {
  
              input.value = "";
  
              modal.classList.remove(
                  "ativo"
              );
  
              habitoEditando = null;
  
          }
  
      }
  );
  
  // ==========================================
  // SALVAR HÁBITO
  // ==========================================
  document.getElementById(
      "salvarHabito"
  ).addEventListener(
      "click",
      () => {
  
          const nome =
              input.value.trim();
  
          if (nome === "") {
              return;
          }
  
          // EDITANDO UM HÁBITO EXISTENTE
          if (habitoEditando) {
  
              habitoEditando.nome =
                  nome;
  
              habitoEditando.categoria =
                  categoria.value;
  
              habitoEditando =
                  null;
  
          }
  
          // CRIANDO UM NOVO HÁBITO
          else {
  
              habitos.push({
  
                  id:
                      Date.now(),
  
                  nome:
                      nome,
  
                  categoria:
                      categoria.value,
  
                  arquivado:
                      false,
  
                  conclucoes:
                      {}
  
              });
  
          }
  
          salvarHabitos();
  
          input.value = "";
  
          modal.classList.remove(
              "ativo"
          );
  
          document.getElementById(
              "tituloModal"
          ).textContent =
              "Novo hábito";
  
          renderizar();
  
          renderizarCalendario();
  
      }
  );
  
  // INICIALIZAÇÃO
  mostrarData();
  renderizar();
  renderizarCalendario();

  // ESTUDOS DA TARDE - REGISTRO AUTOMÁTICO
  const metasEstudos = {
    programacao: 60,
    digitacao: 20,
    ingles: 15
  };
  
  const atividadesEstudos = [
    {
        chave: "programacao",
        tempo: "tempoProgramacao",
        meta: 60
    },
    {
        chave: "digitacao",
        tempo: "tempoDigitacao",
        meta: 20
    },
    {
        chave: "ingles",
        tempo: "tempoIngles",
        meta: 15
    }
  ];
  
  function atualizarResumoEstudosTarde() {
    const estudos = JSON.parse(
        localStorage.getItem("estudosTarde") || "{}"
    );

    const hoje = dataHoje();
    const registro = estudos[hoje] || {};

    let tempoTotal = 0;
    let concluidas = 0;

    atividadesEstudos.forEach(atividade => {

        const dados = registro[atividade.chave] || {
            minutos: 0,
            concluido: false
        };

        const minutos = Number(dados.minutos) || 0;

        const elementoTempo =
            document.getElementById(atividade.tempo);

        if (elementoTempo) {
            elementoTempo.textContent = `${minutos} min`;
        }

        tempoTotal += minutos;

        if (minutos >= atividade.meta) {
            concluidas++;
        }
    });

    document.getElementById("tempoTotalEstudos").textContent =
        `${tempoTotal} min`;

    document.getElementById("totalAtividadesEstudos").textContent =
        `${concluidas}/3`;
  }
  
  // REGISTRAR TEMPO AUTOMATICAMENTE
  document.querySelectorAll(".btn-tempo-estudo").forEach(botao => {
    botao.addEventListener("click", () => {

        const atividade = botao.dataset.atividade;
        const minutosAdicionar = Number(botao.dataset.minutos);

        const hoje = dataHoje();

        let estudos = JSON.parse(
            localStorage.getItem("estudosTarde") || "{}"
        );

        if (!estudos[hoje]) {
            estudos[hoje] = {};
        }

        if (!estudos[hoje][atividade]) {
            estudos[hoje][atividade] = {
                minutos: 0,
                concluido: false
            };
        }

        const registro = estudos[hoje][atividade];

        registro.minutos += minutosAdicionar;

        registro.concluido =
            registro.minutos >= metasEstudos[atividade];

        localStorage.setItem(
            "estudosTarde",
            JSON.stringify(estudos)
        );

        atualizarResumoEstudosTarde();
    });
  });
  
  atualizarResumoEstudosTarde();

// ========================================
// MÓDULO DE TRABALHO
// ========================================
  // TRABALHO - JORNADA
  let jornadaTrabalho =
    JSON.parse(localStorage.getItem("jornadaTrabalho")) || {};
  
  // HISTÓRICO DE JORNADAS
  let jornadasTrabalho =
    JSON.parse(localStorage.getItem("jornadasTrabalho")) || [];
  
  // MIGRAR JORNADA ATUAL PARA O HISTÓRICO
  if (
    jornadaTrabalho.data &&
    jornadaTrabalho.entrada
  ) {
    const jaExiste =
      jornadasTrabalho.some(
        jornada =>
          jornada.data === jornadaTrabalho.data
      );
    if (!jaExiste) {
      jornadasTrabalho.push({
        data: jornadaTrabalho.data,
        entrada: jornadaTrabalho.entrada,
        saida: jornadaTrabalho.saida || null
      });

      localStorage.setItem(
        "jornadasTrabalho",
        JSON.stringify(jornadasTrabalho)
      );
    }
  }

  // JORNADA
  const entradaTrabalho = document.getElementById("entradaTrabalho");
  const saidaTrabalho = document.getElementById("saidaTrabalho");
  const statusTrabalho = document.getElementById("statusTrabalho");
  const statusTrabalhoRotina = document.getElementById("statusTrabalhoRotina");
  const btnIniciarJornada = document.getElementById("btnIniciarJornada");
  const btnFinalizarJornada = document.getElementById("btnFinalizarJornada");

  // DATA DE HOJE
  function obterDataHoje() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
  }

  // FORMATAR HORÁRIO
  function formatarHorario(data) {
    if (!data) {
      return "—";
    }
    const horario =
      new Date(data);
    
    return horario.toLocaleTimeString(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  }

  // INICIAR JORNADA
  btnIniciarJornada.addEventListener("click", () => {
    const hoje = obterDataHoje();

    if (
      jornadaTrabalho.data === hoje &&
      jornadaTrabalho.entrada
    ) {
      return;
    }

    jornadaTrabalho = {
      data: hoje,

      entrada: new Date().toISOString(),

      saida: null
    };

    // SALVA A JORNADA ATUAL
    localStorage.setItem(
      "jornadaTrabalho",
      JSON.stringify(jornadaTrabalho)
    );


    // ATUALIZA O HISTÓRICO
    const indice =
      jornadasTrabalho.findIndex(
        jornada =>
          jornada.data === hoje
      );
  
    if (indice === -1) {
      jornadasTrabalho.push({
        data: hoje,
        entrada: jornadaTrabalho.entrada,
        saida: null
      });
    } else {
      jornadasTrabalho[indice] = {
        data: hoje,
        entrada: jornadaTrabalho.entrada,
        saida: null
      };
    }
  
    localStorage.setItem(
      "jornadasTrabalho",
      JSON.stringify(jornadasTrabalho)
    );

    renderizarJornada();
  });

  // FINALIZAR JORNADA
  btnFinalizarJornada.addEventListener("click", () => {
    const hoje = obterDataHoje();
    if (
      jornadaTrabalho.data !== hoje ||
      !jornadaTrabalho.entrada
    ) {
      alert("Inicie a jornada primeiro.");
      return;
    }

    if (jornadaTrabalho.saida) {
      return;
    }

    // Registra a saída
    jornadaTrabalho.saida =
      new Date().toISOString();

    // Salva a jornada atual
    localStorage.setItem(
      "jornadaTrabalho",
      JSON.stringify(jornadaTrabalho)
    );

    // ATUALIZA O HISTÓRICO
    const indice =
    jornadasTrabalho.findIndex(
      jornada =>
        jornada.data === hoje
    );

    if (indice !== -1) {
      jornadasTrabalho[indice].saida = jornadaTrabalho.saida;
    } else {
      jornadasTrabalho.push({
        data: hoje,
        entrada: jornadaTrabalho.entrada,
        saida: jornadaTrabalho.saida
      });
    }

    localStorage.setItem(
      "jornadasTrabalho",
      JSON.stringify(jornadasTrabalho)
    );

    renderizarJornada();
  });
  
  // CALCULO HORA EXTRA
  function calcularHoraExtra(entrada, saida) {
    if (!entrada || !saida) {
      return {
        passou: false,
        minutos: 0
      };
    }

    const inicio = new Date(entrada);
    const fim = new Date(saida);
    const minutosTrabalhados = Math.floor((fim - inicio) / 60000);
    
    // JORNADA NORMAL:
      // 6 horas de trabalho + 30 min de intervalo
      const jornadaNormal = 390;
      const horaExtra = minutosTrabalhados - jornadaNormal;
      return {
        passou: horaExtra > 0,
        minutos: Math.max(
          0,
          horaExtra
        )
      };
  }
  
  // FORMATAR HORA EXTRA
  function formatarHoraExtra(minutos) {
    const horas = Math.floor(minutos / 60);
    const minutosRestantes = minutos % 60;
    if (horas === 0) {
      return `${minutosRestantes}min`;
    }
    if (minutosRestantes === 0) {
      return `${horas}h`;
    }
    return `${horas}h${String(
      minutosRestantes
    ).padStart(2, "0")}`;
  }
  
  // RENDERIZAR JORNADA
  function renderizarJornada() {
    const hoje = obterDataHoje();
    if (jornadaTrabalho.data !== hoje) {
      entradaTrabalho.textContent = "—";
      saidaTrabalho.textContent = "—";
    
      statusTrabalho.textContent = "⚪ Não iniciada";
    
      statusTrabalhoRotina.textContent = "⚪ Não iniciada";
    
      passouHorarioTrabalho.checked = false;
    
      horaExtraTrabalho.textContent = "⏱️ Hora extra: 0min";
      return;
    }
  
    entradaTrabalho.textContent = formatarHorario(jornadaTrabalho.entrada);
    saidaTrabalho.textContent = formatarHorario(jornadaTrabalho.saida);
  
    if (!jornadaTrabalho.entrada) {
      statusTrabalho.textContent = "⚪ Não iniciada";
      statusTrabalhoRotina.textContent = "⚪ Não iniciada";
    
    } else if (!jornadaTrabalho.saida) {
      statusTrabalho.textContent = "🟡 Em andamento";
      statusTrabalhoRotina.textContent = "🟡 Em andamento";
    
    } else {
      statusTrabalho.textContent = "🟢 Finalizada";
      statusTrabalhoRotina.textContent = "🟢 Finalizada";
    }
  
    const resultadoHoraExtra = calcularHoraExtra(jornadaTrabalho.entrada, jornadaTrabalho.saida);

    passouHorarioTrabalho.checked = resultadoHoraExtra.passou;

    horaExtraTrabalho.textContent = `⏱️ Hora extra: ${formatarHoraExtra(resultadoHoraExtra.minutos)}`;
  }
  
  // MÊS QUE ESTÁ SENDO EXIBIDO NO HISTÓRICO
  let mesHistoricoAtual = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  // HISTÓRICO DA JORNADA EM FORMATO DE CALENDÁRIO
  function renderizarHistoricoJornada() {
    const container = document.getElementById(
      "listaHistoricoJornada"
    );

    if (!container) return;

    container.innerHTML = "";

    const ano = mesHistoricoAtual.getFullYear();
    const mes = mesHistoricoAtual.getMonth();

    const nomeMes = mesHistoricoAtual.toLocaleDateString(
      "pt-BR",
      {
        month: "long",
        year: "numeric"
      }
    );

    // CABEÇALHO E NAVEGAÇÃO ENTRE MESES
    const cabecalho = document.createElement("div");
    cabecalho.className = "calendario-jornada-cabecalho";

    cabecalho.innerHTML = `
      <button type="button"
        class="btn-mes-jornada"
        data-mes="-1"
        aria-label="Mês anterior">
        &#8249;
      </button>

      <h3>${nomeMes}</h3>

      <button type="button"
        class="btn-mes-jornada"
        data-mes="1"
        aria-label="Próximo mês">
        &#8250;
      </button>
    `;

    container.appendChild(cabecalho);

    // LEGENDA
    const legenda = document.createElement("div");
    legenda.className = "legenda-calendario-jornada";

    legenda.innerHTML = `
      <span><i class="legenda-cor jornada-completa"></i> Finalizada</span>
      <span><i class="legenda-cor jornada-pendente"></i> Em andamento</span>
      <span><i class="legenda-cor jornada-vazia"></i> Sem registro</span>
    `;

    container.appendChild(legenda);

    // DIAS DA SEMANA
    const calendario = document.createElement("div");
    calendario.className = "calendario-jornada";

    ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]
      .forEach(dia => {
        const titulo = document.createElement("div");
        titulo.className = "calendario-dia-semana";
        titulo.textContent = dia;
        calendario.appendChild(titulo);
      });

    // PRIMEIRO DIA DO MÊS
    // JavaScript: domingo = 0; calendário: segunda = 0
    const primeiroDia = new Date(ano, mes, 1);
    const deslocamento = (primeiroDia.getDay() + 6) % 7;

    // ESPAÇOS ANTES DO DIA 1
    for (let i = 0; i < deslocamento; i++) {
      const vazio = document.createElement("div");
      vazio.className = "calendario-dia calendario-dia-vazio";
      vazio.setAttribute("aria-hidden", "true");
      calendario.appendChild(vazio);
    }

    const totalDias = new Date(ano, mes + 1, 0).getDate();

    for (let dia = 1; dia <= totalDias; dia++) {
      const data = [
        ano,
        String(mes + 1).padStart(2, "0"),
        String(dia).padStart(2, "0")
      ].join("-");

      const jornada = jornadasTrabalho.find(
        item => item.data === data
      );

      const quadrado = document.createElement("div");
      quadrado.className = "calendario-dia";

      if (!jornada) {
        quadrado.classList.add("jornada-vazia");
      } else if (jornada.entrada && jornada.saida) {
        quadrado.classList.add("jornada-completa");
      } else if (jornada.entrada) {
        quadrado.classList.add("jornada-pendente");
      } else {
        quadrado.classList.add("jornada-vazia");
      }

      const numeroDia = document.createElement("strong");
      numeroDia.className = "calendario-numero-dia";
      numeroDia.textContent = dia;
      quadrado.appendChild(numeroDia);

      if (jornada) {
        const entrada = document.createElement("span");
        entrada.className = "calendario-horario";
        entrada.textContent = jornada.entrada
          ? `Entrada ${formatarHorario(jornada.entrada)}`
          : "Sem entrada";

        const saida = document.createElement("span");
        saida.className = "calendario-horario";
        saida.textContent = jornada.saida
          ? `Saída ${formatarHorario(jornada.saida)}`
          : "Sem saída";

        quadrado.appendChild(entrada);
        quadrado.appendChild(saida);

      } else {
        const semRegistro = document.createElement("span");
        semRegistro.className = "calendario-sem-registro";
        semRegistro.textContent = "—";
        quadrado.appendChild(semRegistro);
      }
      
      // MENU DISPONÍVEL EM TODOS OS DIAS
      const menu = document.createElement("div");
      menu.className = "menu-historico-jornada";

      menu.innerHTML = `
        <button
          type="button"
          class="btn-menu-pontos btn-menu-historico"
          aria-label="Opções da jornada"
          aria-expanded="false"
          data-data="${data}">
          ⋮
        </button>

        <div
          class="opcoes-menu-pontos opcoes-menu-historico"
          style="display: none;">
          <button type="button"
            class="btn-editar-jornada"
            data-data="${data}">
              Editar
          </button>

          <button type="button"
            class="btn-excluir-jornada"
            data-data="${data}">
              Excluir
          </button>
        </div>
      `;

        quadrado.appendChild(menu);

      calendario.appendChild(quadrado);
    }

    container.appendChild(calendario);
  }

  // NAVEGAR ENTRE OS MESES
  document.getElementById("listaHistoricoJornada")
  ?.addEventListener("click", evento => {
    const botao = evento.target.closest(".btn-mes-jornada");

    if (!botao) return;

    const quantidade = Number(botao.dataset.mes);

    mesHistoricoAtual = new Date(
      mesHistoricoAtual.getFullYear(),
      mesHistoricoAtual.getMonth() + quantidade,
      1
    );

    renderizarHistoricoJornada();
  });

  // MENU DE TRES PONTINHOS - JORNADA
  const btnMenuJornada = document.getElementById("btnMenuJornada");
  const opcoesMenuJornada = document.getElementById("opcoesMenuJornada");

  // ABRIR E FECHAR MENU
  btnMenuJornada.addEventListener("click", (evento) => {
  evento.stopPropagation();
    const estaAberto = opcoesMenuJornada.style.display !== "none";
    opcoesMenuJornada.style.display = estaAberto ? "none" : "block";
    btnMenuJornada.setAttribute(
      "aria-expanded",
      String(!estaAberto)
    );
  });
  
  // FECHAR AO CLICAR FORA
  document.addEventListener("click", (evento) => {
    if (
      !evento.target.closest(".menu-jornada")
    ) {
      opcoesMenuJornada.style.display = "none";

      btnMenuJornada.setAttribute(
        "aria-expanded",
        "false"
      );
    }
  });
  
  // FECHAR AO ESCOLHER UMA OPÇÃO
  opcoesMenuJornada.addEventListener("click", (evento) => {
    if (evento.target.closest("#btnAbrirHistoricoJornada")) {
      opcoesMenuJornada.style.display = "none";

      btnMenuJornada.setAttribute(
        "aria-expanded",
        "false"
      );
    }
  });

  // ABRIR HISTÓRICO DA JORNADA
  const btnAbrirHistoricoJornada = document.getElementById("btnAbrirHistoricoJornada");
  const btnVoltarHistoricoJornada = document.getElementById("btnVoltarHistoricoJornada");
  const telaHistoricoJornada = document.getElementById("telaHistoricoJornada");
  
  // ABRIR
  btnAbrirHistoricoJornada.addEventListener(
    "click",
    () => {
      document.getElementById(
        "telaTrabalho"
      ).style.display = "none";

      telaHistoricoJornada.style.display = "block";

      renderizarHistoricoJornada();
    }
  );
  
  // VOLTAR
  btnVoltarHistoricoJornada.addEventListener(
      "click",
      () => {
  
          telaHistoricoJornada.style.display =
              "none";
  
          document.getElementById(
              "telaTrabalho"
          ).style.display = "block";
  
      }
  );
  
  // EDITAR JORNADA
  let dataJornadaEditando = null;
  
  const modalEditarJornada = document.getElementById("modalEditarJornada");
  const dataEditarJornada = document.getElementById("dataEditarJornada");
  const editarEntradaJornada = document.getElementById("editarEntradaJornada");
  const editarSaidaJornada = document.getElementById("editarSaidaJornada");
  const btnCancelarEdicaoJornada = document.getElementById("btnCancelarEdicaoJornada");
  const btnSalvarEdicaoJornada = document.getElementById("btnSalvarEdicaoJornada");
  
  // CONVERTER HORÁRIO PARA INPUT
  function obterHoraParaInput(data) {
    if (!data) {
      return "";
    }

    const horario = new Date(data);

    return horario.toLocaleTimeString(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }
    );
  }
  
  // ABRIR EDIÇÃO DA JORNADA
  function abrirEdicaoJornada(data) {
    const jornada =
      jornadasTrabalho.find(
        item => item.data === data
      );
  
    dataJornadaEditando = data;
  
    const [ano, mes, dia] =
      data.split("-");
  
    dataEditarJornada.textContent =
      `${dia}/${mes}/${ano}`;
  
    editarEntradaJornada.value =
      obterHoraParaInput(
        jornada?.entrada || ""
      );
  
    editarSaidaJornada.value =
      obterHoraParaInput(
        jornada?.saida || ""
      );
  
    modalEditarJornada.style.display =
      "flex";
  }
  
  // MENU INTELIGENTE DO HISTÓRICO
  let menuHistoricoAtivo = null;
  let botaoHistoricoAtivo = null;
  let origemMenuHistorico = null;
  let fundoMenuHistorico = null;

  // FECHAR MENU
  function fecharMenuHistorico() {
    if (menuHistoricoAtivo) {
      menuHistoricoAtivo.style.display = "none";
      menuHistoricoAtivo.style.top = "";
      menuHistoricoAtivo.style.left = "";
      menuHistoricoAtivo.classList.remove("menu-flutuante");

      if (origemMenuHistorico) {
        origemMenuHistorico.appendChild(menuHistoricoAtivo);
      }
    }

    if (botaoHistoricoAtivo) {
      botaoHistoricoAtivo.setAttribute("aria-expanded", "false");
    }

    if (fundoMenuHistorico) {
      fundoMenuHistorico.remove();
    }

    menuHistoricoAtivo = null;
    botaoHistoricoAtivo = null;
    origemMenuHistorico = null;
    fundoMenuHistorico = null;
  }

  // ABRIR MENU
  function abrirMenuHistorico(botao, menu) {
    fecharMenuHistorico();

    menuHistoricoAtivo = menu;
    botaoHistoricoAtivo = botao;
    origemMenuHistorico = menu.parentElement;

    // Cria o fundo embaçado
    fundoMenuHistorico = document.createElement("div");
    fundoMenuHistorico.className = "fundo-menu-pontos";

    document.body.appendChild(fundoMenuHistorico);

    fundoMenuHistorico.addEventListener("click", fecharMenuHistorico);

    // Coloca o menu acima do calendário
    document.body.appendChild(menu);

    menu.classList.add("menu-flutuante");
    menu.style.display = "block";

    botao.setAttribute("aria-expanded", "true");

    // Calcula o espaço disponível
    const posicao = botao.getBoundingClientRect();
    const largura = menu.offsetWidth;
    const altura = menu.offsetHeight;

    const margem = 12;
    const distancia = 6;

    const larguraTela = document.documentElement.clientWidth;
    const alturaTela = document.documentElement.clientHeight;

    let esquerda = posicao.right - largura;
    let topo = posicao.bottom + distancia;

    // Verifica o espaço à esquerda
    if (esquerda < margem) {
      esquerda = posicao.left;
    }

    // Impede que ultrapasse as laterais
    esquerda = Math.max(
      margem,
      Math.min(esquerda, larguraTela - largura - margem)
    );

    // Abre para cima se não houver espaço abaixo
    if (topo + altura > alturaTela - margem) {
      topo = posicao.top - altura - distancia;
    }

    // Impede que ultrapasse a tela verticalmente
    topo = Math.max(
      margem,
      Math.min(topo, alturaTela - altura - margem)
    );

    menu.style.left = `${esquerda}px`;
    menu.style.top = `${topo}px`;
  }

  // Fecha ao redimensionar a tela
  window.addEventListener("resize", fecharMenuHistorico);

  // Fecha ao pressionar ESC
  document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
      fecharMenuHistorico();
    }
  });

  document.addEventListener("click", evento => {
    // ABRIR OU FECHAR MENU DOS TRES PONTINHOS
    const botaoMenu = evento.target.closest(
      ".btn-menu-historico"
    );

    if (botaoMenu) {
      evento.stopPropagation();

      if (botaoHistoricoAtivo === botaoMenu) {
        fecharMenuHistorico();
        return;
      }

      const menu = botaoMenu.nextElementSibling;

      if (menu) {
        abrirMenuHistorico(botaoMenu, menu);
      }

      return;
    }
  
    // EDITAR JORNADA
    const botaoEditar = evento.target.closest(
      ".btn-editar-jornada"
    );
  
    if (botaoEditar) {
      fecharMenuHistorico();
      abrirEdicaoJornada(botaoEditar.dataset.data);
      return;
    }
  
    // EXCLUIR JORNADA
    const botaoExcluir = evento.target.closest(
      ".btn-excluir-jornada"
    );
  
    if (botaoExcluir) {
      const data = botaoExcluir.dataset.data;

      fecharMenuHistorico();
  
      const confirmar = confirm(
        "Deseja excluir o registro desta jornada? Essa ação não pode ser desfeita."
      );
  
      if (!confirmar) {
        return;
      }
  
      jornadasTrabalho = jornadasTrabalho.filter(
        jornada => jornada.data !== data
      );
  
      localStorage.setItem(
        "jornadasTrabalho",
        JSON.stringify(jornadasTrabalho)
      );
  
      // Sincroniza a jornada atual se for o dia de hoje
      if (jornadaTrabalho.data === data) {
        jornadaTrabalho = {};
  
        localStorage.setItem(
          "jornadaTrabalho",
          JSON.stringify(jornadaTrabalho)
        );
  
        renderizarJornada();
      }
  
      renderizarHistoricoJornada();
    }
  });

  // FECHAR MENUS AO CLICAR FORA
  document.addEventListener("click", evento => {
    if (evento.target.closest(".menu-historico-jornada")) {
      return;
    }
  
    document.querySelectorAll(
      ".opcoes-menu-historico"
    ).forEach(menu => {
      menu.style.display = "none";
  
      const botao = menu.previousElementSibling;
  
      if (botao) {
        botao.setAttribute("aria-expanded", "false");
      }
    });
  });

  // BOTÃO CANCELAR JORNADA
  btnCancelarEdicaoJornada.addEventListener(
    "click",
    () => {
      modalEditarJornada.style.display =
        "none";

      dataJornadaEditando = null;
    }
  );
  
  
  // BOTÃO SALVAR EDIÇÃO JORNADA
  btnSalvarEdicaoJornada.addEventListener(
    "click",
    () => {
      if (!dataJornadaEditando) {
        return;
      }

      let jornada =
        jornadasTrabalho.find(
          item =>
            item.data === dataJornadaEditando
        );

      // CRIA UMA NOVA JORNADA SE NÃO EXISTIR
      if (!jornada) {
        jornada = {
          data: dataJornadaEditando,
          entrada: null,
          saida: null
        };

        jornadasTrabalho.push(jornada);
      }

      // ATUALIZA ENTRADA
      if (editarEntradaJornada.value) {
        jornada.entrada =
          new Date(
            `${dataJornadaEditando}T${editarEntradaJornada.value}:00`
          ).toISOString();
      } else {
        jornada.entrada = null;
      }

      // ATUALIZA SAÍDA
      if (editarSaidaJornada.value) {
        jornada.saida =
          new Date(
            `${dataJornadaEditando}T${editarSaidaJornada.value}:00`
          ).toISOString();
      } else {
        jornada.saida = null;
      }

      // SALVA HISTÓRICO
      localStorage.setItem(
        "jornadasTrabalho",
        JSON.stringify(jornadasTrabalho)
      );

      // SE FOR O DIA ATUAL,
      // ATUALIZA A JORNADA PRINCIPAL
      if (
        dataJornadaEditando === obterDataHoje()
      ) {
        jornadaTrabalho = {
          data: jornada.data,
          entrada: jornada.entrada,
          saida: jornada.saida
        };

        localStorage.setItem(
          "jornadaTrabalho",
          JSON.stringify(jornadaTrabalho)
        );

        renderizarJornada();
      }

      modalEditarJornada.style.display = "none";
      dataJornadaEditando = null;

      renderizarHistoricoJornada();
    }
  );
  
  // CARREGAR JORNADA
  renderizarJornada();
  renderizarHistoricoJornada();

// ========================================
// MÓDULO DE ESTUDOS — MODAL
// ========================================
  console.log("ESTUDOS FOI CARREGADO");
  
  const btnNovoEstudo = document.getElementById("btnNovoEstudo");
  const modalEstudo = document.getElementById("modalEstudo");
  const cancelarEstudo = document.getElementById("cancelarEstudo");
  const tipoEstudo = document.getElementById("tipoEstudo");
  const camposFaculdade = document.getElementById("camposFaculdade");
  
  // Abrir modal
  btnNovoEstudo.addEventListener("click", () => {
    modalEstudo.classList.add("ativo");
  });
  
  // Fechar modal pelo botão Cancelar
  cancelarEstudo.addEventListener("click", () => {
    modalEstudo.classList.remove("ativo");
  });
  
  // Fechar clicando fora da caixa
  modalEstudo.addEventListener("click", (evento) => {
    if (evento.target === modalEstudo) {
      modalEstudo.classList.remove("ativo");
    }
  });
  
  // Mostrar/esconder campos específicos da faculdade
  tipoEstudo.addEventListener("change", () => {
    if (tipoEstudo.value === "faculdade") {
      camposFaculdade.style.display = "block"; 
    } else {
      camposFaculdade.style.display = "none";
    }
  });
  
  // MÓDULO ESTUDOS — SALVAR ESTUDO
  const salvarEstudo = document.getElementById("salvarEstudo");
  const nomeEstudo = document.getElementById("nomeEstudo");
  const cursoFaculdade = document.getElementById("cursoFaculdade");
  const semestreFaculdade = document.getElementById("semestreFaculdade");
  const listaEstudos = document.getElementById("listaEstudos");
  
  // Carregar estudos salvos
  let estudos = JSON.parse(localStorage.getItem("estudos")) || [];
  
  // Mostrar estudos na tela
  function renderizarEstudos() {
    listaEstudos.innerHTML = "";
    if (estudos.length === 0) {
      listaEstudos.innerHTML = `
        <p class="estado-vazio-estudos">
          Você ainda não cadastrou nenhum estudo.
        </p>
      `;
      return;
    }
  
    estudos.forEach((estudo) => {
      const card = document.createElement("div");
      card.className = "card-estudo";
  
      card.addEventListener("click", () => {
          abrirDetalheEstudo(estudo.id);
      });

      let icone = "📚";

      if (estudo.tipo === "faculdade") {
          icone = "🎓";
      }

      if (estudo.tipo === "curso") {
          icone = "💻";
      }

      if (estudo.tipo === "certificacao") {
          icone = "🏆";
      }

      if (estudo.tipo === "pessoal") {
          icone = "🧠";
      }

      card.innerHTML = `
        <div class="card-estudo-cabecalho">
          <span class="icone-estudo">
            ${icone}
          </span>

          <div>
            <h3>
              ${estudo.nome}
            </h3>

            ${
              estudo.tipo === "faculdade"
              ? `
                  <p>
                    ${estudo.curso}
                  </p>
  
                  <small>
                    ${estudo.semestre}
                  </small>
                `
              : `
                  <p>
                    ${estudo.tipo}
                  </p>
                `
            }
          </div>
        </div>

        <div class="progresso-estudo">
          <div class="barra-progresso-estudo">
            <div
              style="width: ${estudo.progresso}%">
            </div>
          </div>

          <span>
              ${estudo.progresso}%
          </span>
        </div>
      `;

      listaEstudos.appendChild(card);
    });
  }
  
  // MÓDULO ESTUDOS — DETALHE DO ESTUDO
  const detalheEstudo = document.getElementById("detalheEstudo");
  const conteudoDetalheEstudo = document.getElementById("conteudoDetalheEstudo");
  const btnVoltarEstudos = document.getElementById("btnVoltarEstudos");
  const modalMateria = document.getElementById("modalMateria");
  const nomeMateria = document.getElementById("nomeMateria");
  const salvarMateria = document.getElementById("salvarMateria");
  const cancelarMateria = document.getElementById("cancelarMateria");
  const modalConteudo = document.getElementById("modalConteudo");
  const nomeConteudo = document.getElementById("nomeConteudo");
  const statusConteudo = document.getElementById("statusConteudo");
  const salvarConteudo = document.getElementById("salvarConteudo");
  const cancelarConteudo = document.getElementById("cancelarConteudo");
  const excluirConteudo = document.getElementById("excluirConteudo");
  const modalAtividade = document.getElementById("modalAtividade");
  const nomeAtividade = document.getElementById("nomeAtividade");
  const dataAtividade = document.getElementById("dataAtividade");
  const statusAtividade = document.getElementById("statusAtividade");
  const dashboardAtividade = document.getElementById("dashboardAtividade");
  const salvarAtividade = document.getElementById("salvarAtividade");
  const cancelarAtividade = document.getElementById("cancelarAtividade");
  const excluirAtividade = document.getElementById("excluirAtividade");
  
  let estudoSelecionadoId = null;
  let materiaSelecionadaId = null;
  let conteudoSelecionadoId = null;
  let atividadeSelecionadaId = null;
  
  // CANCELAR CONTEÚDO
  cancelarConteudo.addEventListener("click", () => {
    modalConteudo.classList.remove("ativo");
  });
  
  // CANCELAR ATIVIDADE
  cancelarAtividade.addEventListener("click", () => {
    modalAtividade.classList.remove("ativo");
  });
  
  // FECHAR CLICANDO FORA
  modalConteudo.addEventListener("click", (evento) => {
    if (evento.target === modalConteudo) {
      modalConteudo.classList.remove("ativo");
    }
  });
  
  // FECHAR ATIVIDADE CLICANDO FORA
  modalAtividade.addEventListener("click", (evento) => {
    if (evento.target === modalAtividade) {
      modalAtividade.classList.remove("ativo");
    }
  });
  
  function abrirDetalheEstudo(id) {
    const estudo = estudos.find((item) => item.id === id);
  
    if (!estudo) {
      return;
    }

    estudoSelecionadoId = id;
  
    conteudoDetalheEstudo.innerHTML = `
      <div class="cabecalho-detalhe-estudo">
        <h2>
          ${estudo.tipo === "faculdade" ? "🎓" : "📚"}
          ${estudo.nome}
        </h2>

        ${
          estudo.tipo === "faculdade"
          ? `
            <p>${estudo.curso}</p>
            <small>${estudo.semestre}</small>
          `
          : `
            <p>${estudo.tipo}</p>
          `
        }
      </div>

      <div class="progresso-detalhe-estudo">
        <strong>📊 Progresso geral</strong>

        <div class="progresso-estudo">
          <div class="barra-progresso-estudo">
            <div style="width: ${estudo.progresso}%"></div>
          </div>

          <span>${estudo.progresso}%</span>
        </div>
      </div>

      ${
        estudo.tipo === "faculdade"
        ? `
          <div class="bloco-estudos">
            <div class="titulo-bloco-estudos">
              <h3>📚 Matérias</h3>
            </div>
  
            ${
              estudo.materias.length === 0
              ? `
                  <p class="estado-vazio-estudos">
                    Nenhuma matéria cadastrada.
                  </p>
                `
              : `
                <div class="lista-materias-estudo">
                  ${estudo.materias.map((materia) => `
                    <div class="card-materia-estudo" onclick="abrirDetalheMateria(${materia.id})">
                      <div>
                        <strong>📚 ${materia.nome}</strong>
    
                        <small>
                          Progresso: ${materia.progresso}%
                        </small>
                      </div>
    
                      <div class="progresso-estudo">
                        <div class="barra-progresso-estudo">
                          <div style="width: ${materia.progresso}%"></div>
                        </div>
                  
                        <span>${materia.progresso}%</span>
                      </div>
                    </div>
                  `).join("")}
                </div>
              `
            }
            <button id="btnNovaMateria">
              + Adicionar matéria
            </button>
          </div>
        `
        : ""
      }
    `;
  
    // Mostra o detalhe
    detalheEstudo.classList.add("ativo");
  
    const btnNovaMateria = document.getElementById("btnNovaMateria");
    if (btnNovaMateria) {
      btnNovaMateria.addEventListener("click", () => {
        nomeMateria.value = "";
        modalMateria.classList.add("ativo");
      });
    }
  }
  
  // MÓDULO ESTUDOS — DETALHE DA MATÉRIA
  function abrirDetalheMateria(id) {
      const estudo = estudos.find(
        (item) => item.id === estudoSelecionadoId
      );
  
      if (!estudo) {
        return;
      }
  
      const materia = estudo.materias.find(
        (item) => item.id === id
      );
  
      if (!materia) {
        return;
      }
  
      materiaSelecionadaId = id;
  
      conteudoDetalheEstudo.innerHTML = `
        <div class="cabecalho-detalhe-estudo">
          <h2>📚 ${materia.nome}</h2>
          <p>${estudo.nome}</p>
        </div>

        <div class="progresso-detalhe-estudo">
          <strong>📊 Progresso da matéria</strong>

          <div class="progresso-estudo">
            <div class="barra-progresso-estudo">
              <div style="width: ${materia.progresso}%"></div>
            </div>

            <span>
              ${materia.progresso}%
            </span>
          </div>
        </div>
  
        <div class="bloco-estudos">
          <div class="titulo-bloco-estudos">
            <h3>📖 Conteúdos</h3>
          </div>
        
          ${
            materia.conteudos.length === 0
            ? `
            <p class="estado-vazio-estudos">
                Nenhum conteúdo cadastrado.
            </p>
            `
            : `
              <div class="lista-conteudos-estudo">
                ${materia.conteudos.map((conteudo) => `
                  <div 
                    class="card-conteudo-estudo"
                    onclick="abrirEdicaoConteudo(${conteudo.id})"
                    >

                    <strong>
                        📖 ${conteudo.nome}
                    </strong>

                    <small>
                      ${
                        conteudo.status === "nao_iniciado"
                        ? "⚪ Não iniciado"
                        : conteudo.status === "em_andamento"
                        ? "🟡 Em andamento"
                        : "🟢 Concluído"
                      }
                    </small>
                  </div>
                `).join("")}
              </div>
            `
          }
        
          <button id="btnNovoConteudo">
            + Adicionar conteúdo
          </button>
        </div>

        <div class="bloco-estudos">
          <div class="titulo-bloco-estudos">
            <h3>📝 Atividades</h3>
          </div>
      
          ${
            materia.atividades.length === 0
            ? `
              <p class="estado-vazio-estudos">
                Nenhuma atividade cadastrada.
              </p>
            `
            : `
              <div class="lista-atividades-estudo">
                ${materia.atividades.map((atividade) => `
        
                <div
                  class="card-conteudo-estudo"
                  onclick="abrirEdicaoAtividade(${atividade.id})"
                >
        
                  <strong>
                    📝 ${atividade.nome}
                  </strong>

                  <small>
                    📅 ${
                      atividade.data.split("-").reverse().join("/")
                    }
                  </small>

                  <small>
                    ${
                      atividade.status === "pendente"
                      ? "🟡 Pendente"
                      : "🟢 Concluída"
                    }
                  </small>
                </div>
                  `).join("")}
              </div>
            `
          }
      
          <button id="btnNovaAtividade">
            + Adicionar atividade
          </button>
        </div>
      `;
  
    const btnNovoConteudo = document.getElementById("btnNovoConteudo");
  
    if (btnNovoConteudo) {
      btnNovoConteudo.addEventListener("click", () => {
        conteudoSelecionadoId = null;
        nomeConteudo.value = "";
        statusConteudo.value = "nao_iniciado";
        excluirConteudo.style.display = "none";
        modalConteudo.classList.add("ativo");
      });
    }
  
    const btnNovaAtividade = document.getElementById("btnNovaAtividade");
  
    if (btnNovaAtividade) {
      btnNovaAtividade.addEventListener("click", () => {
        nomeAtividade.value = "";
        dataAtividade.value = "";
        statusAtividade.value = "pendente";
        dashboardAtividade.value = "sim";
        excluirAtividade.style.display = "none";
        modalAtividade.classList.add("ativo");
      });
    }
  }
  
  // EDITAR ATIVIDADE
  function abrirEdicaoAtividade(id) {
    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
        (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
        return;
    }

    const atividade = materia.atividades.find(
        (item) => item.id === id
    );

    if (!atividade) {
        return;
    }

    atividadeSelecionadaId = id;

    excluirAtividade.style.display = "block";

    nomeAtividade.value = atividade.nome;

    dataAtividade.value = atividade.data;

    statusAtividade.value = atividade.status;

    dashboardAtividade.value =
        atividade.mostrarDashboard
        ? "sim"
        : "nao";

    modalAtividade.classList.add("ativo");
  }
  
  // CHECAGEM
  console.log("CHEGUEI NAS PRÓXIMAS ATIVIDADES");
  
  // BUSCAR PRÓXIMAS ATIVIDADES
  function obterProximasAtividades() {
    const atividades = [];
    console.log("ESTUDOS SALVOS:", estudos);
    estudos.forEach((estudo) => {
      estudo.materias.forEach((materia) => {
        materia.atividades.forEach((atividade) => {
          if (atividade.status !== "concluida") {
            atividades.push({
              ...atividade,
              estudoNome: estudo.nome,
              materiaNome: materia.nome
            });
          }
        });
      });
    });

    atividades.sort((a, b) => {
      return a.data.localeCompare(b.data);
    });

    return atividades;
  }
  
  // RENDERIZAR PRÓXIMAS ATIVIDADES
  function renderizarProximasAtividades() {
    console.log("ENTREI NA FUNÇÃO RENDERIZAR");
    const container = document.getElementById("proximasAtividadesEstudos");
      
    console.log("CONTAINER:", container);
  
    if (!container) {
      return;
    }

    const atividades = obterProximasAtividades();

    console.log("ATIVIDADES ENCONTRADAS:", atividades);

    if (atividades.length === 0) {
      container.innerHTML = `
        <p class="estado-vazio-estudos">
          Nenhuma atividade próxima.
        </p>
      `;

      return;
    }
  
    container.innerHTML = atividades.map((atividade) => `
      <div class="card-conteudo-estudo">
        <strong>
          📝 ${atividade.nome}
        </strong>

        <small>
          📚 ${atividade.materiaNome}
        </small>

        <small>
          📅 ${
            atividade.data
            .split("-")
            .reverse()
            .join("/")
          }
        </small>
      </div>
    `).join("");
  }
  
  // EDITAR CONTEÚDO
  function abrirEdicaoConteudo(id) {
    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    const conteudo = materia.conteudos.find(
      (item) => item.id === id
    );

    if (!conteudo) {
      return;
    }

    conteudoSelecionadoId = id;
    nomeConteudo.value = conteudo.nome;
    statusConteudo.value = conteudo.status;
    excluirConteudo.style.display = "block";
    modalConteudo.classList.add("ativo");
  }
  
  // VOLTAR PARA MEUS ESTUDOS
  btnVoltarEstudos.addEventListener("click", () => {
    if (materiaSelecionadaId !== null) {
      materiaSelecionadaId = null;
      abrirDetalheEstudo(estudoSelecionadoId);

      return;
    }
    detalheEstudo.classList.remove("ativo");
  });
  
  // Criar novo estudo
  salvarEstudo.addEventListener("click", () => {
    const nome = nomeEstudo.value.trim();

    if (!nome) {
      alert("Digite o nome do estudo.");
      return;
    }

    if (
      tipoEstudo.value === "faculdade" &&
      !cursoFaculdade.value.trim()
    ) {
      alert("Digite o nome do curso.");
      return;
    }

    if (
      tipoEstudo.value === "faculdade" &&
      !semestreFaculdade.value.trim()
    ) {
      alert("Digite o semestre.");

      return;
    }


    const novoEstudo = {
      id: Date.now(),
      nome: nome,
      tipo: tipoEstudo.value,

      curso:
      tipoEstudo.value === "faculdade"
      ? cursoFaculdade.value.trim()
      : "",

      semestre:
      tipoEstudo.value === "faculdade"
      ? semestreFaculdade.value.trim()
      : "",

      progresso: 0,
      materias: [],
      atividades: []
    };

    estudos.push(novoEstudo);

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    renderizarEstudos();

    // Fechar modal
    modalEstudo.classList.remove("ativo");

    // Limpar formulário
    nomeEstudo.value = "";
    cursoFaculdade.value = "";
    semestreFaculdade.value = "";
  });
  
  // Renderizar ao carregar
  renderizarEstudos();
    
  // CANCELAR MATÉRIA
  cancelarMateria.addEventListener("click", () => {
    modalMateria.classList.remove("ativo");
  });
  
  // FECHAR CLICANDO FORA
  modalMateria.addEventListener("click", (evento) => {
    if (evento.target === modalMateria) {
      modalMateria.classList.remove("ativo");
    }
  });
  
  // SALVAR MATÉRIA
  salvarMateria.addEventListener("click", () => {
    const nome = nomeMateria.value.trim();

    if (!nome) {
      alert("Digite o nome da matéria.");
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const novaMateria = {
      id: Date.now(),
      nome: nome,
      progresso: 0,
      conteudos: [],
      atividades: []
    };

    estudo.materias.push(novaMateria);

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    modalMateria.classList.remove("ativo");

    abrirDetalheEstudo(estudoSelecionadoId);
  });
  
  // SALVAR CONTEÚDO
  salvarConteudo.addEventListener("click", () => {
    const nome = nomeConteudo.value.trim();

    if (!nome) {
      alert("Digite o nome do conteúdo.");
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    // EDITANDO CONTEÚDO EXISTENTE
    if (conteudoSelecionadoId !== null) {
      const conteudo = materia.conteudos.find(
        (item) => item.id === conteudoSelecionadoId
      );

      if (!conteudo) {
        return;
      }

      conteudo.nome = nome;
      conteudo.status = statusConteudo.value;
    }

    // CRIANDO NOVO CONTEÚDO
    else {
      const novoConteudo = {
        id: Date.now(),
        nome: nome,
        status: statusConteudo.value
      };

      materia.conteudos.push(novoConteudo);
    }

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    modalConteudo.classList.remove("ativo");

    conteudoSelecionadoId = null;

    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // SALVAR ATIVIDADE
  salvarAtividade.addEventListener("click", () => {
    const nome = nomeAtividade.value.trim();
    const data = dataAtividade.value;

    if (!nome) {
      alert("Digite o nome da atividade.");
      return;
    }

    if (!data) {
      alert("Informe a data da atividade.");
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    // EDITANDO ATIVIDADE EXISTENTE
    if (atividadeSelecionadaId !== null) {
      const atividade = materia.atividades.find(
        (item) => item.id === atividadeSelecionadaId
      );

      if (!atividade) {
        return;
      }

      atividade.nome = nome;
      atividade.data = data;
      atividade.status = statusAtividade.value;
      atividade.mostrarDashboard = dashboardAtividade.value === "sim";
    }

    // CRIANDO NOVA ATIVIDADE
    else {
      const novaAtividade = {
        id: Date.now(),
        nome: nome,
        data: data,
        status: statusAtividade.value,
        mostrarDashboard: dashboardAtividade.value === "sim"
      };

      materia.atividades.push(novaAtividade);
    }

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    renderizarProximasAtividades();
    modalAtividade.classList.remove("ativo");
    atividadeSelecionadaId = null;
    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // EXCLUIR ATIVIDADE
  excluirAtividade.addEventListener("click", () => {
    if (atividadeSelecionadaId === null) {
      return;
    }

    const confirmar = confirm(
      "Tem certeza que deseja excluir esta atividade?"
    );

    if (!confirmar) {
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    materia.atividades = materia.atividades.filter(
      (item) => item.id !== atividadeSelecionadaId
    );

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    renderizarProximasAtividades();
    modalAtividade.classList.remove("ativo");
    atividadeSelecionadaId = null;
    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // EXCLUIR CONTEÚDO
  excluirConteudo.addEventListener("click", () => {
    if (conteudoSelecionadoId === null) {
      return;
    }

    const confirmar = confirm(
      "Tem certeza que deseja excluir este conteúdo?"
    );

    if (!confirmar) {
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    materia.conteudos = materia.conteudos.filter(
      (item) => item.id !== conteudoSelecionadoId
    );

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    modalConteudo.classList.remove("ativo");
    conteudoSelecionadoId = null;
    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // TESTE — PRÓXIMAS ATIVIDADES
  console.log("TESTE PRÓXIMAS ATIVIDADES");
  renderizarProximasAtividades();

// ========================================
// MÓDULO DE TREINO
// ========================================
  // PARTE DE TREINO
  function atualizarTreinoHoje() {
    const diaSemana = new Date().getDay();
  
    const treinosSemana = {
      1: {
        nome: "Push",
        descricao: "Peito, Ombros e Tríceps"
      },
      2: {
        nome: "Pull",
        descricao: "Costas e Bíceps"
      },
      3: {
        nome: "Lower A",
        descricao: "Quadríceps"
      },
      4: {
        nome: "Upper",
        descricao: "Parte superior completa"
      },
      5: {
            nome: "Lower B",
            descricao: "Posterior"
      }
    };
  
    const treino = treinosSemana[diaSemana];
    const container =
    document.getElementById(
      "treinoHojeInicio"
    );
    if (!treino) {
      container.innerHTML = `
        <p>😴 Hoje é dia de descanso.</p>
      `;
  
      return;
    }
  
    container.innerHTML = `
      <strong>${treino.nome}</strong>
      <p>${treino.descricao}</p>
    `;
  
  }

  document
    .getElementById("treinoHojeInicio")
    .addEventListener(
      "click",
      () => {
        const diaSemana = new Date().getDay();

        const treinosSemana = {
          1: "Push",
          2: "Pull",
          3: "Lower A",
          4: "Upper",
          5: "Lower B"
        };

        const treino = treinosSemana[diaSemana];

        if (!treino) {
          return;
        }

        document.getElementById(
          "modalNomeTreino"
        ).textContent = treino;

        document.getElementById(
          "modalTreino"
        ).style.display = "flex";
      }
    );

  const modalTreino = document.getElementById("modalTreino");
  
  document.getElementById("btnCancelarTreino").addEventListener("click", () => {
    modalTreino.style.display = "none";
  });
  
  document.getElementById("btnSalvarFicha").addEventListener("click", () => {
    salvarEdicaoFichaTreino();
  });
  
  document.getElementById("btnCancelarEdicaoFicha").addEventListener("click", () => {
    const treino = window.treinoEmEdicao;

    if (!treino || !fichasTreino[treino]) return;

    abrirFichaTreino(treino, false);
  });


  document
    .getElementById("voltarListaTreinos")
    .addEventListener(
      "click",
      () => {
        document.getElementById(
          "fichaTreino"
        ).style.display = "none";

        document.getElementById(
          "modalTreino"
        ).style.display = "none";

        Object.values(telasModulos).forEach(
          modulo => {
            modulo.style.display = "none";
          }
        );

        telasModulos.treino.style.display = "block";
      }
    );

  modalTreino.addEventListener(
    "click",
    (evento) => {
      if (
        evento.target === modalTreino
      ) {
        modalTreino.style.display = "none";
      }
    }
  );

  // FICHAS DE TREINO
  const fichasTreino = {
    push: {
      nome: "Push",
      descricao: "Peito, Ombros e Tríceps",

      grupos: {
        "PEITO": [
          {
            nome: "Supino reto com halter",
            series: 4,
            repeticoes: "6-8"
          },
          {
            nome: "Supino inclinado com halteres",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Crucifixo unilateral na polia",
            series: 3,
            repeticoes: "12-15"
          }
        ],

        "OMBROS": [
          {
            nome: "Desenvolvimento com halteres",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Elevação lateral",
            series: 4,
            repeticoes: "12-15"
          }
        ],

        "TRÍCEPS": [
          {
            nome: "Tríceps corda",
            series: 3,
            repeticoes: "10-12"
          },
          {
            nome: "Tríceps francês",
            series: 2,
            repeticoes: "12-15"
          }
        ]
      }
    },
  
    pull: {
      nome: "Pull",
      descricao: "Costas e Bíceps",

      grupos: {
        "COSTAS": [
          {
            nome: "Puxada alta",
            series: 4,
            repeticoes: "8-10"
          },
          {
            nome: "Remada curvada",
            series: 4,
            repeticoes: "8-10"
          },
          {
            nome: "Remada baixa",
            series: 3,
            repeticoes: "10-12"
          },
          {
            nome: "Pulldown com braços retos",
            series: 3,
            repeticoes: "12-15"
          }
        ],

        "OMBRO POSTERIOR": [
          {
            nome: "Face pull",
            series: 3,
            repeticoes: "15"
          }
        ],

        "BÍCEPS": [
          {
            nome: "Rosca direta",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Rosca martelo",
            series: 3,
            repeticoes: "10-12"
          }
        ]
      }
    },
  
    lowerA: {
      nome: "Lower A",
      descricao: "Quadríceps",

      grupos: {
        "PERNAS": [
          {
            nome: "Agachamento livre",
            series: 4,
            repeticoes: "6-8"
          },
          {
            nome: "Stiff",
            series: 4,
            repeticoes: "8-10"
          },
          {
            nome: "Leg Press",
            series: 4,
            repeticoes: "10"
          },
          {
            nome: "Afundo com halteres ou no Smith",
            series: 3,
            repeticoes: "10 por perna"
          },
          {
            nome: "Panturrilha em pé",
            series: 5,
            repeticoes: "15"
          }
        ],

        "ABDÔMEN": [
          {
            nome: "Prancha",
            series: 3,
            repeticoes: "30-60 segundos"
          }
        ]
      }
    },

    upper: {
      nome: "Upper",
      descricao: "Parte superior completa",

      grupos: {
        "PEITO": [
          {
            nome: "Supino inclinado",
            series: 3,
            repeticoes: "8-10"
          }
        ],

        "COSTAS": [
          {
            nome: "Barra fixa ou puxada alta",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Remada unilateral",
            series: 3,
            repeticoes: "10"
          }
        ],

        "OMBROS": [
          {
            nome: "Desenvolvimento com halteres",
            series: 3,
            repeticoes: "10"
          },
          {
            nome: "Elevação lateral",
            series: 3,
            repeticoes: "15"
          }
        ],

        "BRAÇOS": [
          {
            nome: "Rosca direta",
            series: 3,
            repeticoes: "10"
          },
          {
            nome: "Tríceps corda",
            series: 3,
            repeticoes: "10"
          }
        ]
      }
    },

    lowerB: {
      nome: "Lower B",
      descricao: "Posterior",

      grupos: {
        "PERNAS": [
          {
            nome: "Afundo no Smith",
            series: 3,
            repeticoes: "10-12 por perna"
          },
          {
            nome: "Flexora sentada",
            series: 4,
            repeticoes: "10-12"
          },
          {
            nome: "Cadeira extensora",
            series: 3,
            repeticoes: "12"
          },
          {
            nome: "Panturrilha sentada",
            series: 5,
            repeticoes: "15"
          }
        ],

        "ABDÔMEN": [
          {
            nome: "Abdômen na polia",
            series: 3,
            repeticoes: "15"
          }
        ]
      }
    }
  };

  const CHAVE_FICHAS_TREINO = "minhaRotina_fichasTreino";
  
  // Mantém uma cópia dos treinos originais
  const fichasTreinoPadrao = JSON.parse(
    JSON.stringify(fichasTreino)
  );
  
  // Carrega as fichas salvas ou usa as originais
  function carregarFichasTreino() {
    try {
      const dadosSalvos = localStorage.getItem(
        CHAVE_FICHAS_TREINO
      );

      if (!dadosSalvos) {
        return JSON.parse(
          JSON.stringify(fichasTreinoPadrao)
        );
      }

      const fichasSalvas = JSON.parse(dadosSalvos);

      if (
        !fichasSalvas ||
        typeof fichasSalvas !== "object" ||
        Array.isArray(fichasSalvas)
      ) {
        throw new Error("Formato de fichas inválido.");
      }

      return fichasSalvas;
    } catch (erro) {
      console.error(
        "Erro ao carregar as fichas de treino:",
        erro
      );

      return JSON.parse(
        JSON.stringify(fichasTreinoPadrao)
      );
    }
  }
  
  // Salva as fichas no dispositivo
  function salvarFichasTreino() {
    try {
      localStorage.setItem(
        CHAVE_FICHAS_TREINO,
        JSON.stringify(fichasTreino)
      );

      return true;
    } catch (erro) {
      console.error(
        "Erro ao salvar as fichas de treino:",
        erro
      );

      return false;
    }
  }
  
  // Recupera as fichas ao iniciar o módulo
  Object.assign(fichasTreino, carregarFichasTreino());

  // ABRIR FICHAS DE TRENO
  function abrirFichaTreino(treino, modoEdicao = false) {
    const ficha = fichasTreino[treino];
    const acoesFicha = document.getElementById("acoesFichaTreino");
    
    acoesFicha.style.display = modoEdicao ? "flex" : "none";

    console.log("Modo edição:", modoEdicao);
    console.log("Ações da ficha:", acoesFicha);
    console.log("Display das ações:", acoesFicha.style.display);
    
    document.getElementById("btnSalvarFicha").style.display = "inline-block";
    document.getElementById("btnCancelarEdicaoFicha").style.display = "inline-block";
    
    window.treinoEmEdicao = modoEdicao ? treino : null;

    if (!ficha || !ficha.grupos) {
      console.error(
        "Ficha de treino inválida:",
        treino,
        ficha
      );
      return;
    }

    document.getElementById(
      "nomeFichaTreino"
    ).textContent =
      ficha.nome;

    document.getElementById(
      "descricaoFichaTreino"
    ).textContent =
      ficha.descricao;

    const container =
      document.getElementById(
        "conteudoFichaTreino"
      );

    container.innerHTML = "";

    Object.entries(
      ficha.grupos
    ).forEach(
      ([grupo, exercicios]) => {
        const grupoElemento =
          document.createElement("div");

        grupoElemento.className =
          "grupo-muscular";

        grupoElemento.innerHTML = `
          <h3>
            ${grupo}
          </h3>
        `;

        exercicios.forEach(
          exercicio => {
            const exercicioElemento = document.createElement("div");

            exercicioElemento.className = "exercicio-ficha";
            
            exercicioElemento.dataset.exercicio = exercicio.nome;
            
            exercicioElemento.innerHTML = `
              <strong>${exercicio.nome}</strong>
            
              <div class="campos-ficha">
                <div>
                  <label>Séries</label>
                  <input
                    type="number"
                    data-campo="series"
                    value="${exercicio.series}"
                    min="1"
                    ${modoEdicao ? "" : "disabled"}>
                </div>
            
                <span>×</span>
            
                <div>
                  <label>Repetições</label>
                  <input
                    type="text"
                    data-campo="repeticoes"
                    value="${exercicio.repeticoes}"
                    ${modoEdicao ? "" : "disabled"}>
                </div>
            
                <div>
                  <label>Carga</label>
                  <div class="campo-carga">
                    <input
                      type="number"
                      data-campo="carga"
                      value="${exercicio.carga ?? 0}"
                      min="0"
                      step="0.5"
                      ${modoEdicao ? "" : "disabled"}>
                    <span>kg</span>
                  </div>
                </div>
              </div>
            `;
            
            grupoElemento.appendChild(
              exercicioElemento
            );
          }
        );

        container.appendChild(
          grupoElemento
        );
      }
    );

    Object.values(telasModulos).forEach(modulo => {
      modulo.style.display = "none";
    });
    
    telasModulos.treino.style.display = "block";
    
    document.getElementById("cabecalhoDashboard").style.display = "none";
    document.getElementById("tituloDashboard").style.display = "none";

    document.getElementById("fichaTreino").style.display = "flex";

  }

  // SALVAR EDIÇÃO FICHA DE TREINO
  function salvarEdicaoFichaTreino() {
    const treino = window.treinoEmEdicao;

    if (!treino || !fichasTreino[treino]) {
      console.error("Nenhum treino selecionado para edição.");
      return;
    }

    const fichaElemento = document.getElementById("conteudoFichaTreino");
    const ficha = fichasTreino[treino];

    Object.entries(ficha.grupos).forEach(([nomeGrupo, exercicios]) => {
      exercicios.forEach(exercicio => {
        const elemento = Array.from(
          fichaElemento.querySelectorAll(".exercicio-ficha")
        ).find(el => el.dataset.exercicio === exercicio.nome);

        if (!elemento) return;

        const campo = nome =>
          elemento.querySelector(`[data-campo="${nome}"]`);

        const campoSeries = campo("series");
        const campoRepeticoes = campo("repeticoes");
        const campoCarga = campo("carga");

        if (!campoSeries || !campoRepeticoes || !campoCarga) {
          console.error("Campos não encontrados:", exercicio.nome);
          return;
        }

        exercicio.series = Number(campoSeries.value);
        exercicio.repeticoes = campoRepeticoes.value.trim();
        exercicio.carga = Number(campoCarga.value);
      });
    });

    if (!salvarFichasTreino()) {
      alert("Não foi possível salvar a ficha. Confira o espaço disponível no navegador.");
      return;
    }

    abrirFichaTreino(treino, false);
    alert("Ficha de treino salva com sucesso!");
  }

  document.querySelectorAll(
    ".card-treino"
  ).forEach(
    card => {
      card.addEventListener(
        "click",
        () => {
          const treino = card.dataset.treino;

          abrirFichaTreino(treino);
        }
      );
    }
  );

  // OBTER TREINO 
  function obterTreinoDoModal() {
    const nome = document
      .getElementById("modalNomeTreino")
      .textContent
      .trim()
      .toLowerCase();

    const nomesTreinos = {
      "push": "push",
      "pull": "pull",
      "lower a": "lowerA",
      "upper": "upper",
      "lower b": "lowerB"
    };

    return nomesTreinos[nome] || null;
  }
  
  document
    .getElementById("btnVisualizarFicha")
    .addEventListener("click", () => {
      const treino = obterTreinoDoModal();

      if (!treino || !fichasTreino[treino]) {
        console.error("Não foi possível identificar a ficha do modal.");
        return;
      }

      abrirFichaTreino(treino, false);

      document.getElementById("modalTreino").style.display = "none";
    });
  
  document
  .getElementById("btnEditarFicha")
  .addEventListener("click", () => {
    const treino = obterTreinoDoModal();

    if (!treino || !fichasTreino[treino]) {
      console.error("Não foi possível identificar a ficha do modal.");
      return;
    }

    abrirFichaTreino(treino, true);

    document.getElementById("modalTreino").style.display = "none";
  });

// ==========================================
// MÓDULO DE ALIMENTAÇÃO
// ==========================================
  let refeicaoAtual = null;
  
  let alimentosRefeicao = [];
  
  const formularioRefeicao = document.getElementById(
    "formularioRefeicao"
  );
  
  const modalRefeicao = document.getElementById(
    "modalRefeicao"
  );
  
  const botaoCancelarRefeicao = document.getElementById("cancelarRefeicao");
  
  botaoCancelarRefeicao.addEventListener(
    "click",
    () => {
      modalRefeicao.style.display = "none";
    }
  );

  modalRefeicao.addEventListener(
    "click",
    (evento) => {
      if (
        evento.target === modalRefeicao
      ) {
        modalRefeicao.style.display = "none";
      }
    }
  );

  console.log("Modal refeição:", modalRefeicao);
  
  const tituloRefeicao = document.getElementById(
    "tituloRefeicao"
  );
  
  const nomeRefeicao = {
    cafe: "Café da manhã",
    lanche: "Lanche da manhã",
    almoco: "Almoço",
    pre_treino: "Pré-treino",
    jantar: "Jantar",
    ceia: "Ceia"
  };
  
  document.querySelectorAll(".card-refeicao").forEach(card => {
    card.addEventListener("click", () => {
      const refeicao = card.dataset.refeicao;

      refeicaoAtual = refeicao;

      tituloRefeicao.textContent = nomeRefeicao[refeicao];

      modalRefeicao.style.display = "flex";
    });
  });

  const botaoSalvarRefeicao = document.getElementById(
    "salvarRefeicao"
  );
  
  const campoComidaRefeicao = document.getElementById(
    "comidaRefeicao"
  );
  
  const botaoAdicionarAlimento = document.getElementById(
    "adicionarAlimento"
  );
  
  const listaAlimentosRefeicao = document.getElementById(
    "listaAlimentosRefeicao"
  );

  botaoAdicionarAlimento.addEventListener("click", () => {
    const alimento = campoComidaRefeicao.value.trim();

    if (alimento === "") {
      alert("Digite um alimento.");
      return;
    }

    alimentosRefeicao.push(alimento);

    campoComidaRefeicao.value = "";

    listaAlimentosRefeicao.innerHTML = "";

    alimentosRefeicao.forEach((alimento, indice) => {
      const item = document.createElement("div");
  
      item.className = "item-alimento";
  
      item.innerHTML = `
        <span>• ${alimento}</span>

        <span
          class="remover-alimento"
          data-indice="${indice}">
          ×
        </span>
      `;

      listaAlimentosRefeicao.appendChild(item);
    });
  });

  listaAlimentosRefeicao.addEventListener(
    "click",
    evento => {
      if (
        !evento.target.classList.contains(
          "remover-alimento"
        )
      ) {
        return;
      }

      const indice =
      Number(
        evento.target.dataset.indice
      );

      alimentosRefeicao.splice(
        indice,
        1
      );

      listaAlimentosRefeicao.innerHTML = "";

      alimentosRefeicao.forEach(
        (alimento, indice) => {
          const item = document.createElement("div");

          item.className = "item-alimento";

          item.innerHTML = `
            <span>• ${alimento}</span>

            <span
              class="remover-alimento"
              data-indice="${indice}">
              ×
            </span>
          `;

          listaAlimentosRefeicao.appendChild(
            item
          );
        }
      );
    }
  );

  botaoSalvarRefeicao.addEventListener("click", () => {
    if (alimentosRefeicao.length === 0) {
      alert("Adicione pelo menos um alimento.");
      return;
    }

    const hoje = dataHoje();

    let alimentacao = JSON.parse(
      localStorage.getItem("alimentacao")
    ) || {};

    if (!alimentacao[hoje]) {
      alimentacao[hoje] = {};
    }

    alimentacao[hoje][refeicaoAtual] = alimentosRefeicao;

    localStorage.setItem(
      "alimentacao",
      JSON.stringify(alimentacao)
    );

    atualizarResumosAlimentacao();
    atualizarAlimentacaoRotina();

    alert("Refeição salva!");

    alimentosRefeicao = [];

    campoComidaRefeicao.value = "";

    listaAlimentosRefeicao.innerHTML = "";

    modalRefeicao.style.display =
    "none";
  });
  
  const listasAlimentacao = {
    cafe: "listaCafe",
    lanche: "listaLanche",
    almoco: "listaAlmoco",
    pre_treino: "listaPreTreino",
    jantar: "listaJantar",
    ceia: "listaCeia"
  };
  
  function atualizarResumosAlimentacao() {
    const hoje = dataHoje();

    const alimentacao = JSON.parse(
      localStorage.getItem("alimentacao")
    ) || {};

    const refeicoesHoje = alimentacao[hoje] || {};

    const resumos = {
      cafe: "Comece o dia com uma boa refeição.",
      lanche: "Uma opção rápida para o meio da manhã.",
      almoco: "Registre sua principal refeição do dia.",
      pre_treino: "Energia para o seu treino.",
      jantar: "Registre sua refeição da noite.",
      ceia: "Uma opção antes de dormir, se necessário."
    };

    const elementos = {
      cafe: document.getElementById("resumoCafe"),
      lanche: document.getElementById("resumoLanche"),
      almoco: document.getElementById("resumoAlmoco"),
      pre_treino: document.getElementById("resumoPreTreino"),
      jantar: document.getElementById("resumoJantar"),
      ceia: document.getElementById("resumoCeia")
    };

    Object.keys(elementos).forEach(
      refeicao => {
        const alimentos = refeicoesHoje[refeicao];

        if (alimentos) {
          elementos[refeicao].textContent =
            `✓ ${alimentos.length} ${
              alimentos.length === 1
              ? "item"
              : "itens"
            } registrado${alimentos.length === 1 ? "" : "s"}`
        } else {
          elementos[refeicao].textContent = resumos[refeicao];
        }
      }
    );
  
    Object.keys(listasAlimentacao).forEach(
      refeicao => {
        const lista =
        document.getElementById(
          listasAlimentacao[refeicao]
        );
  
        lista.innerHTML = "";
  
        const alimentos = refeicoesHoje[refeicao];
        
        if (!alimentos) {
          return;
        }
        
        const listaAlimentos =
        Array.isArray(alimentos)
        ? alimentos
        : [alimentos];
        
        listaAlimentos.forEach((alimento, indice) => {
          const item =
            document.createElement("div");
      
          item.className = "item-alimento";
      
          item.innerHTML = `
            <span>• ${alimento}</span>
    
            <span
              class="remover-alimento"
              data-indice="${indice}">
              ×
            </span>
          `;
      
          lista.appendChild(item);
        });
      }
    );
  }
  
  atualizarResumosAlimentacao();
  
  document.querySelectorAll(
    ".lista-alimentos"
  ).forEach(
    lista => {
      lista.addEventListener(
        "click",
        evento => {
          if (
            !evento.target.classList.contains(
              "remover-alimento"
            )
          ) {
            return;
          }

          const indice =
            Number(
              evento.target.dataset.indice
            );

          const refeicao =
            Object.keys(
                listasAlimentacao
            ).find(
              chave =>
              listasAlimentacao[chave] ===
              lista.id
            );

          const hoje = dataHoje();

          let alimentacao =
            JSON.parse(
              localStorage.getItem(
                "alimentacao"
              )
            ) || {};

          const alimentosSalvos = alimentacao[hoje][refeicao];
          
          const listaAlimentos =
          Array.isArray(alimentosSalvos)
          ? alimentosSalvos
          : [alimentosSalvos];
          
          listaAlimentos.splice(
            indice,
            1
          );
          
          if (listaAlimentos.length === 0) {
            delete alimentacao[hoje][refeicao];
          } else {
            alimentacao[hoje][refeicao] = listaAlimentos;
          }

          localStorage.setItem(
            "alimentacao",
            JSON.stringify(
              alimentacao
            )
          );

          atualizarResumosAlimentacao();
        }
      );
    }
  );

  // ÁGUA — CONTROLE DE HIDRATAÇÃO
    const META_AGUA = 2000;

    // Painel Alimentação
    const totalAgua = document.getElementById("totalAgua");
    const metaAguaTexto = document.getElementById("metaAguaTexto");
    const progressoAgua = document.getElementById("progressoAgua");
    const barraAgua = document.getElementById("barraAgua");
    const percentualAgua = document.getElementById("percentualAgua");
    const mensagemAgua = document.getElementById("mensagemAgua");
    const btnDesfazerAgua = document.getElementById("btnDesfazerAgua");

    // Painel Hábitos
    const totalAguaHabitos = document.getElementById("totalAguaHabitos");
    const metaAguaHabitos = document.getElementById("metaAguaHabitos");
    const progressoAguaHabitos = document.getElementById("progressoAguaHabitos");
    const barraAguaHabitos = document.getElementById("barraAguaHabitos");
    const percentualAguaHabitos = document.getElementById("percentualAguaHabitos");
    const mensagemAguaHabitos = document.getElementById("mensagemAguaHabitos");
    const btnDesfazerAguaHabitos = document.getElementById("btnDesfazerAguaHabitos");

    // Recupera os registros existentes sem apagar o histórico.
    function obterRegistrosAgua() {
        return JSON.parse(localStorage.getItem("registroAgua") || "{}");
    }

    // Atualiza os dois painéis com o mesmo registro.
    function atualizarPainelAgua() {
      const hoje = dataHoje();
      const registros = obterRegistrosAgua();

      if (!registros[hoje]) {
        registros[hoje] = {
          total: 0,
          adicoes: []
        };
      }

      const registro = registros[hoje];

      // Proteção para registros antigos ou incompletos.
      if (!Array.isArray(registro.adicoes)) {
        registro.adicoes = [];
      }

      if (typeof registro.total !== "number") {
        registro.total = 0;
      }

      const percentual = Math.round(
        (registro.total / META_AGUA) * 100
      );

      const percentualVisual = Math.min(percentual, 100);

      const mensagem = registro.total === 0
      ? "Vamos começar a cuidar da sua hidratação!"
      : registro.total >= META_AGUA
      ? "Meta diária atingida! 💧"
      : `Faltam ${META_AGUA - registro.total} ml para sua meta.`;

      // Atualiza Alimentação e Hábitos, se os elementos existirem.
      const paineis = [
        {
          total: totalAgua,
          meta: metaAguaTexto,
          progresso: progressoAgua,
          barra: barraAgua,
          percentual: percentualAgua,
          mensagem: mensagemAgua,
          desfazer: btnDesfazerAgua
        },
        {
          total: totalAguaHabitos,
          meta: metaAguaHabitos,
          progresso: progressoAguaHabitos,
          barra: barraAguaHabitos,
          percentual: percentualAguaHabitos,
          mensagem: mensagemAguaHabitos,
          desfazer: btnDesfazerAguaHabitos
        }
      ];

      paineis.forEach(painel => {
        if (painel.total) {
          painel.total.textContent = `${registro.total} ml`;
        }

        if (painel.meta) {
          painel.meta.textContent =
            `de ${META_AGUA.toLocaleString("pt-BR")} ml`;
        }

        if (painel.progresso) {
          painel.progresso.setAttribute(
            "aria-valuenow",
            registro.total
          );
        }

        if (painel.barra) {
          painel.barra.style.width = `${percentualVisual}%`;
        }

        if (painel.percentual) {
          painel.percentual.textContent = `${percentual}% da meta`;
        }

        if (painel.mensagem) {
          painel.mensagem.textContent = mensagem;
        }

        if (painel.desfazer) {
          painel.desfazer.hidden = registro.adicoes.length === 0;
        }
      });

      localStorage.setItem("registroAgua", JSON.stringify(registros));
    }

    // Registra uma quantidade de água para o dia atual.
    function adicionarAgua(quantidade) {
      const hoje = dataHoje();
      const registros = obterRegistrosAgua();

      if (!registros[hoje]) {
        registros[hoje] = {
          total: 0,
          adicoes: []
        };
      }

      if (!Array.isArray(registros[hoje].adicoes)) {
        registros[hoje].adicoes = [];
      }

      registros[hoje].total += quantidade;
      registros[hoje].adicoes.push(quantidade);

      localStorage.setItem("registroAgua", JSON.stringify(registros));

      atualizarPainelAgua();
    }

    // Botões do painel Alimentação.
    document.querySelectorAll(".btn-adicionar-agua").forEach(botao => {
      botao.addEventListener("click", () => {
        adicionarAgua(Number(botao.dataset.ml));
      });
    });

    // Botões do painel Hábitos.
    document.querySelectorAll(".btn-adicionar-agua-habitos").forEach(botao => {
      botao.addEventListener("click", () => {
        adicionarAgua(Number(botao.dataset.ml));
      });
    });

    // Desfaz a última adição do dia, em qualquer um dos painéis.
    function desfazerAgua() {
      const hoje = dataHoje();
      const registros = obterRegistrosAgua();
      const registro = registros[hoje];

      if (!registro || !Array.isArray(registro.adicoes) ||
        registro.adicoes.length === 0) {
        return;
      }

      const ultimaAdicao = registro.adicoes.pop();

      registro.total = Math.max(0, registro.total - ultimaAdicao);

      localStorage.setItem("registroAgua", JSON.stringify(registros));

      atualizarPainelAgua();
    }

    if (btnDesfazerAgua) {
      btnDesfazerAgua.addEventListener("click", desfazerAgua);
    }
  
    if (btnDesfazerAguaHabitos) {
      btnDesfazerAguaHabitos.addEventListener("click", desfazerAgua);
    }
  
    // Inicializa os dois painéis.
    atualizarPainelAgua();

// ==========================================
// MÓDULO DE FINANÇAS
// ==========================================

let transacoes =
    JSON.parse(localStorage.getItem("transacoes")) || [];

let transacaoEditando = null;

const btnNovaTransacao =
document.getElementById("btnNovaTransacao");
const modalTransacao =
document.getElementById("modalTransacao");
const salvarTransacao =
document.getElementById("salvarTransacao");
const cancelarTransacao =
document.getElementById("cancelarTransacao");
const tipoTransacao =
document.getElementById("tipoTransacao");
const descricaoTransacao =
document.getElementById("descricaoTransacao");
const valorTransacao =
document.getElementById("valorTransacao");
const categoriaTransacao =
document.getElementById("categoriaTransacao");
const dataTransacao =
document.getElementById("dataTransacao");
const listaTransacoes =
document.getElementById("listaTransacoes");

btnNovaTransacao.addEventListener("click", () => {

    modalTransacao.classList.add("ativo");

});


cancelarTransacao.addEventListener("click", () => {

    modalTransacao.classList.remove("ativo");

    transacaoEditando = null;

});

// ==========================================
// SALVAR TRANSAÇÃO
// ==========================================

salvarTransacao.addEventListener("click", () => {

    const tipo = tipoTransacao.value;
    const descricao = descricaoTransacao.value.trim();
    const valor = Number(valorTransacao.value);
    const categoria = categoriaTransacao.value;
    const data = dataTransacao.value;

  if (transacaoEditando !== null) {

    const transacao =
        transacoes.find(
            item => item.id === transacaoEditando
        );


    if (transacao) {

        transacao.tipo = tipo;
        transacao.descricao = descricao;
        transacao.valor = valor;
        transacao.categoria = categoria;
        transacao.data = data;

    }


    localStorage.setItem(
        "transacoes",
        JSON.stringify(transacoes)
    );


    transacaoEditando = null;


    modalTransacao.classList.remove("ativo");


    descricaoTransacao.value = "";
    valorTransacao.value = "";
    dataTransacao.value = "";


    renderizarTransacoes();
    atualizarResumoFinanceiro();

    return;
}

    // Verificar campos obrigatórios
    if (!descricao || !valor || !data) {

        alert("Preencha todos os campos.");

        return;

    }


    const novaTransacao = {

        id: Date.now(),

        tipo: tipo,

        descricao: descricao,

        valor: valor,

        categoria: categoria,

        data: data

    };


    transacoes.push(novaTransacao);


    localStorage.setItem(
        "transacoes",
        JSON.stringify(transacoes)
    );


    modalTransacao.classList.remove("ativo");


    // Limpar formulário

    descricaoTransacao.value = "";

    valorTransacao.value = "";

    dataTransacao.value = "";

  
    renderizarTransacoes();
    atualizarResumoFinanceiro();

});

// ==========================================
// RENDERIZAR TRANSAÇÕES
// ==========================================

function renderizarTransacoes() {

    listaTransacoes.innerHTML = "";


    if (transacoes.length === 0) {

        listaTransacoes.innerHTML = `
            <p class="estado-vazio-financeiro">
                Nenhuma movimentação registrada.
            </p>
        `;

        return;

    }


    transacoes.forEach(transacao => {

        const item = document.createElement("div");

        item.className =
            `transacao ${transacao.tipo}`;


        item.innerHTML = `

            <div class="transacao-info">

                <span class="transacao-descricao">
                    ${transacao.descricao}
                </span>

                <span class="transacao-categoria">
                    ${transacao.categoria}
                </span>

                <span class="transacao-data">
                    ${transacao.data}
                </span>

            </div>


            <span class="transacao-valor">

                ${transacao.tipo === "entrada" ? "+" : "-"}
                R$ ${transacao.valor.toFixed(2).replace(".", ",")}

            </span>


            <div class="acoes-transacao">

              <button
                  class="btn-editar-transacao"
                  data-id="${transacao.id}"
                  title="Editar">
          
                  ✏️
          
              </button>
          
          
              <button
                  class="btn-excluir-transacao"
                  data-id="${transacao.id}"
                  title="Excluir">
          
                  🗑️
          
              </button>
            
            </div>

        `;


        listaTransacoes.appendChild(item);

    });

    document
      .querySelectorAll(".btn-editar-transacao")
      .forEach(botao => {
  
          botao.addEventListener("click", () => {
  
              const id =
                  Number(botao.dataset.id);
  
  
              const transacao =
                  transacoes.find(
                      item => item.id === id
                  );
  
  
              if (!transacao) {
                  return;
              }
  
  
              transacaoEditando = id;
  
  
              tipoTransacao.value =
                  transacao.tipo;
  
              descricaoTransacao.value =
                  transacao.descricao;
  
              valorTransacao.value =
                  transacao.valor;
  
              categoriaTransacao.value =
                  transacao.categoria;
  
              dataTransacao.value =
                  transacao.data;
  
  
              modalTransacao.classList.add("ativo");
  
          });
  
      });
    
    document
      .querySelectorAll(".btn-excluir-transacao")
      .forEach(botao => {

          botao.addEventListener("click", () => {

              const id =
                  Number(botao.dataset.id);


              transacoes =
                  transacoes.filter(
                      transacao =>
                          transacao.id !== id
                  );


              localStorage.setItem(
                  "transacoes",
                  JSON.stringify(transacoes)
              );


              renderizarTransacoes();

              atualizarResumoFinanceiro();

          });

      });

}

  // ATUALIZAR RESUMO FINANCEIRO
  function atualizarResumoFinanceiro() {
    
    let totalEntradas = 0;
    let totalSaidas = 0;

    // MOVIMENTAÇÕES
    transacoes.forEach(transacao => {
        if (transacao.tipo === "entrada") {
          totalEntradas += transacao.valor;
        }

        if (transacao.tipo === "saida") {
          totalSaidas += transacao.valor;
        }
    });


    // CONTAS PAGAS
    contas.forEach(conta => {
        if (conta.paga) {
          totalSaidas += conta.valor;
        }
    });


    // CALCULAR SALDO
    const saldo =
      totalEntradas - totalSaidas;

    // ATUALIZAR TELA
    document.getElementById("totalEntradas").textContent =
      `R$ ${totalEntradas.toFixed(2).replace(".", ",")}`;

    document.getElementById("totalSaidas").textContent =
      `R$ ${totalSaidas.toFixed(2).replace(".", ",")}`;

    document.getElementById("saldoFinanceiro").textContent =
      `R$ ${saldo.toFixed(2).replace(".", ",")}`;
  }

  // CONTAS
  let contas =
  JSON.parse(localStorage.getItem("contas")) || [];
  let contaEditando = null;
  
  const btnNovaConta =
  document.getElementById("btnNovaConta");
  const modalConta =
  document.getElementById("modalConta");
  const salvarConta =
  document.getElementById("salvarConta");
  const cancelarConta =
  document.getElementById("cancelarConta");
  const descricaoConta =
  document.getElementById("descricaoConta");
  const valorConta =
  document.getElementById("valorConta");
  const categoriaConta =
  document.getElementById("categoriaConta");
  const areaComprasCartao =
    document.getElementById("areaComprasCartao");

  categoriaConta.addEventListener("change", () => {
    if (categoriaConta.value === "Cartão") {
      areaComprasCartao.style.display = "block";
      renderizarComprasCartao();
      atualizarValorContaCartao();
    } else {
      areaComprasCartao.style.display = "none";
    }
  });

  let comprasCartao = [];

  const listaComprasCartao =
    document.getElementById("listaComprasCartao");
  const btnAdicionarCompraCartao =
    document.getElementById("btnAdicionarCompraCartao");
  const totalComprasCartao =
    document.getElementById("totalComprasCartao");
  const descricaoCompraCartao =
    document.getElementById("descricaoCompraCartao");
  const valorCompraCartao =
    document.getElementById("valorCompraCartao");
  
  btnAdicionarCompraCartao.addEventListener("click", () => {
    const descricao = descricaoCompraCartao.value.trim();
    const valor = Number(valorCompraCartao.value);

    if (!descricao || valor <= 0 || !Number.isFinite(valor)) {
      alert("Informe a descrição e um valor válido para a compra.");
      return;
    }

    comprasCartao.push({
      id: Date.now(),
      descricao: descricao,
      valor: valor
    });

    descricaoCompraCartao.value = "";
    valorCompraCartao.value = "";

    renderizarComprasCartao();
    atualizarValorContaCartao();
    descricaoCompraCartao.focus();
  });

  const vencimentoConta =
  document.getElementById("vencimentoConta");
  const pagaConta =
  document.getElementById("pagaConta");
  const listaContas =
  document.getElementById("listaContas");

  // ATUALIZAR O VALOR CONTA CARTÃO
  function atualizarValorContaCartao() {
    if (categoriaConta.value !== "Cartão") {
      return;
    }

    const total = comprasCartao.reduce(
      (soma, compra) => soma + compra.valor,
      0
    );

    valorConta.value = total.toFixed(2);
  }

  // REDERIZAR COMPRAS CARTÃO
  function renderizarComprasCartao() {
    listaComprasCartao.innerHTML = "";

    if (comprasCartao.length === 0) {
      listaComprasCartao.innerHTML = `
        <p>Nenhuma compra adicionada.</p>
      `;
      totalComprasCartao.textContent =
        "Total das compras: R$ 0,00";
      return;
    }

    let total = 0;

    comprasCartao.forEach(compra => {
        total += compra.valor;
        const item =
          document.createElement("div");
        item.innerHTML = `
          <span>
            ${compra.descricao}
            — R$ ${compra.valor.toFixed(2).replace(".", ",")}
          </span>

          <button
            type="button"
            class="btn-excluir-compra-cartao"
            data-id="${compra.id}"
          >
            🗑️
          </button>
        `;

        listaComprasCartao.appendChild(item);

    });

    totalComprasCartao.textContent =
      `Total das compras: R$ ${total.toFixed(2).replace(".", ",")}`;

    document
      .querySelectorAll(".btn-excluir-compra-cartao")
      .forEach(botao => {

        botao.addEventListener("click", () => {
          const id =
              Number(botao.dataset.id);

          comprasCartao =
              comprasCartao.filter(
                compra => compra.id !== id
              );

          renderizarComprasCartao();
          atualizarValorContaCartao();
        });
      });
  }

  // ABRIR MODAL DE NOVA CONTA
  btnNovaConta.addEventListener("click", () => {
    contaEditando = null;
    comprasCartao = [];

    descricaoConta.value = "";
    valorConta.value = "";
    categoriaConta.value = "Alimentação";
    vencimentoConta.value = "";
    pagaConta.checked = false;

    areaComprasCartao.style.display = "none";
    renderizarComprasCartao();

    modalConta.classList.add("ativo");
  });

  // CANCELAR
  cancelarConta.addEventListener("click", () => {
    modalConta.classList.remove("ativo");

    contaEditando = null;
    comprasCartao = [];

    renderizarComprasCartao();
  });

  // SALVAR CONTA
  salvarConta.addEventListener("click", () => {
      const descricao =
        descricaoConta.value.trim();
      const valor =
        Number(valorConta.value);
      const categoria =
        categoriaConta.value;
      const vencimento =
        vencimentoConta.value;
      const paga =
        pagaConta.checked;

      // Verificar campos obrigatórios
      if (!descricao || !valor || !vencimento) {
        alert("Preencha todos os campos.");
        return;
      }
  
      if (contaEditando !== null) {
        const conta =
          contas.find(
            item => item.id === contaEditando
          );
    
        if (conta) {
          conta.descricao = descricao;
          conta.valor = valor;
          conta.categoria = categoria;
          conta.vencimento = vencimento;
          conta.paga = paga;
      
          conta.compras = categoria === "Cartão"
              ? [...comprasCartao]
              : [];
        }
    
        localStorage.setItem(
          "contas",
          JSON.stringify(contas)
        );
    
        contaEditando = null;
    
        modalConta.classList.remove("ativo");
    
        descricaoConta.value = "";
        valorConta.value = "";
        vencimentoConta.value = "";
        pagaConta.checked = false;
    
        renderizarContas();
        atualizarResumoContas();
        renderizarTransacoes();
        atualizarResumoFinanceiro();
    
        return;
      }
  
  
      const novaConta = {
        id: Date.now(),
        descricao: descricao,
        valor: valor,
        categoria: categoria,
        vencimento: vencimento,
        paga: paga,
        
        compras: categoria === "Cartão"
        ? [...comprasCartao]
        : []
      };
  
  
      contas.push(novaConta);
  
  
      localStorage.setItem(
        "contas",
        JSON.stringify(contas)
      );
  
  
      modalConta.classList.remove("ativo");
  
  
      // Limpar formulário
  
      descricaoConta.value = "";
  
      valorConta.value = "";
  
      vencimentoConta.value = "";
  
      pagaConta.checked = false;
  
  
      renderizarContas();
  
  });

// ==========================================
// RENDERIZAR CONTAS
// ==========================================
function renderizarContas() {
  listaContas.innerHTML = "";

  if (contas.length === 0) {
    listaContas.innerHTML = `
      <p class="estado-vazio-financeiro">
        Nenhuma conta cadastrada.
      </p>
    `;

    return;
  }

  const hoje = new Date();

  hoje.setHours(0, 0, 0, 0);

  contas.forEach(conta => {
    let statusTexto;
    let classeStatus;

    if (conta.paga) {
      statusTexto = "🟢 Paga";
      classeStatus = "paga";
    } else {
      const vencimento =
        new Date(conta.vencimento + "T00:00:00");

      if (vencimento < hoje) {
        statusTexto = "🔴 Atrasada";
        classeStatus = "atrasada";
      } else {
        statusTexto = "🟡 Pendente";
        classeStatus = "pendente";
      }
    }

    const item = document.createElement("div");
    item.className = "conta";

    item.innerHTML = `
      <div class="conta-info">
        <span class="conta-descricao">
          ${conta.descricao}
        </span>

        <span class="conta-detalhes">
          ${conta.categoria}
          •
          R$ ${conta.valor.toFixed(2).replace(".", ",")}
          •
          Vencimento: ${conta.vencimento}
        </span>
      </div>

      <div class="acoes-conta"
        <span class="status-conta ${classeStatus}">
          ${statusTexto}
        </span>
    
        <label class="checkbox-pagar-conta">
          <input
            type="checkbox"
            class="checkbox-conta-paga"
            data-id="${conta.id}"
            ${conta.paga ? "checked" : ""}
          >
          Pago
        </label>
    
        <button
          class="btn-editar-conta"
          data-id="${conta.id}"
          title="Editar">
          ✏️
        </button>
    
        <button
          class="btn-excluir-conta"
          data-id="${conta.id}"
          title="Excluir">
          🗑️
        </button>
      </div>
    `;

    listaContas.appendChild(item);
  });

  // listener do checkbox
  document.querySelectorAll(".checkbox-conta-paga").forEach(checkbox => {
    checkbox.addEventListener("change", () => {
      const id = Number(checkbox.dataset.id);
      const conta = contas.find(item => item.id === id);

      if (!conta) {
        return;
      }

      conta.paga = checkbox.checked;

      localStorage.setItem(
        "contas",
        JSON.stringify(contas)
      );

      renderizarContas();
      atualizarResumoContas();
      atualizarResumoFinanceiro();
    });
  });

  // listener do editar
  document.querySelectorAll(".btn-editar-conta").forEach(botao => {
    botao.addEventListener("click", () => {
      const id = Number(botao.dataset.id);
      const conta = contas.find(item => item.id === id);

      if (!conta) {
        return;
      }

      contaEditando = id;

      descricaoConta.value = conta.descricao;
      valorConta.value = conta.valor;
      categoriaConta.value = conta.categoria;
      vencimentoConta.value = conta.vencimento;
      pagaConta.checked = conta.paga;

      // Recuperar as compras da conta
      comprasCartao = Array.isArray(conta.compras)
        ? [...conta.compras]
        : [];
      
      // Mostrar a área somente para cartões
      areaComprasCartao.style.display = conta.categoria === "Cartão" ? "block" : "none";
      
      renderizarComprasCartao();
      
      modalConta.classList.add("ativo");
    });
  });

  // listener do excluir
  document.querySelectorAll(".btn-excluir-conta").forEach(botao => {
    botao.addEventListener("click", () => {
      const id = Number(botao.dataset.id);
      const confirmar = confirm("Deseja excluir esta conta?");

      if (!confirmar) {
        return;
      }

      contas = contas.filter(conta => conta.id !== id);

      localStorage.setItem("contas",JSON.stringify(contas));

      renderizarContas();
      atualizarResumoContas();
    });
  });
}

renderizarContas();
atualizarResumoContas();

  // ATUALIZAR RESUMO DAS CONTAS
  function atualizarResumoContas() {
    let atrasadas = 0;
    let pendentes = 0;
    let pagas = 0;

    const hoje = new Date();

    hoje.setHours(0, 0, 0, 0);

    contas.forEach(conta => {
      if (conta.paga) {
        pagas++;
        return;
      }

      const vencimento = new Date(conta.vencimento + "T00:00:00");

      if (vencimento < hoje) {
        atrasadas++;
      } else {
        pendentes++;
      }
    });

    document.getElementById("contasAtrasadas").textContent = `🔴 ${atrasadas} atrasadas`;
    document.getElementById("contasPendentes").textContent = `🟡 ${pendentes} pendentes`;
    document.getElementById("contasPagas").textContent = `🟢 ${pagas} pagas`;
  }




// ==========================================
// MÓDULO DE TRABALHO
// ==========================================
  

// ==========================================
// MÓDULO DE LEITURA
// ==========================================
  let livrosLeitura =
    JSON.parse(
      localStorage.getItem("livrosLeitura")
    ) || [];
  
  const btnNovoLivroLeitura =
    document.getElementById(
      "btnNovoLivroLeitura"
    );
  
  const modalNovoLivroLeitura =
    document.getElementById(
      "modalNovoLivroLeitura"
    );
  
  const nomeLivroLeitura =
    document.getElementById(
      "nomeLivroLeitura"
    );
  
  const autorLivroLeitura =
    document.getElementById(
      "autorLivroLeitura"
    );
  
  const totalPaginasLivroLeitura =
    document.getElementById(
      "totalPaginasLivroLeitura"
    );
  
  const paginaAtualLivroLeitura =
    document.getElementById(
      "paginaAtualLivroLeitura"
    );
  
  const dataInicioLivroLeitura =
    document.getElementById(
      "dataInicioLivroLeitura"
    );
  
  const btnCancelarNovoLivroLeitura =
    document.getElementById(
      "btnCancelarNovoLivroLeitura"
    );
  
  const btnSalvarNovoLivroLeitura =
    document.getElementById(
      "btnSalvarNovoLivroLeitura"
    );
  
  
  // ABRIR MODAL  
  btnNovoLivroLeitura.addEventListener(
    "click",
    () => {

      nomeLivroLeitura.value = "";
      autorLivroLeitura.value = "";
      totalPaginasLivroLeitura.value = "";
      paginaAtualLivroLeitura.value = 0;

      dataInicioLivroLeitura.value =
        obterDataHojeTrabalho();

      modalNovoLivroLeitura.style.display =
        "flex";
    }
  );
  
  
  // CANCELAR
  btnCancelarNovoLivroLeitura.addEventListener(
    "click",
    () => {

      modalNovoLivroLeitura.style.display =
        "none";

    }
  );
  
  
  // SALVAR LIVRO
  btnSalvarNovoLivroLeitura.addEventListener(
    "click",
    () => {

      const nome =
        nomeLivroLeitura.value.trim();

      const autor =
        autorLivroLeitura.value.trim();

      const totalPaginas =
        Number(
            totalPaginasLivroLeitura.value
        );

      const paginaAtual =
        Number(
            paginaAtualLivroLeitura.value
        );

      const dataInicio =
        dataInicioLivroLeitura.value;


      if (!nome) {

        alert(
            "Digite o nome do livro."
        );

        return;
      }


      if (!totalPaginas || totalPaginas <= 0) {

        alert(
            "Digite o total de páginas."
        );

        return;
      }


      if (
        paginaAtual < 0 ||
        paginaAtual > totalPaginas
      ) {

        alert(
          "A página atual precisa estar entre 0 e o total de páginas."
        );

          return;
      }


      const progresso =
        Math.round(
          (
            paginaAtual /
            totalPaginas
          ) * 100
        );


      const novoLivro = {
        id: Date.now(),

        nome: nome,

        autor: autor,

        totalPaginas:
          totalPaginas,

        paginaAtual:
          paginaAtual,

        progresso:
          progresso,

        dataInicio:
          dataInicio,

        dataConclusao:
          null,

        status:
          paginaAtual >= totalPaginas
            ? "concluido"
            : paginaAtual > 0
              ? "em_andamento"
              : "nao_iniciado",

        historico:
          []

      };

      livrosLeitura.push(
        novoLivro
      );

      localStorage.setItem(
        "livrosLeitura",
        JSON.stringify(
          livrosLeitura
        )
      );

      modalNovoLivroLeitura.style.display =
        "none";

      renderizarLivrosLeitura();
      atualizarResumoLeituraRotina();

    }
  );

  // RENDERIZAR LIVROS
  function renderizarLivrosLeitura() {
    const lista =
      document.getElementById(
        "listaLivrosLeitura"
      );

    const livroAtual =
      document.getElementById(
        "livroAtualLeitura"
      );

    if (!lista || !livroAtual) {
      return;
    }


    lista.innerHTML = "";
    livroAtual.innerHTML = "";


    // NENHUM LIVRO
    if (livrosLeitura.length === 0) {

      livroAtual.innerHTML = `
        <p class="estado-vazio-leitura">
          Nenhum livro em andamento.
        </p>
      `;

      lista.innerHTML = `
        <p class="estado-vazio-leitura">
          Nenhum livro cadastrado.
        </p>
      `;

      return;
    }


    // LIVRO ATUAL
    const livroAtualLeitura =
      livrosLeitura.find(
        livro =>
          livro.status ===
          "em_andamento"
      );


    if (livroAtualLeitura) {
      
      livroAtual.innerHTML = `
        <div class="card-livro-atual">
          <h3>
            📖 ${livroAtualLeitura.nome}
          </h3>

          ${
            livroAtualLeitura.autor
              ? `
                  <p>
                    ✍️ ${livroAtualLeitura.autor}
                  </p>
                `
              : ""
          }

          <p>
            📄
            ${livroAtualLeitura.paginaAtual}
            /
            ${livroAtualLeitura.totalPaginas}
            páginas
          </p>

          <div class="progresso-leitura">
            <div
              class="barra-progresso-leitura"
              style="
                  width: ${livroAtualLeitura.progresso}%;
              "
            ></div>
          </div>

          <strong>
            ${livroAtualLeitura.progresso}%
            concluído
          </strong>

          <button
            class="btn-atualizar-progresso-leitura"
            data-id="${livroAtualLeitura.id}"
          >
            📖 Atualizar progresso
          </button>
        </div>
      `;

    } else {
      livroAtual.innerHTML = `
        <p class="estado-vazio-leitura">
          Nenhum livro em andamento.
        </p>
      `;
    }

    // LISTA DE LIVROS
    livrosLeitura.forEach(
      livro => {
        const item =
        document.createElement(
          "div"
        );

        item.className = "item-livro-leitura";

        let statusTexto = "⚪ Não iniciado";

        if (
          livro.status ===
          "em_andamento"
        ) {
          statusTexto =
            "🟡 Em andamento";
        } else if (
          livro.status ===
          "concluido"
        ) {
          statusTexto = "🟢 Concluído";
        }

        item.innerHTML = `
          <div>
            <strong>
              ${livro.nome}
            </strong>
  
            ${
              livro.autor
              ? `
                  <p>
                    ${livro.autor}
                  </p>
                `
              : ""
            }
  
            <p>
              📄
              ${livro.paginaAtual}
              /
              ${livro.totalPaginas}
              páginas
              ·
              ${livro.progresso}%
            </p>
  
            <span>
              ${statusTexto}
            </span>
             
            <div class="acoes-livro-leitura">
              <button
                class="btn-menu-livro-leitura"
                data-id="${livro.id}"
                aria-label="Opções do livro"
                aria-expanded="false"
              >
                ⋮
              </button>
            
              <div
                class="menu-livro-leitura"
                hidden
              >
                <button
                  class="btn-editar-livro-leitura"
                  data-id="${livro.id}"
                >
                  Editar
                </button>
              </div>
            </div>
          </div>
        `;

        lista.appendChild(
          item
        );
      }
    );
  }

  // MENU DE OPÇÕES DOS LIVROS
  document.addEventListener("click", evento => {
    const botaoMenu = evento.target.closest(
      ".btn-menu-livro-leitura"
    );

    // Clique nos três pontinhos
    if (botaoMenu) {
      const acoes = botaoMenu.closest(
        ".acoes-livro-leitura"
      );

      const menu = acoes.querySelector(
        ".menu-livro-leitura"
      );

      const vaiAbrir = menu.hidden;

      // Fecha os outros menus
      document.querySelectorAll(
        ".menu-livro-leitura"
      ).forEach(outroMenu => {
        outroMenu.hidden = true;
      });

      document.querySelectorAll(
        ".btn-menu-livro-leitura"
      ).forEach(outroBotao => {
        outroBotao.setAttribute(
          "aria-expanded",
          "false"
        );
      });

      // Abre ou fecha o menu clicado
      menu.hidden = !vaiAbrir;

      botaoMenu.setAttribute(
        "aria-expanded",
        String(vaiAbrir)
      );

      return;
    }

    // Fecha o menu ao clicar fora dele
    if (!evento.target.closest(".acoes-livro-leitura")) {
      document.querySelectorAll(
        ".menu-livro-leitura"
      ).forEach(menu => {
        menu.hidden = true;
      });

      document.querySelectorAll(
        ".btn-menu-livro-leitura"
      ).forEach(botao => {
        botao.setAttribute(
          "aria-expanded",
          "false"
        );
      });
    }
  });


  // ABRIR, FECHAR E SALVAR MODAL DE EDIÇÃO DO LIVRO

  const modalEditarLivro = document.getElementById(
    "modalEditarLivroLeitura"
  );

  const formEditarLivro = document.getElementById(
    "formEditarLivroLeitura"
  );

  function fecharModalLivroLeitura() {
    modalEditarLivro.hidden = true;
  }

  // Abrir o modal ao clicar em Editar
  document.addEventListener("click", evento => {
    const botao = evento.target.closest(
      ".btn-editar-livro-leitura"
    );

    if (!botao) return;

    const id = Number(botao.dataset.id);

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    document.getElementById("editarLivroId").value =
      livro.id;

    document.getElementById("editarLivroNome").value =
      livro.nome || "";

    document.getElementById("editarLivroAutor").value =
      livro.autor || "";

    document.getElementById("editarLivroPaginaAtual").value =
      livro.paginaAtual ?? 0;

    document.getElementById("editarLivroTotalPaginas").value =
      livro.totalPaginas ?? 1;

    // Fecha o menu dos três pontinhos
    document.querySelectorAll(
      ".menu-livro-leitura"
    ).forEach(menu => {
      menu.hidden = true;
    });

    modalEditarLivro.hidden = false;

    document.getElementById("editarLivroNome").focus();
  });

  // Fechar pelo botão X
  document.getElementById(
    "fecharModalEditarLivro"
  ).addEventListener("click", fecharModalLivroLeitura);

  // Fechar pelo botão Cancelar
  document.getElementById(
    "cancelarEdicaoLivro"
  ).addEventListener("click", fecharModalLivroLeitura);

  // Fechar clicando no fundo escuro
  modalEditarLivro.addEventListener("click", evento => {
    if (evento.target === modalEditarLivro) {
      fecharModalLivroLeitura();
    }
  });

  // Salvar alterações
  formEditarLivro.addEventListener("submit", evento => {
    evento.preventDefault();

    const id = Number(
      document.getElementById("editarLivroId").value
    );

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    const nome = document.getElementById(
      "editarLivroNome"
    ).value.trim();

    const autor = document.getElementById(
      "editarLivroAutor"
    ).value.trim();

    const paginaAtual = Number(
      document.getElementById("editarLivroPaginaAtual").value
    );

    const totalPaginas = Number(
      document.getElementById("editarLivroTotalPaginas").value
    );

    if (
      !nome ||
      !Number.isInteger(paginaAtual) ||
      !Number.isInteger(totalPaginas) ||
      paginaAtual < 0 ||
      totalPaginas < 1 ||
      paginaAtual > totalPaginas
    ) {
      alert("Confira o nome e as páginas informadas.");
      return;
    }

    livro.nome = nome;
    livro.autor = autor;
    livro.paginaAtual = paginaAtual;
    livro.totalPaginas = totalPaginas;

    livro.progresso = Math.round(
      (paginaAtual / totalPaginas) * 100
    );

    // Atualiza o status conforme o progresso
    if (paginaAtual >= totalPaginas) {
      livro.status = "concluido";
      livro.dataConclusao =
        livro.dataConclusao || obterDataHojeTrabalho();
    } else if (paginaAtual > 0) {
      livro.status = "em_andamento";
      delete livro.dataConclusao;
    } else {
      livro.status = "nao_iniciado";
      delete livro.dataConclusao;
    }

    localStorage.setItem(
      "livrosLeitura",
      JSON.stringify(livrosLeitura)
    );

    // Atualiza o nome no card da última leitura, se for esse livro
    const ultimaLeitura = JSON.parse(
      localStorage.getItem("ultimaLeituraRotina") || "null"
    );

    if (ultimaLeitura?.livroId === livro.id) {
      ultimaLeitura.nome = livro.nome;

      localStorage.setItem(
        "ultimaLeituraRotina",
        JSON.stringify(ultimaLeitura)
      );
    }

    renderizarLivrosLeitura();
    atualizarResumoLeituraRotina();
    fecharModalLivroLeitura();
  });

  
  // ATUALIZAR PROGRESSO DA LEITURA COM MODAL
  const modalProgressoLeitura = document.getElementById(
    "modalProgressoLeitura"
  );

  const formProgressoLeitura = document.getElementById(
    "formProgressoLeitura"
  );

  function fecharModalProgresso() {
    modalProgressoLeitura.hidden = true;
  }

  function atualizarVisualProgressoModal(livro) {
    const percentual = Math.round(
      (livro.paginaAtual / livro.totalPaginas) * 100
    );

    document.getElementById(
      "percentualProgressoModal"
    ).textContent = `${percentual}%`;

    document.getElementById(
      "barraProgressoModal"
    ).style.width = `${percentual}%`;

    document.getElementById(
      "paginasProgressoModal"
    ).textContent =
      `${livro.paginaAtual} de ${livro.totalPaginas} páginas`;

    document.getElementById(
      "novaPaginaProgresso"
    ).max = livro.totalPaginas;

    document.getElementById(
      "ajudaPaginaProgresso"
    ).textContent =
      `Informe um número de 0 a ${livro.totalPaginas}.`;
  }

  // Abrir modal
  document.addEventListener("click", evento => {
    const botao = evento.target.closest(
      ".btn-atualizar-progresso-leitura"
    );

    if (!botao) return;

    const id = Number(botao.dataset.id);

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    document.getElementById(
      "progressoLivroId"
    ).value = livro.id;

    document.getElementById(
      "nomeLivroProgresso"
    ).textContent = livro.nome;

    document.getElementById(
      "novaPaginaProgresso"
    ).value = livro.paginaAtual;

    atualizarVisualProgressoModal(livro);

    modalProgressoLeitura.hidden = false;

    document.getElementById(
      "novaPaginaProgresso"
    ).focus();
  });

  // Atualizar a prévia quando a página for alterada
  document.getElementById(
    "novaPaginaProgresso"
  ).addEventListener("input", evento => {
    const id = Number(
      document.getElementById("progressoLivroId").value
    );

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    const pagina = Number(evento.target.value);

    if (
      evento.target.value === "" ||
      !Number.isInteger(pagina) ||
      pagina < 0 ||
      pagina > livro.totalPaginas
    ) {
      return;
    }

    const previa = {
      ...livro,
      paginaAtual: pagina,
      progresso: Math.round(
        (pagina / livro.totalPaginas) * 100
      )
    };

    atualizarVisualProgressoModal(previa);
  });

  // Fechar modal
  document.getElementById(
    "fecharModalProgressoLeitura"
  ).addEventListener("click", fecharModalProgresso);

  document.getElementById(
    "cancelarModalProgresso"
  ).addEventListener("click", fecharModalProgresso);

  modalProgressoLeitura.addEventListener("click", evento => {
    if (evento.target === modalProgressoLeitura) {
      fecharModalProgresso();
    }
  });

  // Salvar progresso
  formProgressoLeitura.addEventListener("submit", evento => {
    evento.preventDefault();

    const id = Number(
      document.getElementById("progressoLivroId").value
    );

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    const campoPagina = document.getElementById(
      "novaPaginaProgresso"
    );

    const pagina = Number(campoPagina.value);

    if (
      campoPagina.value.trim() === "" ||
      !Number.isInteger(pagina) ||
      pagina < 0 ||
      pagina > livro.totalPaginas
    ) {
      alert(
        `Digite uma página entre 0 e ${livro.totalPaginas}.`
      );
      return;
    }

    livro.paginaAtual = pagina;

    livro.progresso = Math.round(
      (pagina / livro.totalPaginas) * 100
    );

    const hoje = obterDataHojeTrabalho();

    if (!livro.historico) {
      livro.historico = [];
    }

    const registroExistente = livro.historico.find(
      registro => registro.data === hoje
    );

    if (registroExistente) {
      registroExistente.pagina = pagina;
      registroExistente.progresso = livro.progresso;
    } else {
      livro.historico.push({
        data: hoje,
        pagina: pagina,
        progresso: livro.progresso
      });
    }

    if (pagina >= livro.totalPaginas) {
      livro.status = "concluido";
      livro.dataConclusao = hoje;
    } else if (pagina > 0) {
      livro.status = "em_andamento";
      delete livro.dataConclusao;
    } else {
      livro.status = "nao_iniciado";
      delete livro.dataConclusao;
    }

    localStorage.setItem(
      "ultimaLeituraRotina",
      JSON.stringify({
        livroId: livro.id,
        nome: livro.nome,
        data: hoje,
        hora: new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit"
        })
      })
    );

    localStorage.setItem(
      "livrosLeitura",
      JSON.stringify(livrosLeitura)
    );

    renderizarLivrosLeitura();
    atualizarResumoLeituraRotina();
    fecharModalProgresso();
  });


  // RENDERIZAR HISTÓRICO DE LEITURA
  function renderizarHistoricoLeitura() {
      const container =
          document.getElementById(
            "historicoLeitura"
          );
  
      if (!container) {
        return;
      }
  
      container.innerHTML = "";
  
  
      // ENCONTRAR LIVROS COM HISTÓRICO
      const livrosComHistorico =
          livrosLeitura.filter(
              livro =>
                  livro.historico &&
                  livro.historico.length > 0
          );
  
  
      if (livrosComHistorico.length === 0) {
  
          container.innerHTML = `
              <p class="estado-vazio-leitura">
                  Nenhum registro de leitura.
              </p>
          `;
  
          return;
      }
  
  
    // MOSTRAR HISTÓRICO DE CADA LIVRO
    livrosComHistorico.forEach(
      livro => {
        const bloco =
        document.createElement(
            "div"
        );

        bloco.className = "bloco-historico-livro";

        bloco.innerHTML = `
          <h4>
            📖 ${livro.nome}
          </h4>
        `;

        const registros =
        [...livro.historico].sort(
          (a, b) =>
          b.data.localeCompare(
            a.data
          )
        );

        registros.forEach(
          registro => {
            const item =
            document.createElement(
              "div"
            );

            item.className = "item-historico-leitura";

            const [ano, mes, dia] = registro.data.split("-");

            const dataFormatada = `${dia}/${mes}/${ano}`;

            item.innerHTML = `
              <div>
                <strong>
                  📅 ${dataFormatada}
                </strong>

                <p>
                  📄 Página
                  ${registro.pagina}
                  ·
                  ${registro.progresso}%
                </p>
              </div>
            `;

            bloco.appendChild(
              item
            );
          }
        );

        container.appendChild(
            bloco
        );
      }
    );  
  }
  
  renderizarLivrosLeitura();
  renderizarHistoricoLeitura();
  atualizarResumoLeituraRotina();

  // RESUMO DE LEITURA NOS HÁBITOS
  function atualizarResumoLeituraRotina() {
    const resumo = document.getElementById(
      "statusLeituraRotina"
    );

    if (!resumo) return;

    const ultimaLeitura = JSON.parse(
      localStorage.getItem("ultimaLeituraRotina") || "null"
    );

    if (!ultimaLeitura) {
      resumo.textContent = "Nenhuma leitura registrada";
      return;
    }

    resumo.textContent =
      `${ultimaLeitura.nome} · ${ultimaLeitura.hora}`;
  }
  
  atualizarResumoLeituraRotina();

// ==========================================
// METAS
// ==========================================
let metas = JSON.parse(localStorage.getItem("metas")) || [];

// ==========================================
// ELEMENTOS
// ==========================================
const btnNovaMeta = document.getElementById("btnNovaMeta");
const modalNovaMeta = document.getElementById("modalNovaMeta");
const btnCancelarMeta = document.getElementById("btnCancelarMeta");
const btnCriarMeta = document.getElementById("btnCriarMeta");
const listaMetas = document.getElementById("listaMetas");
const tipoMeta = document.getElementById("tipoMeta");
const camposNumeroMeta = document.getElementById("camposNumeroMeta");
const campoPorcentagemMeta = document.getElementById("campoPorcentagemMeta");
const camposQuantidadeMeta = document.getElementById("camposQuantidadeMeta");
const btnAdicionarEtapa = document.getElementById("btnAdicionarEtapa");
const listaEtapasMeta = document.getElementById("listaEtapasMeta");

// ==========================================
// ABRIR MODAL
// ==========================================

btnNovaMeta.addEventListener("click", () => {

    modalNovaMeta.classList.add("aberto");

});


// ==========================================
// FECHAR MODAL
// ==========================================

btnCancelarMeta.addEventListener("click", () => {

    modalNovaMeta.classList.remove("aberto");

});


// ==========================================
// TIPO DE PROGRESSO
// ==========================================

tipoMeta.addEventListener("change", () => {

    const tipo = tipoMeta.value;

    camposNumeroMeta.style.display =
        tipo === "numero"
            ? "block"
            : "none";

    campoPorcentagemMeta.style.display =
        tipo === "porcentagem"
            ? "block"
            : "none";

    camposQuantidadeMeta.style.display =
        tipo === "quantidade"
            ? "block"
            : "none";

});


// ==========================================
// ETAPAS
// ==========================================

btnAdicionarEtapa.addEventListener("click", () => {

    const etapa = document.createElement("div");

    etapa.className = "etapa-meta";

    etapa.innerHTML = `
        <input
            type="text"
            class="input-etapa-meta"
            placeholder="Nome da etapa"
        >

        <button
            type="button"
            class="btn-remover-etapa"
        >
            ×
        </button>
    `;

    etapa
        .querySelector(".btn-remover-etapa")
        .addEventListener("click", () => {

            etapa.remove();

        });

    listaEtapasMeta.appendChild(etapa);

});


// ==========================================
// CRIAR META
// ==========================================

btnCriarMeta.addEventListener("click", () => {

    const nome =
        document.getElementById("nomeMeta").value.trim();

    if (!nome) {
        alert("Digite o nome da meta.");
        return;
    }


    const descricao =
        document.getElementById("descricaoMeta").value.trim();

    const tipo =
        document.getElementById("tipoMeta").value;

    const prazo =
        document.getElementById("prazoMeta").value;

    const status =
        document.getElementById("statusMeta").value;


    // ======================================
    // ETAPAS
    // ======================================

    const etapas = [];

    document
        .querySelectorAll(".input-etapa-meta")
        .forEach(input => {

            const nomeEtapa =
                input.value.trim();

            if (nomeEtapa) {

                etapas.push({
                    nome: nomeEtapa,
                    concluida: false
                });

            }

        });


    // ======================================
    // RELACIONAMENTOS
    // ======================================

    const relacionados = [];

    document
        .querySelectorAll(".relacionamentos-meta input:checked")
        .forEach(input => {

            relacionados.push(input.value);

        });


    // ======================================
    // PROGRESSO
    // ======================================

    const progresso = {

        tipo: tipo,

        valorAtual: null,

        valorObjetivo: null,

        unidade: "",

        porcentagem: 0

    };


    if (tipo === "numero") {

        progresso.valorAtual =
            Number(
                document
                    .getElementById("valorAtualMeta")
                    .value
            ) || 0;

        progresso.valorObjetivo =
            Number(
                document
                    .getElementById("valorObjetivoMeta")
                    .value
            ) || 0;

        progresso.unidade =
            document
                .getElementById("unidadeMeta")
                .value
                .trim();

    }


    if (tipo === "porcentagem") {

        progresso.porcentagem =
            Number(
                document
                    .getElementById("porcentagemMeta")
                    .value
            ) || 0;

    }


    if (tipo === "quantidade") {

        progresso.valorAtual =
            Number(
                document
                    .getElementById("quantidadeAtualMeta")
                    .value
            ) || 0;

        progresso.valorObjetivo =
            Number(
                document
                    .getElementById("quantidadeObjetivoMeta")
                    .value
            ) || 0;

        progresso.unidade =
            document
                .getElementById("unidadeQuantidadeMeta")
                .value
                .trim();

    }


    // ======================================
    // CRIAR META
    // ======================================

    const novaMeta = {

        id: Date.now(),

        nome: nome,

        descricao: descricao,

        progresso: progresso,

        prazo: prazo,

        status: status,

        etapas: etapas,

        relacionados: relacionados,

        anotacoes:
            document
                .getElementById("anotacoesMeta")
                .value
                .trim(),

        historico: [],

        criadaEm:
            new Date().toISOString()

    };


    // ======================================
    // SALVAR
    // ======================================

    metas.push(novaMeta);

    salvarMetas();


    // ======================================
    // LIMPAR
    // ======================================

    limparFormularioMeta();


    // ======================================
    // FECHAR MODAL
    // ======================================

    modalNovaMeta.classList.remove("aberto");


    // ======================================
    // ATUALIZAR LISTA
    // ======================================

    renderizarMetas();

});


// ==========================================
// LIMPAR FORMULÁRIO
// ==========================================

function limparFormularioMeta() {

    document.getElementById("nomeMeta").value = "";

    document.getElementById("descricaoMeta").value = "";

    document.getElementById("prazoMeta").value = "";

    document.getElementById("anotacoesMeta").value = "";

    document.getElementById("valorAtualMeta").value = "";

    document.getElementById("valorObjetivoMeta").value = "";

    document.getElementById("unidadeMeta").value = "";

    document.getElementById("porcentagemMeta").value = "";

    document.getElementById("quantidadeAtualMeta").value = "";

    document.getElementById("quantidadeObjetivoMeta").value = "";

    document.getElementById("unidadeQuantidadeMeta").value = "";

    listaEtapasMeta.innerHTML = "";


    document
        .querySelectorAll(
            ".relacionamentos-meta input"
        )
        .forEach(input => {

            input.checked = false;

        });


    tipoMeta.value = "numero";

    camposNumeroMeta.style.display = "block";

    campoPorcentagemMeta.style.display = "none";

    camposQuantidadeMeta.style.display = "none";

}

// ==========================================
// RENDERIZAR METAS
// ==========================================

function renderizarMetas() {

    listaMetas.innerHTML = "";

    if (!Array.isArray(metas) || metas.length === 0) {

        listaMetas.innerHTML = `
            <p class="mensagem-vazia">
                Você ainda não possui nenhuma meta.
            </p>
        `;

        return;
    }


    metas.forEach(meta => {

        const card = document.createElement("div");

        card.className = "card-meta";
        card.dataset.metaId = meta.id;


        // ======================================
        // PROGRESSO
        // ======================================

        let porcentagem = 0;
        let textoProgresso = "";


        if (
            meta.progresso &&
            meta.progresso.tipo === "numero"
        ) {

            const atual =
                Number(meta.progresso.valorAtual) || 0;

            const objetivo =
                Number(meta.progresso.valorObjetivo) || 0;

            if (objetivo > 0) {
                porcentagem = (atual / objetivo) * 100;
            }

            textoProgresso =
                `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
        }


        else if (
            meta.progresso &&
            meta.progresso.tipo === "porcentagem"
        ) {

            porcentagem =
                Number(meta.progresso.porcentagem) || 0;

            textoProgresso =
                `${porcentagem}%`;
        }


        else if (
            meta.progresso &&
            meta.progresso.tipo === "quantidade"
        ) {

            const atual =
                Number(meta.progresso.valorAtual) || 0;

            const objetivo =
                Number(meta.progresso.valorObjetivo) || 0;

            if (objetivo > 0) {
                porcentagem = (atual / objetivo) * 100;
            }

            textoProgresso =
                `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
        }


        else if (
            meta.progresso &&
            meta.progresso.tipo === "etapas"
        ) {

            const etapas =
                Array.isArray(meta.etapas)
                    ? meta.etapas
                    : [];

            const total =
                etapas.length;

            const concluidas =
                etapas.filter(
                    etapa => etapa.concluida
                ).length;

            if (total > 0) {
                porcentagem =
                    (concluidas / total) * 100;
            }

            textoProgresso =
                `${concluidas} / ${total} etapas`;
        }


        porcentagem =
            Math.max(
                0,
                Math.min(100, porcentagem)
            );


        // ======================================
        // STATUS
        // ======================================

        let textoStatus =
            "🟢 Em andamento";

        if (meta.status === "pausada") {
            textoStatus = "⏸️ Pausada";
        }

        if (meta.status === "concluida") {
            textoStatus = "✅ Concluída";
        }

        if (meta.status === "cancelada") {
            textoStatus = "❌ Cancelada";
        }


        // ======================================
        // PRAZO
        // ======================================

        let textoPrazo =
            "Sem prazo definido";

        if (meta.prazo) {

            const data =
                new Date(meta.prazo + "T00:00:00");

            textoPrazo =
                data.toLocaleDateString("pt-BR");
        }


        // ======================================
        // ETAPAS
        // ======================================

        const etapas =
            Array.isArray(meta.etapas)
                ? meta.etapas
                : [];

        const totalEtapas =
            etapas.length;

        const etapasConcluidas =
            etapas.filter(
                etapa => etapa.concluida
            ).length;


        // ======================================
        // CARD
        // ======================================

        card.innerHTML = `

            <div class="card-meta-topo">

                <div>

                    <h3>
                        🎯 ${meta.nome}
                    </h3>

                    <p>
                        ${meta.descricao || "Sem descrição."}
                    </p>

                </div>

                <span class="status-meta">
                    ${textoStatus}
                </span>

            </div>


            <div class="progresso-meta">

                <div class="progresso-meta-info">

                    <strong>
                        📊 ${textoProgresso}
                    </strong>

                    <span>
                        ${Math.round(porcentagem)}%
                    </span>

                </div>


                <div class="barra-progresso-meta">

                    <div
                        class="barra-progresso-meta-preenchida"
                        style="width: ${porcentagem}%"
                    ></div>

                </div>

            </div>


            <div class="card-meta-informacoes">

                <span>
                    📅 ${textoPrazo}
                </span>

                <span>
                    ☑️ ${etapasConcluidas}
                    de ${totalEtapas} etapas
                </span>

            </div>

        `;


        listaMetas.appendChild(card);

    });

}


// ==========================================
// CARREGAR METAS
// ==========================================

renderizarMetas();

// ==========================================
// FICHA DA META
// ==========================================

const telaMetas =
    document.getElementById("telaMetas");

const fichaMeta =
    document.getElementById("fichaMeta");

const fichaMetaConteudo =
    document.getElementById("fichaMetaConteudo");

const btnVoltarMetas =
    document.getElementById("btnVoltarMetas");

let metaSelecionada = null;


// ==========================================
// ABRIR FICHA
// ==========================================

listaMetas.addEventListener("click", evento => {

    const card =
        evento.target.closest(".card-meta");

    if (!card) {
        return;
    }

    const idMeta =
        Number(card.dataset.metaId);

    const metaEncontrada =
        metas.find(meta => meta.id === idMeta);

    if (!metaEncontrada) {
        console.error("Meta não encontrada:", idMeta);
        return;
    }

    metaSelecionada = metaEncontrada;

    abrirFichaMeta();

});


// ==========================================
// ABRIR
// ==========================================

function abrirFichaMeta() {

    if (!metaSelecionada) {
        return;
    }

    telaMetas.style.display = "none";

    fichaMeta.style.display = "block";

    renderizarFichaMeta();

}


// ==========================================
// VOLTAR
// ==========================================

btnVoltarMetas.addEventListener("click", () => {

    fichaMeta.style.display = "none";

    telaMetas.style.display = "block";

    metaSelecionada = null;

    renderizarMetas();

});


// ==========================================
// RENDERIZAR FICHA
// ==========================================
function renderizarFichaMeta() {
  const meta = metaSelecionada;
  let porcentagem = 0;
  let textoProgresso = "";

    // PROGRESSO
    if (meta.progresso.tipo === "numero") {
      const atual =
        Number(meta.progresso.valorAtual) || 0;
      const objetivo =
        Number(meta.progresso.valorObjetivo) || 0;
      if (objetivo > 0) {
        porcentagem =
          (atual / objetivo) * 100;
      }
        textoProgresso =
          `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
    }

    if (meta.progresso.tipo === "porcentagem") {
        porcentagem =
          Number(meta.progresso.porcentagem) || 0;
        textoProgresso =
          `${porcentagem}%`;
    }

    if (meta.progresso.tipo === "quantidade") {
      const atual =
        Number(meta.progresso.valorAtual) || 0;
      const objetivo =
        Number(meta.progresso.valorObjetivo) || 0;
      if (objetivo > 0) {
        porcentagem =
          (atual / objetivo) * 100;
      }
      textoProgresso =
        `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
    }

    if (meta.progresso.tipo === "etapas") {
        const total =
            meta.etapas.length;
        const concluidas =
            meta.etapas.filter(
                etapa => etapa.concluida
            ).length;
        if (total > 0) {
            porcentagem =
                (concluidas / total) * 100;
        }
        textoProgresso =
            `${concluidas} / ${total} etapas`;
    }


    porcentagem =
        Math.max(
            0,
            Math.min(100, porcentagem)
        );


    // ======================================
    // STATUS
    // ======================================

    let statusTexto = "🟢 Em andamento";

    if (meta.status === "pausada") {
        statusTexto = "⏸️ Pausada";
    }

    if (meta.status === "concluida") {
        statusTexto = "✅ Concluída";
    }

    if (meta.status === "cancelada") {
        statusTexto = "❌ Cancelada";
    }


    // ======================================
    // PRAZO
    // ======================================

    let prazoTexto =
        "Sem prazo definido";

    if (meta.prazo) {

        const data =
            new Date(
                meta.prazo + "T00:00:00"
            );

        prazoTexto =
            data.toLocaleDateString("pt-BR");

    }


    // ======================================
    // ETAPAS
    // ======================================

    let htmlEtapas = "";

    if (meta.etapas.length === 0) {

        htmlEtapas =
            "<p>Nenhuma etapa adicionada.</p>";

    } else {

        meta.etapas.forEach((etapa, indice) => {

            htmlEtapas += `

                <label class="etapa-ficha">

                    <input
                        type="checkbox"
                        ${etapa.concluida ? "checked" : ""}
                        data-indice-etapa="${indice}"
                    >

                    <span>
                        ${etapa.nome}
                    </span>

                </label>

            `;

        });

    }


    // ======================================
    // RELACIONAMENTOS
    // ======================================

    const nomesRelacionados = {

        habitos: "✅ Hábitos",

        treino: "🏋️ Treino",

        alimentacao: "🍽️ Alimentação",

        estudos: "📚 Estudos",

        trabalho: "💼 Trabalho",

        financas: "💰 Finanças",

        leitura: "📖 Leitura"

    };


    let htmlRelacionados = "";

    meta.relacionados.forEach(relacionado => {

        htmlRelacionados += `

            <span class="relacionado-ficha">

                ${nomesRelacionados[relacionado] || relacionado}

            </span>

        `;

    });


    if (!htmlRelacionados) {

        htmlRelacionados =
            "<p>Nenhum módulo relacionado.</p>";

    }


    // ======================================
    // HTML
    // ======================================

    fichaMetaConteudo.innerHTML = `
    
        <div class="ficha-meta">
    
            <div class="ficha-meta-titulo">
    
                <div>
    
                    <h2>
                        🎯 ${meta.nome}
                    </h2>
    
                    <p class="ficha-meta-descricao">
                        ${
                            meta.descricao ||
                            "Sem descrição."
                        }
                    </p>
    
                </div>
    
                <div class="ficha-meta-menu">
    
                    <button
                        type="button"
                        class="btn-menu-meta"
                        id="btnMenuMeta"
                        aria-label="Opções da meta"
                    >
                        ⋮
                    </button>
    
                    <div
                        class="menu-acoes-meta"
                        id="menuAcoesMeta"
                        style="display: none;"
                    >
    
                        <button
                            type="button"
                            id="btnEditarMeta"
                        >
                            ✏️ Editar
                        </button>
    
                        <button
                            type="button"
                            id="btnExcluirMeta"
                        >
                            🗑️ Excluir
                        </button>
    
                    </div>
    
                </div>
    
            </div>
    
    
            <!-- PROGRESSO -->
    
            <div class="ficha-meta-secao">
    
                <h3>📊 Progresso</h3>
    
                <div class="ficha-meta-progresso-info">
    
                    <strong>
                        ${textoProgresso}
                    </strong>
    
                    <span>
                        ${Math.round(porcentagem)}%
                    </span>
    
                </div>
    
                <div class="ficha-meta-barra">
    
                    <div
                        class="ficha-meta-barra-preenchida"
                        style="width: ${porcentagem}%"
                    ></div>
    
                </div>
    
            </div>
    
    
            <!-- PRAZO -->
    
            <div class="ficha-meta-secao">
    
                <h3>📅 Prazo</h3>
    
                <p>
                    ${prazoTexto}
                </p>
    
            </div>
    
    
            <!-- ETAPAS -->
    
            <div class="ficha-meta-secao">
    
                <h3>☑️ Etapas</h3>
    
                <div>
                    ${htmlEtapas}
                </div>
    
            </div>
    
    
            <!-- RELACIONADOS -->
    
            <div class="ficha-meta-secao">
    
                <h3>🔗 Relacionados</h3>
    
                <div class="relacionados-ficha">
    
                    ${htmlRelacionados}
    
                </div>
    
            </div>
    
    
            <!-- ANOTAÇÕES -->
    
            <div class="ficha-meta-secao">
    
                <h3>📝 Anotações</h3>
    
                <p class="anotacoes-ficha">
    
                    ${
                        meta.anotacoes ||
                        "Nenhuma anotação."
                    }
    
                </p>
    
            </div>
    
        </div>
    
    `;


    // ======================================
    // MENU DE OPÇÕES
    // ======================================
    
    const btnMenuMeta =
        document.getElementById("btnMenuMeta");
    
    const menuAcoesMeta =
        document.getElementById("menuAcoesMeta");
    
    
    btnMenuMeta.addEventListener("click", evento => {
    
        evento.stopPropagation();
    
        const aberto =
            menuAcoesMeta.style.display === "block";
    
        menuAcoesMeta.style.display =
            aberto ? "none" : "block";
    
    });
    
    
    document.addEventListener("click", evento => {
    
        if (
            !evento.target.closest(".ficha-meta-menu")
        ) {
    
            menuAcoesMeta.style.display = "none";
    
        }
    
    });


    // ======================================
    // EVENTOS DAS ETAPAS
    // ======================================
    fichaMetaConteudo
      .querySelectorAll(
          "[data-indice-etapa]"
      )
      .forEach(checkbox => {

        checkbox.addEventListener(
          "change",
          () => {

            const indice =
              Number(
                checkbox.dataset
                  .indiceEtapa
              );

            metaSelecionada
              .etapas[indice]
              .concluida =
                checkbox.checked;

            salvarMetas();
            renderizarFichaMeta();

          }
        );

      });
}

// ==========================================
// SALVAR METAS
// ==========================================
function salvarMetas() {
  localStorage.setItem(
    "metas",
     JSON.stringify(metas)
  );
}tado:", !!supabaseClient);

// ==========================================
// AUTENTICAÇÃO — MINHA ROTINA
// ==========================================
  // Elementos da tela de login
  const telaAutenticacao = document.getElementById("telaAutenticacao");
  const formAutenticacao = document.getElementById("formAutenticacao");
  const authEmail = document.getElementById("authEmail");
  const authSenha = document.getElementById("authSenha");
  const btnEntrar = document.getElementById("btnEntrar");
  const btnCriarConta = document.getElementById("btnCriarConta");
  const mensagemAuth = document.getElementById("mensagemAuth");

  // Controle do modo de autenticação
  let modoCadastro = false;

// ==========================================
// ALTERNAR ENTRE LOGIN E CADASTRO
// ==========================================
btnCriarConta.addEventListener("click", () => {
  // Alterna entre login e cadastro
  modoCadastro = !modoCadastro;

  if (modoCadastro) {
    btnEntrar.textContent = "Criar minha conta";

    btnCriarConta.textContent = "Já tenho uma conta";

    authSenha.setAttribute(
      "autocomplete",
      "new-password"
    );

  } else {
    btnEntrar.textContent = "Entrar";

    btnCriarConta.textContent = "Criar conta";

    authSenha.setAttribute(
      "autocomplete",
      "current-password"
    );
  }

  mensagemAuth.textContent = "";
});

// ==========================================
// CADASTRO E LOGIN — SUPABASE
// ==========================================
formAutenticacao.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = authEmail.value.trim();
  const senha = authSenha.value;

  mensagemAuth.textContent = "";
  btnEntrar.disabled = true;

  const textoOriginal = btnEntrar.textContent;
  btnEntrar.textContent = "Aguarde...";

  try {
    if (modoCadastro) {
      // CADASTRAR NOVO USUÁRIO
      const { data, error } =
      await supabaseClient.auth.signUp({
        email: email,
        password: senha
      });

      if (error) throw error;

      if (data.session) {
        mensagemAuth.textContent = "Conta criada! Você já está conectado.";
      } else {
        mensagemAuth.textContent = "Cadastro recebido! Confira seu e-mail para confirmar a conta.";
      }
  } else {
      // ENTRAR EM UMA CONTA EXISTENTE
      const { error } =
      await supabaseClient.auth.signInWithPassword({
        email: email,
        password: senha
      });

      if (error) throw error;

      mensagemAuth.textContent = "Login realizado com sucesso!";
    }
  } catch (error) {
    console.error("Erro de autenticação:", error);

    mensagemAuth.textContent =
      "Não foi possível concluir a operação: " +
      error.message;
  } finally {
    btnEntrar.disabled = false;
    btnEntrar.textContent = textoOriginal;
  }
});

// ==========================================
// CONTROLE DE SESSÃO — SUPABASE
// ==========================================
const aplicativo = document.querySelector(".app");

// Exibe a tela correta conforme a sessão
function atualizarTelaAutenticacao(sessao) {
  const conectado = !!sessao?.user;

  const menuOpcoes = document.getElementById("menuOpcoesRotina");
  if (menuOpcoes) {
    menuOpcoes.hidden = !conectado;
  }

  if (conectado) {
    telaAutenticacao.hidden = true;
    aplicativo.hidden = false;
  } else {
    telaAutenticacao.hidden = false;
    aplicativo.hidden = true;
  }
}

// Verifica se já existe uma sessão salva
async function verificarSessao() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Erro ao verificar sessão:", error);
    return;
  }

  atualizarTelaAutenticacao(data.session);
}

// Acompanha login, logout e mudanças na sessão
supabaseClient.auth.onAuthStateChange(
  (evento, sessao) => {
    atualizarTelaAutenticacao(sessao);
  }
);

// Verificação inicial
verificarSessao();

// ==========================================
// SINCRONIZAÇÃO — ETAPA DE VERIFICAÇÃO
// ==========================================
async function verificarDadosParaSincronizacao() {
  // Confirma a identidade do usuário
  const { data: autenticacao, error: erroAuth } =
    await supabaseClient.auth.getUser();

  if (erroAuth || !autenticacao.user) {
    console.log("Nenhum usuário autenticado.");
    return;
  }

  // Consulta os dados desse usuário no Supabase
  const { data: registro, error: erroConsulta } =
    await supabaseClient
      .from("dados_usuario")
      .select("dados, updated_at")
      .eq("user_id", autenticacao.user.id)
      .maybeSingle();

  if (erroConsulta) {
    console.error("Erro ao consultar Supabase:", erroConsulta);
    return;
  }

  if (!registro) {
    console.log("Nenhum backup encontrado na nuvem.");
    return;
  }

  // Confere a estrutura dos dados recebidos
  const dadosNuvem = registro.dados;
  if (
    !dadosNuvem ||
    typeof dadosNuvem !== "object" ||
    Array.isArray(dadosNuvem)
  ) {
    console.error("Formato inesperado dos dados da nuvem.");
    return;
  }

  const chavesNuvem = Object.keys(dadosNuvem);

  console.log("☁️ Backup encontrado no Supabase!");
  console.log("Quantidade de chaves:", chavesNuvem.length);
  console.log("Chaves da nuvem:", chavesNuvem);
  console.log("Última atualização:", registro.updated_at);

  console.log(
    "Verificação concluída. Nenhum dado local foi alterado."
  );
}

// ==========================================
// TESTE TEMPORÁRIO DE LOGOUT
// ==========================================
window.sairDaConta = async function () {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    console.error("Erro ao sair da conta:", error);
    return;
  }

  console.log("Logout realizado com sucesso!");
};

// ==========================================
// CARREGAR HÁBITOS
// ==========================================
let habitos = JSON.parse(localStorage.getItem("habitos")) || [];

// ==========================================
// CARREGAR SONO
// ==========================================
let sono = JSON.parse(localStorage.getItem("sono")) || {};

// ==========================================
// CARREGAR ROTINA DA MANHÃ
// ==========================================
let rotinaManha = JSON.parse(localStorage.getItem("rotinaManha")) || {};

// ==========================================
// DATA DE HOJE
// ==========================================
const agora = new Date();

const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;

// ==========================================
// ELEMENTOS
// ==========================================
const lista = document.getElementById("listaHabitos");
const modal = document.getElementById("modal");
const input = document.getElementById("nomeHabito");
const categoria = document.getElementById("categoriaHabito");
const telaHoje = document.getElementById("telaHoje");
const telaHistorico = document.getElementById("telaHistorico");
const diasCalendario = document.getElementById("diasCalendario");
const detalhesDia = document.getElementById("detalhesDia");
const resumoHabitosDashboard = document.getElementById("resumoHabitosDashboard");
const resumoAlimentacaoDashboard = document.getElementById("resumoAlimentacaoDashboard");

// ==========================================
// SONO
// ==========================================
const horaDormiu = document.getElementById("horaDormiu");
const horaAcordou = document.getElementById("horaAcordou");
const resultadoSono = document.getElementById("resultadoSono");

console.log("SONO:", horaDormiu, horaAcordou, resultadoSono);

  // CALCULAR SONO
  function calcularSono() {
    console.log("CALCULANDO SONO");
  
    const inicio =
    horaDormiu.value;
    const fim =
    horaAcordou.value;
  
    if (!inicio || !fim) {
      resultadoSono.textContent =
        "⏱️ —";
      return;
    }
  
    let [horaInicio, minutoInicio] = inicio.split(":").map(Number);
    let [horaFim, minutoFim] = fim.split(":").map(Number);
    let minutosInicio = horaInicio * 60 + minutoInicio;
    let minutosFim = horaFim * 60 + minutoFim;
  
    // Se acordou no dia seguinte
    if (minutosFim <= minutosInicio) {
      minutosFim += 24 * 60;
    }
  
    const duracao = minutosFim - minutosInicio;
    const horas = Math.floor(duracao / 60);
    const minutos = duracao % 60;
  
    // SALVAR SONO
    sono[hoje] = {
      dormiu: inicio,
      acordou: fim,
      duracao: duracao
    };
    
    localStorage.setItem("sono",JSON.stringify(sono));
  
    console.log("Sono salvo:", sono[hoje]);
  
    resultadoSono.textContent =
    `⏱️ ${horas}h ${minutos}min`;
  
    const metaSono = 8 * 60;
    const minutosDormidos = duracao;
  
    if (minutosDormidos >= metaSono) {  
      resultadoSono.textContent +=
        " — ✅ Meta atingida";
    } else {
      const faltam = metaSono - minutosDormidos;
      const horasFaltam = Math.floor(faltam / 60);
      const minutosFaltam = faltam % 60;
  
      resultadoSono.textContent += ` — ⚠️ Faltam ${horasFaltam}h ${minutosFaltam}min`;
    }
  
  }
  
  horaDormiu.addEventListener(
    "change",
    calcularSono
  );
  
  horaAcordou.addEventListener(
    "change",
    calcularSono
  );
  
  // CARREGAR SONO DE HOJE
  const sonoHoje = sono[hoje];
  
  if (sonoHoje) {
    horaDormiu.value = sonoHoje.dormiu;
    horaAcordou.value = sonoHoje.acordou;
    calcularSono();
  }

// ==========================================
// ROTINA DA MANHÃ
// ==========================================
const blocoHigieneManha = document.getElementById("blocoHigieneManha");
const abrirHigieneManha = document.getElementById("abrirHigieneManha");
const modalHigieneManha = document.getElementById("modalHigieneManha");
const fecharHigieneManha = document.getElementById("fecharHigieneManha");

// ==========================================
// BOTÃO ABRIR HIGIENE MANHÃ
// ==========================================
abrirHigieneManha.addEventListener(
  "click",
  () => {
    modalHigieneManha.classList.add(
      "ativo"
    );
  }
);

// ==========================================
// BOTÃO FECHAR HIGIENE MANHÃ
// ==========================================
fecharHigieneManha.addEventListener(
  "click",
  () => {
    modalHigieneManha.classList.remove(
      "ativo"
    );
  }
);

// ==========================================
// CHECKLIST DA ROTINA DA MANHÃ
// ==========================================
const itensHigiene =
  document.querySelectorAll(
    ".itemHigiene"
  );

const progressoHigieneManha =
  document.getElementById(
    "progressoHigieneManha"
  );

const resumoHigieneManha =
  document.getElementById(
    "abrirHigieneManha"
  );

// ==========================================
// CONTADOR
// ==========================================
function atualizarProgressoHigiene() {
  const concluidos =
    document.querySelectorAll(
      ".itemHigiene:checked"
    ).length;

  const total =
    itensHigiene.length;

  const porcentagem =
    (concluidos / total) * 100;
  
  if (porcentagem >= 60) {
    progressoHigieneManha.textContent =
      `${concluidos}/${total} concluídos ✅`;
  } else {
    progressoHigieneManha.textContent =
      `${concluidos}/${total} concluídos`;
  }
  
  if (porcentagem >= 60) {
    resumoHigieneManha.textContent =
      `${concluidos}/${total} concluídos ✅`;
  } else {
    resumoHigieneManha.textContent =
      `${concluidos}/${total} concluídos`;
  }
  
  // SALVAR ROTINA DO DIA
  rotinaManha[hoje] =
    {};
  
  itensHigiene.forEach(
    (item) => {
      rotinaManha[hoje][
          item.dataset.item
      ] = item.checked;
    }
  );
  
  localStorage.setItem(
    "rotinaManha",
    JSON.stringify(rotinaManha)
  );
}

// ==========================================
// CHECKBOX ATUALIZAR
// ==========================================
itensHigiene.forEach(
  (item) => {
    item.addEventListener(
        "change",
        atualizarProgressoHigiene
    );
  }
);

// ==========================================
// ATUALIZAR ALIMENTAÇÃO NA ROTINA
// ==========================================
  function atualizarAlimentacaoRotina() {
    const alimentacao =
      JSON.parse(
        localStorage.getItem("alimentacao") || "{}"
      );
  
    const refeicoesHoje =
      alimentacao[hoje] || {};
  
    const refeicoes = {
      cafe: statusCafeRotina,
      lanche: statusLancheManhaRotina,
      almoco: statusAlmocoRotina,
      pre_treino: statusPreTreinoRotina,
      jantar: statusJantarRotina,
      ceia: statusCeiaRotina
    };
  
    Object.keys(refeicoes).forEach((refeicao) => {
      const alimentos = refeicoesHoje[refeicao];
      const elemento = refeicoes[refeicao];
  
      if (!elemento) return;
  
      if (
        Array.isArray(alimentos) &&
        alimentos.length > 0
      ) {
        elemento.textContent = `✓ ${alimentos.length}`;
      } else {
        elemento.textContent = "—";
      }
    });
  }
  
  // ELEMENTOS DO RESUMO DE ALIMENTAÇÃO NA ROTINA
  const statusCafeRotina = document.getElementById("statusCafeRotina");
  const statusLancheManhaRotina = document.getElementById("statusLancheManhaRotina");
  const statusAlmocoRotina = document.getElementById("statusAlmocoRotina");
  const statusPreTreinoRotina = document.getElementById("statusPreTreinoRotina");
  const statusJantarRotina = document.getElementById("statusJantarRotina");
  const statusCeiaRotina = document.getElementById("statusCeiaRotina");
  
  atualizarAlimentacaoRotina();

// ==========================================
// CARREGAR ROTINA DA MANHÃ DE HOJE
// ==========================================
const rotinaManhaHoje = rotinaManha[hoje];

if (rotinaManhaHoje) {
  itensHigiene.forEach(
    (item) => {
      item.checked =
        rotinaManhaHoje[
          item.dataset.item
        ] === true;
    }
  );

  atualizarProgressoHigiene();
}

// ==========================================
// VARIÁVEL DE EDIÇÃO
// ==========================================
let habitoEditando = null;

// ==========================================
// DATA DE HOJE
// ==========================================
function dataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// ==========================================
// CRIAR DATA
// ==========================================
function criarData(ano, mes, dia) {
  return `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

// ==========================================
// SALVAR
// ==========================================
function salvarHabitos() {
  localStorage.setItem(
    "habitos",
    JSON.stringify(habitos)
  );
}

// ==========================================
// SISTEMA DE DIAS
// ==========================================
let dias = JSON.parse(localStorage.getItem("dias")) || [];

// ==========================================
// SALVAR DIAS
// ==========================================
function salvarDias() {
  localStorage.setItem(
    "dias",
    JSON.stringify(dias)
  );
}

// ==========================================
// OBTER DIA
// ==========================================
function obterDia(data) {
  let dia =
    dias.find(
      item => item.data === data
    );

  if (!dia) {
    dia = {
      data: data,
      manha: {},
      tarde: {},
      noite: {}
    };

    dias.push(dia);

    salvarDias();
  }

  return dia;

}

// Cria o registro do dia atual
obterDia(dataHoje());

// ==========================================
// RESUMO DE HÁBITOS DO DIA
// ==========================================
function obterHabitosDoDia(data) {

  console.log("OBTER HÁBITOS FOI EXECUTADA");
  console.log("Data recebida:", data);
  console.log("Hábitos existentes:", habitos);

  // aqui vamos consultar "habitos"
  const habitosDoDia =
        habitos.filter(
            habito =>
                !habito.arquivado
        );

    const total =
        habitosDoDia.length;

    const concluidos =
        habitosDoDia.filter(
            habito =>
                habito.conclucoes &&
                habito.conclucoes[data]
        ).length;

    const percentual =
        total === 0
            ? 0
            : Math.round(
                (concluidos / total) * 100
            );

    return {

        total: total,

        concluidos: concluidos,

        percentual: percentual,

        lista: habitosDoDia

    };

}

// ==========================================
// RESUMO DE ALIMENTAÇÃO DO DIA
// ==========================================
function obterAlimentacaoDoDia(data) {
    const alimentacao =
        JSON.parse(
            localStorage.getItem("alimentacao")
        ) || {};

    const refeicoesHoje =
        alimentacao[data] || {};

    const refeicoesRegistradas =
        Object.keys(refeicoesHoje).filter(
            refeicao =>
                Array.isArray(refeicoesHoje[refeicao]) &&
                refeicoesHoje[refeicao].length > 0
        );

    const totalRefeicoes =
        refeicoesRegistradas.length;

    const totalItens =
        refeicoesRegistradas.reduce(
            (total, refeicao) =>
                total + refeicoesHoje[refeicao].length,
            0
        );

    return {
        registrada:
            totalRefeicoes > 0,

        refeicoes:
            totalRefeicoes,

        itens:
            totalItens,

        dados:
            refeicoesHoje
    };
}

// ==========================================
// RESUMO DE TREINO DO DIA
// ==========================================
function obterTreinoDoDia(data) {
    const treinoDoDia =
        treinos.find(
            item => item.data === data
        );

    if (!treinoDoDia) {

        return {
            registrado: false,
            dados: null
        };

    }

    return {
        registrado: true,
        dados: treinoDoDia
    };

}

// ==========================================
// RESUMO DE ESTUDOS DO DIA
// ==========================================
function obterEstudosDoDia(data) {
    const estudosDoDia =
        estudos.find(
            item => item.data === data
        );

    if (!estudosDoDia) {

        return {
            registrado: false,
            dados: null
        };

    }

    return {
        registrado: true,
        dados: estudosDoDia
    };

}

// ==========================================
// RESUMO DE TRABALHO DO DIA
// ==========================================
function obterTrabalhoDoDia(data) {
    const trabalhosDoDia =
        trabalhos.filter(
            trabalho =>
                trabalho.data === data
        );

    return {

        registrado:
            trabalhosDoDia.length > 0,

        total:
            trabalhosDoDia.length,

        lista:
            trabalhosDoDia

    };

}

// ==========================================
// RESUMO DE FINANÇAS DO DIA
// ==========================================
function obterFinancasDoDia(data) {
    const transacoesDoDia =
        transacoes.filter(
            transacao =>
                transacao.data === data
        );

    const entradas =
        transacoesDoDia
            .filter(
                transacao =>
                    transacao.tipo === "entrada"
            )
            .reduce(
                (total, transacao) =>
                    total + Number(transacao.valor || 0),
                0
            );

    const saidas =
        transacoesDoDia
            .filter(
                transacao =>
                    transacao.tipo === "saida"
            )
            .reduce(
                (total, transacao) =>
                    total + Number(transacao.valor || 0),
                0
            );

    const saldo =
        entradas - saidas;

    return {

        registrado:
            transacoesDoDia.length > 0,

        total:
            transacoesDoDia.length,

        entradas:
            entradas,

        saidas:
            saidas,

        saldo:
            saldo,

        lista:
            transacoesDoDia

    };

}

// ==========================================
// RESUMO DE TEMPO DE TELA DO DIA
// ==========================================
function obterTempoDeTelaDoDia(data) {
    const dia =
        obterDia(data);

    const tempoDeTela =
        dia.tempoDeTela;

    if (!tempoDeTela) {

        return {
            registrado: false,
            dados: null
        };

    }

    return {
        registrado: true,
        dados: tempoDeTela
    };

}

// ==========================================
// RESUMO COMPLETO DO DIA
// ==========================================
function obterResumoDoDia(data) {
    return {

        data: data,

        habitos:
            obterHabitosDoDia(data),

        alimentacao:
            obterAlimentacaoDoDia(data),

        treino:
            obterTreinoDoDia(data),

        estudos:
            obterEstudosDoDia(data),

        trabalho:
            obterTrabalhoDoDia(data),

        financas:
            obterFinancasDoDia(data),

        tempoDeTela:
            obterTempoDeTelaDoDia(data)

    };

}

// ==========================================
// DASHBOARD — RESUMO DE HÁBITOS
// ==========================================
function atualizarHabitosDashboard() {

    const resumo =
        obterHabitosDoDia(dataHoje());

    resumoHabitosDashboard.innerHTML = `

        <strong>
            ${resumo.concluidos} de ${resumo.total} concluídos
        </strong>

        <p>
            ${resumo.percentual}%
        </p>

    `;

}

atualizarHabitosDashboard();

// ==========================================
// DASHBOARD — RESUMO DE ALIMENTAÇÃO
// ==========================================
function atualizarAlimentacaoDashboard() {

    const resumo =
        obterAlimentacaoDoDia(dataHoje());

    if (!resumo.registrada) {

        resumoAlimentacaoDashboard.innerHTML = `
            <p>Nenhuma alimentação registrada hoje.</p>
        `;

        return;

    }

    resumoAlimentacaoDashboard.innerHTML = `
        <strong>
            ${resumo.refeicoes} refeições registradas
        </strong>

        <p>
            ${resumo.itens} itens registrados
        </p>
    `;

}

atualizarAlimentacaoDashboard();


// ==========================================
// MOSTRAR DATA ATUAL
// ==========================================
function mostrarData() {

    const hoje =
        new Date();

    document.getElementById(
        "dataAtual"
    ).textContent =

        hoje.toLocaleDateString(
            "pt-BR",
            {
                weekday: "long",
                day: "numeric",
                month: "long"
            }
        );

}

// ==========================================
// CALCULAR SEQUÊNCIA ATUAL
// ==========================================
function calcularSequenciaAtual(habito) {
    if (
        !habito.conclucoes ||
        Object.keys(habito.conclucoes).length === 0
    ) {

        return 0;

    }


    let sequencia = 0;

    const data =
        new Date();


    while (true) {

        const ano =
            data.getFullYear();

        const mes =
            String(data.getMonth() + 1)
            .padStart(2, "0");

        const dia =
            String(data.getDate())
            .padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        if (
            habito.conclucoes[dataFormatada]
        ) {

            sequencia++;

            data.setDate(
                data.getDate() - 1
            );

        } else {

            break;

        }

    }


    return sequencia;

}

// ==========================================
// CALCULAR MAIOR SEQUÊNCIA
// ==========================================
function calcularMaiorSequencia(habito) {
    if (
        !habito.conclucoes
    ) {

        return 0;

    }


    const datas =
        Object.keys(
            habito.conclucoes
        )
        .filter(
            data =>
                habito.conclucoes[data]
        )
        .sort();


    if (datas.length === 0) {

        return 0;

    }


    let maior = 1;

    let atual = 1;


    for (
        let i = 1;
        i < datas.length;
        i++
    ) {

        const anterior =
            new Date(
                datas[i - 1]
            );

        const atualData =
            new Date(
                datas[i]
            );


        const diferenca =
            (
                atualData -
                anterior
            ) /
            (
                1000 *
                60 *
                60 *
                24
            );


        if (diferenca === 1) {

            atual++;

            if (atual > maior) {

                maior = atual;

            }

        } else {

            atual = 1;

        }

    }


    return maior;

}

// ==========================================
// DASHBOARD
// ==========================================
function atualizarDashboard() {
    atualizarSequenciaGeral();
    atualizarRecordeGeral();
    atualizarDiasCumpridos();
    atualizarAproveitamento();
}

// ==========================================
// SEQUÊNCIA GERAL
// ==========================================
function atualizarSequenciaGeral() {
    if (habitos.length === 0) {

        document.getElementById(
            "sequenciaGeral"
        ).textContent = 0;

        return;

    }


    let sequencia = 0;

    let data =
        new Date();


    while (true) {

        const ano =
            data.getFullYear();

        const mes =
            String(
                data.getMonth() + 1
            ).padStart(2, "0");

        const dia =
            String(
                data.getDate()
            ).padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        const algumHabito =
            habitos.some(
                habito =>
                    habito.conclucoes &&
                    habito.conclucoes[dataFormatada]
            );


        if (!algumHabito) {

            break;

        }


        sequencia++;


        data.setDate(
            data.getDate() - 1
        );

    }


    document.getElementById(
        "sequenciaGeral"
    ).textContent =
        sequencia;

}

// ==========================================
// RECORDE GERAL
// ==========================================
function atualizarRecordeGeral() {
    let datas = new Set();

    habitos.forEach(
        habito => {
            if (!habito.conclucoes) {
                return;
            }

            Object.keys(
                habito.conclucoes
            ).forEach(
                data => {
                    if (
                        habito.conclucoes[data]
                    ) {
                        datas.add(data);
                    }
                }
            );
        }
    );

    const lista = Array.from(datas).sort();

    if (lista.length === 0) {
        document.getElementById(
            "recordeGeral"
        ).textContent = 0;
        return;
    }

    let maior = 1;
    let atual = 1;

    for (
        let i = 1;
        i < lista.length;
        i++
    ) {
        const anterior = new Date(lista[i - 1]);

        const atualData =new Date(lista[i]);

        const diferenca =(atualData - anterior) /
        (
          1000 *
          60 *
          60 *
          24
        );

        if (diferenca === 1) {
          atual++;
          maior =
            Math.max(
              maior,
              atual
            );
        } else {
            atual = 1;
        }
    }

    document.getElementById(
        "recordeGeral"
    ).textContent =
        maior;

}


// ==========================================
// DIAS CUMPRIDOS
// ==========================================

function atualizarDiasCumpridos() {

    const datas = new Set();


    habitos.forEach(
        habito => {

            if (!habito.conclucoes) {

                return;

            }


            Object.keys(
                habito.conclucoes
            ).forEach(
                data => {

                    if (
                        habito.conclucoes[data]
                    ) {

                        datas.add(data);

                    }

                }
            );

        }
    );


    document.getElementById(
        "diasCumpridos"
    ).textContent =
        datas.size;

}

// ==========================================
// APROVEITAMENTO
// ==========================================
function atualizarAproveitamento() {
    if (habitos.length === 0) {

        document.getElementById(
            "aproveitamento"
        ).textContent = "0%";

        return;

    }


    const hoje =
        new Date();


    let totalPossivel = 0;

    let totalConcluido = 0;


    // Últimos 30 dias

    for (
        let i = 0;
        i < 30;
        i++
    ) {

        const data =
            new Date(hoje);


        data.setDate(
            hoje.getDate() - i
        );


        const ano =
            data.getFullYear();

        const mes =
            String(
                data.getMonth() + 1
            ).padStart(2, "0");

        const dia =
            String(
                data.getDate()
            ).padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        habitos.forEach(
            habito => {

                totalPossivel++;


                if (
                    habito.conclucoes &&
                    habito.conclucoes[
                        dataFormatada
                    ]
                ) {

                    totalConcluido++;

                }

            }
        );

    }


    const porcentagem =
        totalPossivel === 0
            ? 0
            : Math.round(
                (
                    totalConcluido /
                    totalPossivel
                ) * 100
            );


    document.getElementById(
        "aproveitamento"
    ).textContent =
        `${porcentagem}%`;

}

// ==========================================
// SEMANA ATUAL
// ==========================================
function atualizarSemana() {
    const container =
        document.getElementById(
            "semanaAtual"
        );


    container.innerHTML = "";


    const hoje =
        new Date();


    const domingo =
        new Date(hoje);


    domingo.setDate(
        hoje.getDate() -
        hoje.getDay()
    );


    const nomes =
        [
            "Dom",
            "Seg",
            "Ter",
            "Qua",
            "Qui",
            "Sex",
            "Sáb"
        ];


    let diasConcluidos = 0;


    for (
        let i = 0;
        i < 7;
        i++
    ) {

        const data =
            new Date(domingo);


        data.setDate(
            domingo.getDate() + i
        );


        const ano =
            data.getFullYear();

        const mes =
            String(
                data.getMonth() + 1
            ).padStart(2, "0");

        const dia =
            String(
                data.getDate()
            ).padStart(2, "0");


        const dataFormatada =
            `${ano}-${mes}-${dia}`;


        const algumHabito =
            habitos.some(
                habito =>
                    habito.conclucoes &&
                    habito.conclucoes[
                        dataFormatada
                    ]
            );


        const elemento =
            document.createElement("div");


        elemento.className =
            "dia-semana-dashboard";


        if (algumHabito) {

            elemento.classList.add(
                "concluido"
            );

            diasConcluidos++;

        }


        if (
            dataFormatada === dataHoje()
        ) {

            elemento.classList.add(
                "hoje"
            );

        }


        elemento.innerHTML = `

            ${nomes[i]}

            <span class="numero">
                ${dia}
            </span>

        `;


        container.appendChild(
            elemento
        );

    }


    const percentual =
        Math.round(
            (
                diasConcluidos / 7
            ) * 100
        );


    document.getElementById(
        "progressoSemana"
    ).textContent =
        `${percentual}% da semana`;

}

// ==========================================
// NAVEGAÇÃO — INÍCIO
// ==========================================
  // ATIVA O BOTÃO SELECIONADO
  document.querySelectorAll(
      ".item-navegacao"
  ).forEach(
    botao => {
      botao.addEventListener(
        "click",
        () => {
          document.querySelectorAll(
              ".item-navegacao"
          ).forEach(
            item => {
              item.classList.remove(
                "ativo"
              );
            }
          );

          botao.classList.add(
            "ativo"
          );
        }
      );
    }
  );
  
  // DEFINE AS TELAS DOS MÓDULOS
  const telasModulos = {
      inicio: document.getElementById("telaInicio"),
      habitos: document.getElementById("telaHabitos"),
      alimentacao: document.getElementById("telaAlimentacao"),
      financas: document.getElementById("telaFinancas"),
      treino: document.getElementById("telaTreino"),
      estudos: document.getElementById("telaEstudos"),
      trabalho: document.getElementById("telaTrabalho"),
      metas: document.getElementById("telaMetas"),
      saudeMental: document.getElementById("telaSaudeMental"),
      leitura: document.getElementById("telaLeitura")
  };
  
  // ESCONDE TODOS OS MÓDULOS
  Object.values(
      telasModulos
  ).forEach(
      modulo => {
          modulo.style.display = "none";
      }
  );
  
  // ABRE O DASHBOARD AO INICIAR
  telasModulos.inicio.style.display = "block";
  
  // ELEMENTOS DO MENU
  const btnMenu = document.getElementById("btnMenu");
  const menuModulos = document.getElementById("menuModulos");
  
  // TROCA ENTRE OS MÓDULOS
  document.querySelectorAll(
    ".item-navegacao"
  ).forEach(
    botao => {
      botao.addEventListener(
        "click",
        () => {
          const tela =
            botao.dataset.tela;
          Object.values(
            telasModulos
          ).forEach(
            modulo => {
              modulo.style.display = "none";
            }
          );

          telasModulos[tela].style.display = "block";

          // Fecha o menu lateral
          menuModulos.classList.remove("aberto");

          // Esconde o conteúdo exclusivo do Dashboard
          document.getElementById(
            "cabecalhoDashboard"
          ).style.display = "none";

          // Esconde somente o texto DASHBOARD
          document.getElementById(
            "tituloDashboard"
          ).style.display = "none";
        }
      );
    }
  );
  
  btnMenu.addEventListener("click", () => {
    menuModulos.classList.add("aberto");
  });
  
  const btnVoltarMenu = document.getElementById("btnVoltarMenu");
  
  btnVoltarMenu.addEventListener("click", () => {
    menuModulos.classList.remove("aberto");
  });
  
  document.addEventListener("click", (evento) => {
    const clicouDentroDoMenu = menuModulos.contains(evento.target);
    const clicouNoBotaoMenu = btnMenu.contains(evento.target);

    if (
      menuModulos.classList.contains("aberto") &&
      !clicouDentroDoMenu &&
      !clicouNoBotaoMenu
    ) {
      menuModulos.classList.remove("aberto");
    }
  });

// ==========================================
// GESTO DE ARRASTAR — MENU LATERAL
// ==========================================
let inicioToqueX = 0;
let inicioToqueY = 0;

const distanciaMinimaMenu = 60;

document.addEventListener("touchstart", (evento) => {
  const toque = evento.touches[0];

  inicioToqueX = toque.clientX;
  inicioToqueY = toque.clientY;
});


document.addEventListener("touchend", (evento) => {
  const toque = evento.changedTouches[0];

  const fimToqueX = toque.clientX;
  const fimToqueY = toque.clientY;

  const deslocamentoX = fimToqueX - inicioToqueX;

  const deslocamentoY = fimToqueY - inicioToqueY;


  // Ignora movimentos principalmente verticais
  if (
    Math.abs(deslocamentoX) <
    Math.abs(deslocamentoY)
  ) {
    return;
  }

  // ABRIR MENU
  if (
    deslocamentoX >= distanciaMinimaMenu &&
    inicioToqueX <= 40
  ) {
    menuModulos.classList.add("aberto");
  }

  // FECHAR MENU
  if (
    deslocamentoX <= -distanciaMinimaMenu &&
    menuModulos.classList.contains("aberto")
  ) {
    menuModulos.classList.remove("aberto");
  }
});

const btnDashboard = document.getElementById("btnDashboard");

btnDashboard.addEventListener("click", () => {
  Object.values(telasModulos).forEach(modulo => {
    modulo.style.display = "none";
  });

  telasModulos.inicio.style.display = "block";

  document.getElementById("cabecalhoDashboard").style.display = "block";
  document.getElementById("tituloDashboard").style.display = "inline";

  menuModulos.classList.remove("aberto");

  atualizarAlimentacaoDashboard();
});

// ==========================================
// DASHBOARD
// ==========================================
function atualizarInicio() {
  let maiorSequencia = 0;
  habitos.forEach(
    habito => {
      const sequencia =
        calcularSequenciaAtual(habito);
      if (sequencia > maiorSequencia) {
        maiorSequencia = sequencia;
      }
    }
  );

  document.getElementById(
    "inicioSequencia"
  ).textContent = maiorSequencia;
}

function atualizarHabitosInicio() {
  const container =
  document.getElementById(
    "inicioHabitos"
  );

  container.innerHTML = "";

  habitos.forEach(
    habito => {
      if (habito.arquivado) {
        return;
      }

      const concluido =
      habito.conclucoes &&
      habito.conclucoes[dataHoje()];

      const item = document.createElement("div");

      item.className = "habito-inicio";

      if (concluido) {
        item.classList.add(
          "concluido"
        );
      }

      item.innerHTML = `
        <span class="check-inicio">
          ${concluido ? "✓" : "○"}
        </span>
    
        <div class="conteudo-inicio">
          <span class="nome-inicio">
            ${habito.nome}
          </span>
  
          <span class="categoria-inicio">
            ${habito.categoria}
          </span>
        </div>
      `;

      container.appendChild(item);
    }
  );
}

document.querySelectorAll(
  ".card-modulo-inicio"
).forEach(
  card => {
    card.addEventListener(
      "click",
      () => {
        const modulo = card.dataset.modulo;

        const botao =
        document.querySelector(
          `.item-navegacao[data-tela="${modulo}"]`
        );

        if (botao) {
          botao.click();
        }
      }
    );
  }
);

// ==========================================
// MÓDULO DE HÁBITOS
// ==========================================
  // RENDERIZAR HÁBITOS DE HOJE
  function renderizar() {
      lista.innerHTML = "";
  
      const hoje =
          dataHoje();
  
      habitos.forEach(
          (habito, index) => {
  
              if (habito.arquivado) {
                  return;
              }
  
              const concluidoHoje =
                  habito.conclucoes &&
                  habito.conclucoes[hoje];
  
  
              const div =
                  document.createElement("div");
  
  
              div.className =
                  "habito";
  
  
              if (concluidoHoje) {
  
                  div.classList.add(
                      "completed"
                  );
  
              }
  
              const sequenciaAtual =
                calcularSequenciaAtual(habito);
  
              const maiorSequencia =
                calcularMaiorSequencia(habito);
  
  
              div.innerHTML = `
                  <button
                      class="check ${
                          concluidoHoje
                              ? "completed"
                              : ""
                      }">
                  </button>
              
                  <div class="conteudo-habito">
              
                      <div class="nome">
                          ${habito.nome}
                      
                          <div class="categoria">
                              ${habito.categoria}
                          </div>
                      </div>
              
                      <div class="estatisticas-habito">
              
                          <span class="estatistica">
                              🔥 ${sequenciaAtual} dia${
                                  sequenciaAtual !== 1
                                      ? "s"
                                      : ""
                              }
                          </span>
              
                          <span class="estatistica">
                              🏆 ${maiorSequencia} dia${
                                  maiorSequencia !== 1
                                      ? "s"
                                      : ""
                              }
                          </span>
              
                      </div>
              
                  </div>
              
                  <div class="acoes-habito">
  
                      <button class="subir-habito">
                          ↑
                      </button>
                  
                      <button class="descer-habito">
                          ↓
                      </button>
  
                      <button class="editar-habito">
                          ✏️
                      </button>
                  
                      <button class="arquivar-habito">
                          📦
                      </button>
                  
                      <button class="excluir-habito">
                          🗑️
                      </button>
                  
                  </div>
              `;
  
              div.querySelector(
                  ".check"
              ).addEventListener(
                  "click",
                  () => {
  
                      if (!habito.conclucoes) {
  
                          habito.conclucoes = {};
  
                      }
  
  
                      if (
                          habito.conclucoes[hoje]
                      ) {
  
                          delete habito.conclucoes[hoje];
  
                      } else {
  
                          habito.conclucoes[hoje] =
                              true;
  
                      }
  
  
                      salvarHabitos();
  
                      renderizar();
  
                  }
              );
  
            // EDITAR HÁBITO
            div.querySelector(
                ".editar-habito"
            ).addEventListener(
                "click",
                () => {
            
                    habitoEditando = habito;
            
                    input.value =
                        habito.nome || "";
            
                    categoria.value =
                        habito.categoria || "Pessoal";
            
                    document.getElementById(
                        "tituloModal"
                    ).textContent =
                        "Editar hábito";
            
                    modal.classList.add(
                        "ativo"
                    );
            
                }
            );
  
            // ARQUIVAR HÁBITO
            div.querySelector(
                ".arquivar-habito"
            ).addEventListener(
                "click",
                () => {
            
                    habito.arquivado = true;
            
                    salvarHabitos();
            
                    renderizar();
            
                }
            );
  
            // EXCLUIR HÁBITO
            div.querySelector(
                ".excluir-habito"
            ).addEventListener(
                "click",
                () => {
            
                    const confirmar =
                        confirm(
                            `Tem certeza que deseja excluir "${habito.nome}"?`
                        );
            
                    if (!confirmar) {
                        return;
                    }
            
                    habitos =
                        habitos.filter(
                            item =>
                                item.id !== habito.id
                        );
            
                    salvarHabitos();
            
                    renderizar();
            
                    renderizarCalendario();
            
                }
            );
  
            div.querySelector(
                ".subir-habito"
            ).addEventListener(
                "click",
                () => {
            
                    const indice =
                        habitos.indexOf(habito);
            
                    if (indice > 0) {
            
                        [
                            habitos[indice - 1],
                            habitos[indice]
                        ] = [
                            habitos[indice],
                            habitos[indice - 1]
                        ];
            
                        salvarHabitos();
            
                        renderizar();
            
                    }
            
                }
            );
  
            div.querySelector(
                ".descer-habito"
            ).addEventListener(
                "click",
                () => {
            
                    const indice =
                        habitos.indexOf(habito);
            
                    if (
                        indice <
                        habitos.length - 1
                    ) {
            
                        [
                            habitos[indice],
                            habitos[indice + 1]
                        ] = [
                            habitos[indice + 1],
                            habitos[indice]
                        ];
            
                        salvarHabitos();
            
                        renderizar();
            
                    }
            
                }
            );   
                
                  lista.appendChild(div);
      
              }
          );
  
      atualizarDashboard();
      
      atualizarTreinoHoje();
  
  }
  
  // ==========================================
  // PROGRESSO
  // ==========================================
  function atualizarProgresso() {
    const hoje = dataHoje();
  
    const total = habitos.length;
  
    const concluidos =
    habitos.filter(
      habito =>
      habito.conclucoes &&
      habito.conclucoes[hoje]
    ).length;
  
    const porcentagem =
    total === 0
    ? 0
    : Math.round(
      (concluidos / total) * 100
    );
  
    document.getElementById(
      "progressText"
    ).textContent =
    `${porcentagem}%`;
  
    document.getElementById(
      "inicioProgresso"
    ).textContent =
    `${porcentagem}%`;
  
    document.getElementById(
      "progressBar"
    ).style.width =
    `${porcentagem}%`;
  }
  
  // ==========================================
  // VARIÁVEL DO MÊS
  // ==========================================
  let mesVisualizado =
      new Date(
          new Date().getFullYear(),
          new Date().getMonth(),
          1
      );
  
  
  // ==========================================
  // DIA SELECIONADO
  // ==========================================
  
  let diaSelecionado =
      dataHoje();
  
  
  // ==========================================
  // RENDERIZAR CALENDÁRIO
  // ==========================================
  
  function renderizarCalendario() {
  
      diasCalendario.innerHTML = "";
  
  
      const ano =
          mesVisualizado.getFullYear();
  
      const mes =
          mesVisualizado.getMonth();
  
  
      const nomeMes =
          mesVisualizado.toLocaleDateString(
              "pt-BR",
              {
                  month: "long",
                  year: "numeric"
              }
          );
  
  
      document.getElementById(
          "mesAtual"
      ).textContent =
          nomeMes;
  
  
      // Primeiro dia do mês
  
      const primeiroDia =
          new Date(
              ano,
              mes,
              1
          ).getDay();
  
  
      // Último dia do mês
  
      const ultimoDia =
          new Date(
              ano,
              mes + 1,
              0
          ).getDate();
  
  
      // Espaços antes do primeiro dia
  
      for (
          let i = 0;
          i < primeiroDia;
          i++
      ) {
  
          const vazio =
              document.createElement("div");
  
          vazio.className =
              "dia vazio";
  
          diasCalendario.appendChild(
              vazio
          );
  
      }
  
  
      // Dias do mês
  
      for (
          let dia = 1;
          dia <= ultimoDia;
          dia++
      ) {
  
          const data =
              criarData(
                  ano,
                  mes,
                  dia
              );
  
  
          const elemento =
              document.createElement("div");
  
  
          elemento.className =
              "dia";
  
  
          elemento.textContent =
              dia;
  
  
          // ==================================
          // VERIFICAR HÁBITOS DO DIA
          // ==================================
  
          const quantidade =
              habitos.filter(
                  habito =>
                      habito.conclucoes &&
                      habito.conclucoes[data]
              ).length;
  
  
          if (quantidade > 0) {
  
              elemento.classList.add(
                  "com-habitos"
              );
  
          }
  
  
          // ==================================
          // HOJE
          // ==================================
  
          if (data === dataHoje()) {
  
              elemento.classList.add(
                  "hoje"
              );
  
          }
  
  
          // ==================================
          // SELECIONADO
          // ==================================
  
          if (data === diaSelecionado) {
  
              elemento.classList.add(
                  "selecionado"
              );
  
          }
  
  
          // ==================================
          // CLICAR NO DIA
          // ==================================
  
          elemento.addEventListener(
              "click",
              () => {
  
                  diaSelecionado =
                      data;
  
                  renderizarCalendario();
  
                  mostrarDetalhesDia();
  
              }
          );
  
  
          diasCalendario.appendChild(
              elemento
          );
  
      }
  
  
      mostrarDetalhesDia();
  
  }
  
  
  // ==========================================
  // DETALHES DO DIA
  // ==========================================
  
  function mostrarDetalhesDia() {
  
      detalhesDia.innerHTML = "";
  
  
      const data =
          diaSelecionado;
  
  
      const [ano, mes, dia] =
          data.split("-");
  
  
      const dataFormatada =
          new Date(
              Number(ano),
              Number(mes) - 1,
              Number(dia)
          ).toLocaleDateString(
              "pt-BR",
              {
                  weekday: "long",
                  day: "numeric",
                  month: "long"
              }
          );
  
  
      const titulo =
          document.createElement("h3");
  
  
      titulo.textContent =
          dataFormatada;
  
  
      detalhesDia.appendChild(
          titulo
      );
  
  
      // ==================================
      // HÁBITOS CONCLUÍDOS
      // ==================================
  
      const concluidos =
          habitos.filter(
              habito =>
                  habito.conclucoes &&
                  habito.conclucoes[data]
          );
  
  
      // ==================================
      // NENHUM
      // ==================================
  
      if (concluidos.length === 0) {
  
          const mensagem =
              document.createElement("p");
  
  
          mensagem.className =
              "sem-habitos";
  
  
          mensagem.textContent =
              "Nenhum hábito concluído neste dia.";
  
  
          detalhesDia.appendChild(
              mensagem
          );
  
  
          return;
  
      }
  
  
      // ==================================
      // LISTA
      // ==================================
  
      concluidos.forEach(
          habito => {
  
              const div =
                  document.createElement("div");
  
  
              div.className =
                  "habito-historico concluido";
  
  
              div.textContent =
                  `✓ ${habito.nome}`;
  
  
              detalhesDia.appendChild(
                  div
              );
  
          }
      );
  
  }
  
  
  // ==========================================
  // MUDAR MÊS - ANTERIOR
  // ==========================================
  
  document.getElementById(
      "mesAnterior"
  ).addEventListener(
      "click",
      () => {
  
          mesVisualizado =
              new Date(
                  mesVisualizado.getFullYear(),
                  mesVisualizado.getMonth() - 1,
                  1
              );
  
  
          renderizarCalendario();
  
      }
  );
  
  
  // ==========================================
  // MUDAR MÊS - PRÓXIMO
  // ==========================================
  
  document.getElementById(
      "mesProximo"
  ).addEventListener(
      "click",
      () => {
  
          mesVisualizado =
              new Date(
                  mesVisualizado.getFullYear(),
                  mesVisualizado.getMonth() + 1,
                  1
              );
  
  
          renderizarCalendario();
  
      }
  );
  
  // ==========================================
  // CANCELAR NOVO HÁBITO
  // ==========================================
  document.getElementById(
      "cancelarHabito"
  ).addEventListener(
      "click",
      () => {
          input.value = "";
  
          modal.classList.remove(
              "ativo"
          );
  
          habitoEditando = null;
      }
  );
  
  modal.addEventListener(
      "click",
      (evento) => {
  
          if (
              evento.target === modal
          ) {
  
              input.value = "";
  
              modal.classList.remove(
                  "ativo"
              );
  
              habitoEditando = null;
  
          }
  
      }
  );
  
  // ==========================================
  // SALVAR HÁBITO
  // ==========================================
  document.getElementById(
      "salvarHabito"
  ).addEventListener(
      "click",
      () => {
  
          const nome =
              input.value.trim();
  
          if (nome === "") {
              return;
          }
  
          // EDITANDO UM HÁBITO EXISTENTE
          if (habitoEditando) {
  
              habitoEditando.nome =
                  nome;
  
              habitoEditando.categoria =
                  categoria.value;
  
              habitoEditando =
                  null;
  
          }
  
          // CRIANDO UM NOVO HÁBITO
          else {
  
              habitos.push({
  
                  id:
                      Date.now(),
  
                  nome:
                      nome,
  
                  categoria:
                      categoria.value,
  
                  arquivado:
                      false,
  
                  conclucoes:
                      {}
  
              });
  
          }
  
          salvarHabitos();
  
          input.value = "";
  
          modal.classList.remove(
              "ativo"
          );
  
          document.getElementById(
              "tituloModal"
          ).textContent =
              "Novo hábito";
  
          renderizar();
  
          renderizarCalendario();
  
      }
  );
  
  // INICIALIZAÇÃO
  mostrarData();
  renderizar();
  renderizarCalendario();

  // ESTUDOS DA TARDE - REGISTRO AUTOMÁTICO
  const metasEstudos = {
    programacao: 60,
    digitacao: 20,
    ingles: 15
  };
  
  const atividadesEstudos = [
    {
        chave: "programacao",
        tempo: "tempoProgramacao",
        meta: 60
    },
    {
        chave: "digitacao",
        tempo: "tempoDigitacao",
        meta: 20
    },
    {
        chave: "ingles",
        tempo: "tempoIngles",
        meta: 15
    }
  ];
  
  function atualizarResumoEstudosTarde() {
    const estudos = JSON.parse(
        localStorage.getItem("estudosTarde") || "{}"
    );

    const hoje = dataHoje();
    const registro = estudos[hoje] || {};

    let tempoTotal = 0;
    let concluidas = 0;

    atividadesEstudos.forEach(atividade => {

        const dados = registro[atividade.chave] || {
            minutos: 0,
            concluido: false
        };

        const minutos = Number(dados.minutos) || 0;

        const elementoTempo =
            document.getElementById(atividade.tempo);

        if (elementoTempo) {
            elementoTempo.textContent = `${minutos} min`;
        }

        tempoTotal += minutos;

        if (minutos >= atividade.meta) {
            concluidas++;
        }
    });

    document.getElementById("tempoTotalEstudos").textContent =
        `${tempoTotal} min`;

    document.getElementById("totalAtividadesEstudos").textContent =
        `${concluidas}/3`;
  }
  
  // REGISTRAR TEMPO AUTOMATICAMENTE
  document.querySelectorAll(".btn-tempo-estudo").forEach(botao => {
    botao.addEventListener("click", () => {

        const atividade = botao.dataset.atividade;
        const minutosAdicionar = Number(botao.dataset.minutos);

        const hoje = dataHoje();

        let estudos = JSON.parse(
            localStorage.getItem("estudosTarde") || "{}"
        );

        if (!estudos[hoje]) {
            estudos[hoje] = {};
        }

        if (!estudos[hoje][atividade]) {
            estudos[hoje][atividade] = {
                minutos: 0,
                concluido: false
            };
        }

        const registro = estudos[hoje][atividade];

        registro.minutos += minutosAdicionar;

        registro.concluido =
            registro.minutos >= metasEstudos[atividade];

        localStorage.setItem(
            "estudosTarde",
            JSON.stringify(estudos)
        );

        atualizarResumoEstudosTarde();
    });
  });
  
  atualizarResumoEstudosTarde();

// ========================================
// MÓDULO DE TRABALHO
// ========================================
  // TRABALHO - JORNADA
  let jornadaTrabalho =
    JSON.parse(localStorage.getItem("jornadaTrabalho")) || {};
  
  // HISTÓRICO DE JORNADAS
  let jornadasTrabalho =
    JSON.parse(localStorage.getItem("jornadasTrabalho")) || [];
  
  // MIGRAR JORNADA ATUAL PARA O HISTÓRICO
  if (
    jornadaTrabalho.data &&
    jornadaTrabalho.entrada
  ) {
    const jaExiste =
      jornadasTrabalho.some(
        jornada =>
          jornada.data === jornadaTrabalho.data
      );
    if (!jaExiste) {
      jornadasTrabalho.push({
        data: jornadaTrabalho.data,
        entrada: jornadaTrabalho.entrada,
        saida: jornadaTrabalho.saida || null
      });

      localStorage.setItem(
        "jornadasTrabalho",
        JSON.stringify(jornadasTrabalho)
      );
    }
  }

  // JORNADA
  const entradaTrabalho = document.getElementById("entradaTrabalho");
  const saidaTrabalho = document.getElementById("saidaTrabalho");
  const statusTrabalho = document.getElementById("statusTrabalho");
  const statusTrabalhoRotina = document.getElementById("statusTrabalhoRotina");
  const btnIniciarJornada = document.getElementById("btnIniciarJornada");
  const btnFinalizarJornada = document.getElementById("btnFinalizarJornada");

  // DATA DE HOJE
  function obterDataHoje() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
  }

  // FORMATAR HORÁRIO
  function formatarHorario(data) {
    if (!data) {
      return "—";
    }
    const horario =
      new Date(data);
    
    return horario.toLocaleTimeString(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  }

  // INICIAR JORNADA
  btnIniciarJornada.addEventListener("click", () => {
    const hoje = obterDataHoje();

    if (
      jornadaTrabalho.data === hoje &&
      jornadaTrabalho.entrada
    ) {
      return;
    }

    jornadaTrabalho = {
      data: hoje,

      entrada: new Date().toISOString(),

      saida: null
    };

    // SALVA A JORNADA ATUAL
    localStorage.setItem(
      "jornadaTrabalho",
      JSON.stringify(jornadaTrabalho)
    );


    // ATUALIZA O HISTÓRICO
    const indice =
      jornadasTrabalho.findIndex(
        jornada =>
          jornada.data === hoje
      );
  
    if (indice === -1) {
      jornadasTrabalho.push({
        data: hoje,
        entrada: jornadaTrabalho.entrada,
        saida: null
      });
    } else {
      jornadasTrabalho[indice] = {
        data: hoje,
        entrada: jornadaTrabalho.entrada,
        saida: null
      };
    }
  
    localStorage.setItem(
      "jornadasTrabalho",
      JSON.stringify(jornadasTrabalho)
    );

    renderizarJornada();
  });

  // FINALIZAR JORNADA
  btnFinalizarJornada.addEventListener("click", () => {
    const hoje = obterDataHoje();
    if (
      jornadaTrabalho.data !== hoje ||
      !jornadaTrabalho.entrada
    ) {
      alert("Inicie a jornada primeiro.");
      return;
    }

    if (jornadaTrabalho.saida) {
      return;
    }

    // Registra a saída
    jornadaTrabalho.saida =
      new Date().toISOString();

    // Salva a jornada atual
    localStorage.setItem(
      "jornadaTrabalho",
      JSON.stringify(jornadaTrabalho)
    );

    // ATUALIZA O HISTÓRICO
    const indice =
    jornadasTrabalho.findIndex(
      jornada =>
        jornada.data === hoje
    );

    if (indice !== -1) {
      jornadasTrabalho[indice].saida = jornadaTrabalho.saida;
    } else {
      jornadasTrabalho.push({
        data: hoje,
        entrada: jornadaTrabalho.entrada,
        saida: jornadaTrabalho.saida
      });
    }

    localStorage.setItem(
      "jornadasTrabalho",
      JSON.stringify(jornadasTrabalho)
    );

    renderizarJornada();
  });
  
  // CALCULO HORA EXTRA
  function calcularHoraExtra(entrada, saida) {
    if (!entrada || !saida) {
      return {
        passou: false,
        minutos: 0
      };
    }

    const inicio = new Date(entrada);
    const fim = new Date(saida);
    const minutosTrabalhados = Math.floor((fim - inicio) / 60000);
    
    // JORNADA NORMAL:
      // 6 horas de trabalho + 30 min de intervalo
      const jornadaNormal = 390;
      const horaExtra = minutosTrabalhados - jornadaNormal;
      return {
        passou: horaExtra > 0,
        minutos: Math.max(
          0,
          horaExtra
        )
      };
  }
  
  // FORMATAR HORA EXTRA
  function formatarHoraExtra(minutos) {
    const horas = Math.floor(minutos / 60);
    const minutosRestantes = minutos % 60;
    if (horas === 0) {
      return `${minutosRestantes}min`;
    }
    if (minutosRestantes === 0) {
      return `${horas}h`;
    }
    return `${horas}h${String(
      minutosRestantes
    ).padStart(2, "0")}`;
  }
  
  // RENDERIZAR JORNADA
  function renderizarJornada() {
    const hoje = obterDataHoje();
    if (jornadaTrabalho.data !== hoje) {
      entradaTrabalho.textContent = "—";
      saidaTrabalho.textContent = "—";
    
      statusTrabalho.textContent = "⚪ Não iniciada";
    
      statusTrabalhoRotina.textContent = "⚪ Não iniciada";
    
      passouHorarioTrabalho.checked = false;
    
      horaExtraTrabalho.textContent = "⏱️ Hora extra: 0min";
      return;
    }
  
    entradaTrabalho.textContent = formatarHorario(jornadaTrabalho.entrada);
    saidaTrabalho.textContent = formatarHorario(jornadaTrabalho.saida);
  
    if (!jornadaTrabalho.entrada) {
      statusTrabalho.textContent = "⚪ Não iniciada";
      statusTrabalhoRotina.textContent = "⚪ Não iniciada";
    
    } else if (!jornadaTrabalho.saida) {
      statusTrabalho.textContent = "🟡 Em andamento";
      statusTrabalhoRotina.textContent = "🟡 Em andamento";
    
    } else {
      statusTrabalho.textContent = "🟢 Finalizada";
      statusTrabalhoRotina.textContent = "🟢 Finalizada";
    }
  
    const resultadoHoraExtra = calcularHoraExtra(jornadaTrabalho.entrada, jornadaTrabalho.saida);

    passouHorarioTrabalho.checked = resultadoHoraExtra.passou;

    horaExtraTrabalho.textContent = `⏱️ Hora extra: ${formatarHoraExtra(resultadoHoraExtra.minutos)}`;
  }
  
  // MÊS QUE ESTÁ SENDO EXIBIDO NO HISTÓRICO
  let mesHistoricoAtual = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  // HISTÓRICO DA JORNADA EM FORMATO DE CALENDÁRIO
  function renderizarHistoricoJornada() {
    const container = document.getElementById(
      "listaHistoricoJornada"
    );

    if (!container) return;

    container.innerHTML = "";

    const ano = mesHistoricoAtual.getFullYear();
    const mes = mesHistoricoAtual.getMonth();

    const nomeMes = mesHistoricoAtual.toLocaleDateString(
      "pt-BR",
      {
        month: "long",
        year: "numeric"
      }
    );

    // CABEÇALHO E NAVEGAÇÃO ENTRE MESES
    const cabecalho = document.createElement("div");
    cabecalho.className = "calendario-jornada-cabecalho";

    cabecalho.innerHTML = `
      <button type="button"
        class="btn-mes-jornada"
        data-mes="-1"
        aria-label="Mês anterior">
        &#8249;
      </button>

      <h3>${nomeMes}</h3>

      <button type="button"
        class="btn-mes-jornada"
        data-mes="1"
        aria-label="Próximo mês">
        &#8250;
      </button>
    `;

    container.appendChild(cabecalho);

    // LEGENDA
    const legenda = document.createElement("div");
    legenda.className = "legenda-calendario-jornada";

    legenda.innerHTML = `
      <span><i class="legenda-cor jornada-completa"></i> Finalizada</span>
      <span><i class="legenda-cor jornada-pendente"></i> Em andamento</span>
      <span><i class="legenda-cor jornada-vazia"></i> Sem registro</span>
    `;

    container.appendChild(legenda);

    // DIAS DA SEMANA
    const calendario = document.createElement("div");
    calendario.className = "calendario-jornada";

    ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]
      .forEach(dia => {
        const titulo = document.createElement("div");
        titulo.className = "calendario-dia-semana";
        titulo.textContent = dia;
        calendario.appendChild(titulo);
      });

    // PRIMEIRO DIA DO MÊS
    // JavaScript: domingo = 0; calendário: segunda = 0
    const primeiroDia = new Date(ano, mes, 1);
    const deslocamento = (primeiroDia.getDay() + 6) % 7;

    // ESPAÇOS ANTES DO DIA 1
    for (let i = 0; i < deslocamento; i++) {
      const vazio = document.createElement("div");
      vazio.className = "calendario-dia calendario-dia-vazio";
      vazio.setAttribute("aria-hidden", "true");
      calendario.appendChild(vazio);
    }

    const totalDias = new Date(ano, mes + 1, 0).getDate();

    for (let dia = 1; dia <= totalDias; dia++) {
      const data = [
        ano,
        String(mes + 1).padStart(2, "0"),
        String(dia).padStart(2, "0")
      ].join("-");

      const jornada = jornadasTrabalho.find(
        item => item.data === data
      );

      const quadrado = document.createElement("div");
      quadrado.className = "calendario-dia";

      if (!jornada) {
        quadrado.classList.add("jornada-vazia");
      } else if (jornada.entrada && jornada.saida) {
        quadrado.classList.add("jornada-completa");
      } else if (jornada.entrada) {
        quadrado.classList.add("jornada-pendente");
      } else {
        quadrado.classList.add("jornada-vazia");
      }

      const numeroDia = document.createElement("strong");
      numeroDia.className = "calendario-numero-dia";
      numeroDia.textContent = dia;
      quadrado.appendChild(numeroDia);

      if (jornada) {
        const entrada = document.createElement("span");
        entrada.className = "calendario-horario";
        entrada.textContent = jornada.entrada
          ? `Entrada ${formatarHorario(jornada.entrada)}`
          : "Sem entrada";

        const saida = document.createElement("span");
        saida.className = "calendario-horario";
        saida.textContent = jornada.saida
          ? `Saída ${formatarHorario(jornada.saida)}`
          : "Sem saída";

        quadrado.appendChild(entrada);
        quadrado.appendChild(saida);

      } else {
        const semRegistro = document.createElement("span");
        semRegistro.className = "calendario-sem-registro";
        semRegistro.textContent = "—";
        quadrado.appendChild(semRegistro);
      }
      
      // MENU DISPONÍVEL EM TODOS OS DIAS
      const menu = document.createElement("div");
      menu.className = "menu-historico-jornada";

      menu.innerHTML = `
        <button
          type="button"
          class="btn-menu-pontos btn-menu-historico"
          aria-label="Opções da jornada"
          aria-expanded="false"
          data-data="${data}">
          ⋮
        </button>

        <div
          class="opcoes-menu-pontos opcoes-menu-historico"
          style="display: none;">
          <button type="button"
            class="btn-editar-jornada"
            data-data="${data}">
              Editar
          </button>

          <button type="button"
            class="btn-excluir-jornada"
            data-data="${data}">
              Excluir
          </button>
        </div>
      `;

        quadrado.appendChild(menu);

      calendario.appendChild(quadrado);
    }

    container.appendChild(calendario);
  }

  // NAVEGAR ENTRE OS MESES
  document.getElementById("listaHistoricoJornada")
  ?.addEventListener("click", evento => {
    const botao = evento.target.closest(".btn-mes-jornada");

    if (!botao) return;

    const quantidade = Number(botao.dataset.mes);

    mesHistoricoAtual = new Date(
      mesHistoricoAtual.getFullYear(),
      mesHistoricoAtual.getMonth() + quantidade,
      1
    );

    renderizarHistoricoJornada();
  });

  // MENU DE TRES PONTINHOS - JORNADA
  const btnMenuJornada = document.getElementById("btnMenuJornada");
  const opcoesMenuJornada = document.getElementById("opcoesMenuJornada");

  // ABRIR E FECHAR MENU
  btnMenuJornada.addEventListener("click", (evento) => {
  evento.stopPropagation();
    const estaAberto = opcoesMenuJornada.style.display !== "none";
    opcoesMenuJornada.style.display = estaAberto ? "none" : "block";
    btnMenuJornada.setAttribute(
      "aria-expanded",
      String(!estaAberto)
    );
  });
  
  // FECHAR AO CLICAR FORA
  document.addEventListener("click", (evento) => {
    if (
      !evento.target.closest(".menu-jornada")
    ) {
      opcoesMenuJornada.style.display = "none";

      btnMenuJornada.setAttribute(
        "aria-expanded",
        "false"
      );
    }
  });
  
  // FECHAR AO ESCOLHER UMA OPÇÃO
  opcoesMenuJornada.addEventListener("click", (evento) => {
    if (evento.target.closest("#btnAbrirHistoricoJornada")) {
      opcoesMenuJornada.style.display = "none";

      btnMenuJornada.setAttribute(
        "aria-expanded",
        "false"
      );
    }
  });

  // ABRIR HISTÓRICO DA JORNADA
  const btnAbrirHistoricoJornada = document.getElementById("btnAbrirHistoricoJornada");
  const btnVoltarHistoricoJornada = document.getElementById("btnVoltarHistoricoJornada");
  const telaHistoricoJornada = document.getElementById("telaHistoricoJornada");
  
  // ABRIR
  btnAbrirHistoricoJornada.addEventListener(
    "click",
    () => {
      document.getElementById(
        "telaTrabalho"
      ).style.display = "none";

      telaHistoricoJornada.style.display = "block";

      renderizarHistoricoJornada();
    }
  );
  
  // VOLTAR
  btnVoltarHistoricoJornada.addEventListener(
      "click",
      () => {
  
          telaHistoricoJornada.style.display =
              "none";
  
          document.getElementById(
              "telaTrabalho"
          ).style.display = "block";
  
      }
  );
  
  // EDITAR JORNADA
  let dataJornadaEditando = null;
  
  const modalEditarJornada = document.getElementById("modalEditarJornada");
  const dataEditarJornada = document.getElementById("dataEditarJornada");
  const editarEntradaJornada = document.getElementById("editarEntradaJornada");
  const editarSaidaJornada = document.getElementById("editarSaidaJornada");
  const btnCancelarEdicaoJornada = document.getElementById("btnCancelarEdicaoJornada");
  const btnSalvarEdicaoJornada = document.getElementById("btnSalvarEdicaoJornada");
  
  // CONVERTER HORÁRIO PARA INPUT
  function obterHoraParaInput(data) {
    if (!data) {
      return "";
    }

    const horario = new Date(data);

    return horario.toLocaleTimeString(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }
    );
  }
  
  // ABRIR EDIÇÃO DA JORNADA
  function abrirEdicaoJornada(data) {
    const jornada =
      jornadasTrabalho.find(
        item => item.data === data
      );
  
    dataJornadaEditando = data;
  
    const [ano, mes, dia] =
      data.split("-");
  
    dataEditarJornada.textContent =
      `${dia}/${mes}/${ano}`;
  
    editarEntradaJornada.value =
      obterHoraParaInput(
        jornada?.entrada || ""
      );
  
    editarSaidaJornada.value =
      obterHoraParaInput(
        jornada?.saida || ""
      );
  
    modalEditarJornada.style.display =
      "flex";
  }
  
  // MENU INTELIGENTE DO HISTÓRICO
  let menuHistoricoAtivo = null;
  let botaoHistoricoAtivo = null;
  let origemMenuHistorico = null;
  let fundoMenuHistorico = null;

  // FECHAR MENU
  function fecharMenuHistorico() {
    if (menuHistoricoAtivo) {
      menuHistoricoAtivo.style.display = "none";
      menuHistoricoAtivo.style.top = "";
      menuHistoricoAtivo.style.left = "";
      menuHistoricoAtivo.classList.remove("menu-flutuante");

      if (origemMenuHistorico) {
        origemMenuHistorico.appendChild(menuHistoricoAtivo);
      }
    }

    if (botaoHistoricoAtivo) {
      botaoHistoricoAtivo.setAttribute("aria-expanded", "false");
    }

    if (fundoMenuHistorico) {
      fundoMenuHistorico.remove();
    }

    menuHistoricoAtivo = null;
    botaoHistoricoAtivo = null;
    origemMenuHistorico = null;
    fundoMenuHistorico = null;
  }

  // ABRIR MENU
  function abrirMenuHistorico(botao, menu) {
    fecharMenuHistorico();

    menuHistoricoAtivo = menu;
    botaoHistoricoAtivo = botao;
    origemMenuHistorico = menu.parentElement;

    // Cria o fundo embaçado
    fundoMenuHistorico = document.createElement("div");
    fundoMenuHistorico.className = "fundo-menu-pontos";

    document.body.appendChild(fundoMenuHistorico);

    fundoMenuHistorico.addEventListener("click", fecharMenuHistorico);

    // Coloca o menu acima do calendário
    document.body.appendChild(menu);

    menu.classList.add("menu-flutuante");
    menu.style.display = "block";

    botao.setAttribute("aria-expanded", "true");

    // Calcula o espaço disponível
    const posicao = botao.getBoundingClientRect();
    const largura = menu.offsetWidth;
    const altura = menu.offsetHeight;

    const margem = 12;
    const distancia = 6;

    const larguraTela = document.documentElement.clientWidth;
    const alturaTela = document.documentElement.clientHeight;

    let esquerda = posicao.right - largura;
    let topo = posicao.bottom + distancia;

    // Verifica o espaço à esquerda
    if (esquerda < margem) {
      esquerda = posicao.left;
    }

    // Impede que ultrapasse as laterais
    esquerda = Math.max(
      margem,
      Math.min(esquerda, larguraTela - largura - margem)
    );

    // Abre para cima se não houver espaço abaixo
    if (topo + altura > alturaTela - margem) {
      topo = posicao.top - altura - distancia;
    }

    // Impede que ultrapasse a tela verticalmente
    topo = Math.max(
      margem,
      Math.min(topo, alturaTela - altura - margem)
    );

    menu.style.left = `${esquerda}px`;
    menu.style.top = `${topo}px`;
  }

  // Fecha ao redimensionar a tela
  window.addEventListener("resize", fecharMenuHistorico);

  // Fecha ao pressionar ESC
  document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
      fecharMenuHistorico();
    }
  });

  document.addEventListener("click", evento => {
    // ABRIR OU FECHAR MENU DOS TRES PONTINHOS
    const botaoMenu = evento.target.closest(
      ".btn-menu-historico"
    );

    if (botaoMenu) {
      evento.stopPropagation();

      if (botaoHistoricoAtivo === botaoMenu) {
        fecharMenuHistorico();
        return;
      }

      const menu = botaoMenu.nextElementSibling;

      if (menu) {
        abrirMenuHistorico(botaoMenu, menu);
      }

      return;
    }
  
    // EDITAR JORNADA
    const botaoEditar = evento.target.closest(
      ".btn-editar-jornada"
    );
  
    if (botaoEditar) {
      fecharMenuHistorico();
      abrirEdicaoJornada(botaoEditar.dataset.data);
      return;
    }
  
    // EXCLUIR JORNADA
    const botaoExcluir = evento.target.closest(
      ".btn-excluir-jornada"
    );
  
    if (botaoExcluir) {
      const data = botaoExcluir.dataset.data;

      fecharMenuHistorico();
  
      const confirmar = confirm(
        "Deseja excluir o registro desta jornada? Essa ação não pode ser desfeita."
      );
  
      if (!confirmar) {
        return;
      }
  
      jornadasTrabalho = jornadasTrabalho.filter(
        jornada => jornada.data !== data
      );
  
      localStorage.setItem(
        "jornadasTrabalho",
        JSON.stringify(jornadasTrabalho)
      );
  
      // Sincroniza a jornada atual se for o dia de hoje
      if (jornadaTrabalho.data === data) {
        jornadaTrabalho = {};
  
        localStorage.setItem(
          "jornadaTrabalho",
          JSON.stringify(jornadaTrabalho)
        );
  
        renderizarJornada();
      }
  
      renderizarHistoricoJornada();
    }
  });

  // FECHAR MENUS AO CLICAR FORA
  document.addEventListener("click", evento => {
    if (evento.target.closest(".menu-historico-jornada")) {
      return;
    }
  
    document.querySelectorAll(
      ".opcoes-menu-historico"
    ).forEach(menu => {
      menu.style.display = "none";
  
      const botao = menu.previousElementSibling;
  
      if (botao) {
        botao.setAttribute("aria-expanded", "false");
      }
    });
  });

  // BOTÃO CANCELAR JORNADA
  btnCancelarEdicaoJornada.addEventListener(
    "click",
    () => {
      modalEditarJornada.style.display =
        "none";

      dataJornadaEditando = null;
    }
  );
  
  
  // BOTÃO SALVAR EDIÇÃO JORNADA
  btnSalvarEdicaoJornada.addEventListener(
    "click",
    () => {
      if (!dataJornadaEditando) {
        return;
      }

      let jornada =
        jornadasTrabalho.find(
          item =>
            item.data === dataJornadaEditando
        );

      // CRIA UMA NOVA JORNADA SE NÃO EXISTIR
      if (!jornada) {
        jornada = {
          data: dataJornadaEditando,
          entrada: null,
          saida: null
        };

        jornadasTrabalho.push(jornada);
      }

      // ATUALIZA ENTRADA
      if (editarEntradaJornada.value) {
        jornada.entrada =
          new Date(
            `${dataJornadaEditando}T${editarEntradaJornada.value}:00`
          ).toISOString();
      } else {
        jornada.entrada = null;
      }

      // ATUALIZA SAÍDA
      if (editarSaidaJornada.value) {
        jornada.saida =
          new Date(
            `${dataJornadaEditando}T${editarSaidaJornada.value}:00`
          ).toISOString();
      } else {
        jornada.saida = null;
      }

      // SALVA HISTÓRICO
      localStorage.setItem(
        "jornadasTrabalho",
        JSON.stringify(jornadasTrabalho)
      );

      // SE FOR O DIA ATUAL,
      // ATUALIZA A JORNADA PRINCIPAL
      if (
        dataJornadaEditando === obterDataHoje()
      ) {
        jornadaTrabalho = {
          data: jornada.data,
          entrada: jornada.entrada,
          saida: jornada.saida
        };

        localStorage.setItem(
          "jornadaTrabalho",
          JSON.stringify(jornadaTrabalho)
        );

        renderizarJornada();
      }

      modalEditarJornada.style.display = "none";
      dataJornadaEditando = null;

      renderizarHistoricoJornada();
    }
  );
  
  // CARREGAR JORNADA
  renderizarJornada();
  renderizarHistoricoJornada();

// ========================================
// MÓDULO DE ESTUDOS — MODAL
// ========================================
  console.log("ESTUDOS FOI CARREGADO");
  
  const btnNovoEstudo = document.getElementById("btnNovoEstudo");
  const modalEstudo = document.getElementById("modalEstudo");
  const cancelarEstudo = document.getElementById("cancelarEstudo");
  const tipoEstudo = document.getElementById("tipoEstudo");
  const camposFaculdade = document.getElementById("camposFaculdade");
  
  // Abrir modal
  btnNovoEstudo.addEventListener("click", () => {
    modalEstudo.classList.add("ativo");
  });
  
  // Fechar modal pelo botão Cancelar
  cancelarEstudo.addEventListener("click", () => {
    modalEstudo.classList.remove("ativo");
  });
  
  // Fechar clicando fora da caixa
  modalEstudo.addEventListener("click", (evento) => {
    if (evento.target === modalEstudo) {
      modalEstudo.classList.remove("ativo");
    }
  });
  
  // Mostrar/esconder campos específicos da faculdade
  tipoEstudo.addEventListener("change", () => {
    if (tipoEstudo.value === "faculdade") {
      camposFaculdade.style.display = "block"; 
    } else {
      camposFaculdade.style.display = "none";
    }
  });
  
  // MÓDULO ESTUDOS — SALVAR ESTUDO
  const salvarEstudo = document.getElementById("salvarEstudo");
  const nomeEstudo = document.getElementById("nomeEstudo");
  const cursoFaculdade = document.getElementById("cursoFaculdade");
  const semestreFaculdade = document.getElementById("semestreFaculdade");
  const listaEstudos = document.getElementById("listaEstudos");
  
  // Carregar estudos salvos
  let estudos = JSON.parse(localStorage.getItem("estudos")) || [];
  
  // Mostrar estudos na tela
  function renderizarEstudos() {
    listaEstudos.innerHTML = "";
    if (estudos.length === 0) {
      listaEstudos.innerHTML = `
        <p class="estado-vazio-estudos">
          Você ainda não cadastrou nenhum estudo.
        </p>
      `;
      return;
    }
  
    estudos.forEach((estudo) => {
      const card = document.createElement("div");
      card.className = "card-estudo";
  
      card.addEventListener("click", () => {
          abrirDetalheEstudo(estudo.id);
      });

      let icone = "📚";

      if (estudo.tipo === "faculdade") {
          icone = "🎓";
      }

      if (estudo.tipo === "curso") {
          icone = "💻";
      }

      if (estudo.tipo === "certificacao") {
          icone = "🏆";
      }

      if (estudo.tipo === "pessoal") {
          icone = "🧠";
      }

      card.innerHTML = `
        <div class="card-estudo-cabecalho">
          <span class="icone-estudo">
            ${icone}
          </span>

          <div>
            <h3>
              ${estudo.nome}
            </h3>

            ${
              estudo.tipo === "faculdade"
              ? `
                  <p>
                    ${estudo.curso}
                  </p>
  
                  <small>
                    ${estudo.semestre}
                  </small>
                `
              : `
                  <p>
                    ${estudo.tipo}
                  </p>
                `
            }
          </div>
        </div>

        <div class="progresso-estudo">
          <div class="barra-progresso-estudo">
            <div
              style="width: ${estudo.progresso}%">
            </div>
          </div>

          <span>
              ${estudo.progresso}%
          </span>
        </div>
      `;

      listaEstudos.appendChild(card);
    });
  }
  
  // MÓDULO ESTUDOS — DETALHE DO ESTUDO
  const detalheEstudo = document.getElementById("detalheEstudo");
  const conteudoDetalheEstudo = document.getElementById("conteudoDetalheEstudo");
  const btnVoltarEstudos = document.getElementById("btnVoltarEstudos");
  const modalMateria = document.getElementById("modalMateria");
  const nomeMateria = document.getElementById("nomeMateria");
  const salvarMateria = document.getElementById("salvarMateria");
  const cancelarMateria = document.getElementById("cancelarMateria");
  const modalConteudo = document.getElementById("modalConteudo");
  const nomeConteudo = document.getElementById("nomeConteudo");
  const statusConteudo = document.getElementById("statusConteudo");
  const salvarConteudo = document.getElementById("salvarConteudo");
  const cancelarConteudo = document.getElementById("cancelarConteudo");
  const excluirConteudo = document.getElementById("excluirConteudo");
  const modalAtividade = document.getElementById("modalAtividade");
  const nomeAtividade = document.getElementById("nomeAtividade");
  const dataAtividade = document.getElementById("dataAtividade");
  const statusAtividade = document.getElementById("statusAtividade");
  const dashboardAtividade = document.getElementById("dashboardAtividade");
  const salvarAtividade = document.getElementById("salvarAtividade");
  const cancelarAtividade = document.getElementById("cancelarAtividade");
  const excluirAtividade = document.getElementById("excluirAtividade");
  
  let estudoSelecionadoId = null;
  let materiaSelecionadaId = null;
  let conteudoSelecionadoId = null;
  let atividadeSelecionadaId = null;
  
  // CANCELAR CONTEÚDO
  cancelarConteudo.addEventListener("click", () => {
    modalConteudo.classList.remove("ativo");
  });
  
  // CANCELAR ATIVIDADE
  cancelarAtividade.addEventListener("click", () => {
    modalAtividade.classList.remove("ativo");
  });
  
  // FECHAR CLICANDO FORA
  modalConteudo.addEventListener("click", (evento) => {
    if (evento.target === modalConteudo) {
      modalConteudo.classList.remove("ativo");
    }
  });
  
  // FECHAR ATIVIDADE CLICANDO FORA
  modalAtividade.addEventListener("click", (evento) => {
    if (evento.target === modalAtividade) {
      modalAtividade.classList.remove("ativo");
    }
  });
  
  function abrirDetalheEstudo(id) {
    const estudo = estudos.find((item) => item.id === id);
  
    if (!estudo) {
      return;
    }

    estudoSelecionadoId = id;
  
    conteudoDetalheEstudo.innerHTML = `
      <div class="cabecalho-detalhe-estudo">
        <h2>
          ${estudo.tipo === "faculdade" ? "🎓" : "📚"}
          ${estudo.nome}
        </h2>

        ${
          estudo.tipo === "faculdade"
          ? `
            <p>${estudo.curso}</p>
            <small>${estudo.semestre}</small>
          `
          : `
            <p>${estudo.tipo}</p>
          `
        }
      </div>

      <div class="progresso-detalhe-estudo">
        <strong>📊 Progresso geral</strong>

        <div class="progresso-estudo">
          <div class="barra-progresso-estudo">
            <div style="width: ${estudo.progresso}%"></div>
          </div>

          <span>${estudo.progresso}%</span>
        </div>
      </div>

      ${
        estudo.tipo === "faculdade"
        ? `
          <div class="bloco-estudos">
            <div class="titulo-bloco-estudos">
              <h3>📚 Matérias</h3>
            </div>
  
            ${
              estudo.materias.length === 0
              ? `
                  <p class="estado-vazio-estudos">
                    Nenhuma matéria cadastrada.
                  </p>
                `
              : `
                <div class="lista-materias-estudo">
                  ${estudo.materias.map((materia) => `
                    <div class="card-materia-estudo" onclick="abrirDetalheMateria(${materia.id})">
                      <div>
                        <strong>📚 ${materia.nome}</strong>
    
                        <small>
                          Progresso: ${materia.progresso}%
                        </small>
                      </div>
    
                      <div class="progresso-estudo">
                        <div class="barra-progresso-estudo">
                          <div style="width: ${materia.progresso}%"></div>
                        </div>
                  
                        <span>${materia.progresso}%</span>
                      </div>
                    </div>
                  `).join("")}
                </div>
              `
            }
            <button id="btnNovaMateria">
              + Adicionar matéria
            </button>
          </div>
        `
        : ""
      }
    `;
  
    // Mostra o detalhe
    detalheEstudo.classList.add("ativo");
  
    const btnNovaMateria = document.getElementById("btnNovaMateria");
    if (btnNovaMateria) {
      btnNovaMateria.addEventListener("click", () => {
        nomeMateria.value = "";
        modalMateria.classList.add("ativo");
      });
    }
  }
  
  // MÓDULO ESTUDOS — DETALHE DA MATÉRIA
  function abrirDetalheMateria(id) {
      const estudo = estudos.find(
        (item) => item.id === estudoSelecionadoId
      );
  
      if (!estudo) {
        return;
      }
  
      const materia = estudo.materias.find(
        (item) => item.id === id
      );
  
      if (!materia) {
        return;
      }
  
      materiaSelecionadaId = id;
  
      conteudoDetalheEstudo.innerHTML = `
        <div class="cabecalho-detalhe-estudo">
          <h2>📚 ${materia.nome}</h2>
          <p>${estudo.nome}</p>
        </div>

        <div class="progresso-detalhe-estudo">
          <strong>📊 Progresso da matéria</strong>

          <div class="progresso-estudo">
            <div class="barra-progresso-estudo">
              <div style="width: ${materia.progresso}%"></div>
            </div>

            <span>
              ${materia.progresso}%
            </span>
          </div>
        </div>
  
        <div class="bloco-estudos">
          <div class="titulo-bloco-estudos">
            <h3>📖 Conteúdos</h3>
          </div>
        
          ${
            materia.conteudos.length === 0
            ? `
            <p class="estado-vazio-estudos">
                Nenhum conteúdo cadastrado.
            </p>
            `
            : `
              <div class="lista-conteudos-estudo">
                ${materia.conteudos.map((conteudo) => `
                  <div 
                    class="card-conteudo-estudo"
                    onclick="abrirEdicaoConteudo(${conteudo.id})"
                    >

                    <strong>
                        📖 ${conteudo.nome}
                    </strong>

                    <small>
                      ${
                        conteudo.status === "nao_iniciado"
                        ? "⚪ Não iniciado"
                        : conteudo.status === "em_andamento"
                        ? "🟡 Em andamento"
                        : "🟢 Concluído"
                      }
                    </small>
                  </div>
                `).join("")}
              </div>
            `
          }
        
          <button id="btnNovoConteudo">
            + Adicionar conteúdo
          </button>
        </div>

        <div class="bloco-estudos">
          <div class="titulo-bloco-estudos">
            <h3>📝 Atividades</h3>
          </div>
      
          ${
            materia.atividades.length === 0
            ? `
              <p class="estado-vazio-estudos">
                Nenhuma atividade cadastrada.
              </p>
            `
            : `
              <div class="lista-atividades-estudo">
                ${materia.atividades.map((atividade) => `
        
                <div
                  class="card-conteudo-estudo"
                  onclick="abrirEdicaoAtividade(${atividade.id})"
                >
        
                  <strong>
                    📝 ${atividade.nome}
                  </strong>

                  <small>
                    📅 ${
                      atividade.data.split("-").reverse().join("/")
                    }
                  </small>

                  <small>
                    ${
                      atividade.status === "pendente"
                      ? "🟡 Pendente"
                      : "🟢 Concluída"
                    }
                  </small>
                </div>
                  `).join("")}
              </div>
            `
          }
      
          <button id="btnNovaAtividade">
            + Adicionar atividade
          </button>
        </div>
      `;
  
    const btnNovoConteudo = document.getElementById("btnNovoConteudo");
  
    if (btnNovoConteudo) {
      btnNovoConteudo.addEventListener("click", () => {
        conteudoSelecionadoId = null;
        nomeConteudo.value = "";
        statusConteudo.value = "nao_iniciado";
        excluirConteudo.style.display = "none";
        modalConteudo.classList.add("ativo");
      });
    }
  
    const btnNovaAtividade = document.getElementById("btnNovaAtividade");
  
    if (btnNovaAtividade) {
      btnNovaAtividade.addEventListener("click", () => {
        nomeAtividade.value = "";
        dataAtividade.value = "";
        statusAtividade.value = "pendente";
        dashboardAtividade.value = "sim";
        excluirAtividade.style.display = "none";
        modalAtividade.classList.add("ativo");
      });
    }
  }
  
  // EDITAR ATIVIDADE
  function abrirEdicaoAtividade(id) {
    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
        (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
        return;
    }

    const atividade = materia.atividades.find(
        (item) => item.id === id
    );

    if (!atividade) {
        return;
    }

    atividadeSelecionadaId = id;

    excluirAtividade.style.display = "block";

    nomeAtividade.value = atividade.nome;

    dataAtividade.value = atividade.data;

    statusAtividade.value = atividade.status;

    dashboardAtividade.value =
        atividade.mostrarDashboard
        ? "sim"
        : "nao";

    modalAtividade.classList.add("ativo");
  }
  
  // CHECAGEM
  console.log("CHEGUEI NAS PRÓXIMAS ATIVIDADES");
  
  // BUSCAR PRÓXIMAS ATIVIDADES
  function obterProximasAtividades() {
    const atividades = [];
    console.log("ESTUDOS SALVOS:", estudos);
    estudos.forEach((estudo) => {
      estudo.materias.forEach((materia) => {
        materia.atividades.forEach((atividade) => {
          if (atividade.status !== "concluida") {
            atividades.push({
              ...atividade,
              estudoNome: estudo.nome,
              materiaNome: materia.nome
            });
          }
        });
      });
    });

    atividades.sort((a, b) => {
      return a.data.localeCompare(b.data);
    });

    return atividades;
  }
  
  // RENDERIZAR PRÓXIMAS ATIVIDADES
  function renderizarProximasAtividades() {
    console.log("ENTREI NA FUNÇÃO RENDERIZAR");
    const container = document.getElementById("proximasAtividadesEstudos");
      
    console.log("CONTAINER:", container);
  
    if (!container) {
      return;
    }

    const atividades = obterProximasAtividades();

    console.log("ATIVIDADES ENCONTRADAS:", atividades);

    if (atividades.length === 0) {
      container.innerHTML = `
        <p class="estado-vazio-estudos">
          Nenhuma atividade próxima.
        </p>
      `;

      return;
    }
  
    container.innerHTML = atividades.map((atividade) => `
      <div class="card-conteudo-estudo">
        <strong>
          📝 ${atividade.nome}
        </strong>

        <small>
          📚 ${atividade.materiaNome}
        </small>

        <small>
          📅 ${
            atividade.data
            .split("-")
            .reverse()
            .join("/")
          }
        </small>
      </div>
    `).join("");
  }
  
  // EDITAR CONTEÚDO
  function abrirEdicaoConteudo(id) {
    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    const conteudo = materia.conteudos.find(
      (item) => item.id === id
    );

    if (!conteudo) {
      return;
    }

    conteudoSelecionadoId = id;
    nomeConteudo.value = conteudo.nome;
    statusConteudo.value = conteudo.status;
    excluirConteudo.style.display = "block";
    modalConteudo.classList.add("ativo");
  }
  
  // VOLTAR PARA MEUS ESTUDOS
  btnVoltarEstudos.addEventListener("click", () => {
    if (materiaSelecionadaId !== null) {
      materiaSelecionadaId = null;
      abrirDetalheEstudo(estudoSelecionadoId);

      return;
    }
    detalheEstudo.classList.remove("ativo");
  });
  
  // Criar novo estudo
  salvarEstudo.addEventListener("click", () => {
    const nome = nomeEstudo.value.trim();

    if (!nome) {
      alert("Digite o nome do estudo.");
      return;
    }

    if (
      tipoEstudo.value === "faculdade" &&
      !cursoFaculdade.value.trim()
    ) {
      alert("Digite o nome do curso.");
      return;
    }

    if (
      tipoEstudo.value === "faculdade" &&
      !semestreFaculdade.value.trim()
    ) {
      alert("Digite o semestre.");

      return;
    }


    const novoEstudo = {
      id: Date.now(),
      nome: nome,
      tipo: tipoEstudo.value,

      curso:
      tipoEstudo.value === "faculdade"
      ? cursoFaculdade.value.trim()
      : "",

      semestre:
      tipoEstudo.value === "faculdade"
      ? semestreFaculdade.value.trim()
      : "",

      progresso: 0,
      materias: [],
      atividades: []
    };

    estudos.push(novoEstudo);

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    renderizarEstudos();

    // Fechar modal
    modalEstudo.classList.remove("ativo");

    // Limpar formulário
    nomeEstudo.value = "";
    cursoFaculdade.value = "";
    semestreFaculdade.value = "";
  });
  
  // Renderizar ao carregar
  renderizarEstudos();
    
  // CANCELAR MATÉRIA
  cancelarMateria.addEventListener("click", () => {
    modalMateria.classList.remove("ativo");
  });
  
  // FECHAR CLICANDO FORA
  modalMateria.addEventListener("click", (evento) => {
    if (evento.target === modalMateria) {
      modalMateria.classList.remove("ativo");
    }
  });
  
  // SALVAR MATÉRIA
  salvarMateria.addEventListener("click", () => {
    const nome = nomeMateria.value.trim();

    if (!nome) {
      alert("Digite o nome da matéria.");
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const novaMateria = {
      id: Date.now(),
      nome: nome,
      progresso: 0,
      conteudos: [],
      atividades: []
    };

    estudo.materias.push(novaMateria);

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    modalMateria.classList.remove("ativo");

    abrirDetalheEstudo(estudoSelecionadoId);
  });
  
  // SALVAR CONTEÚDO
  salvarConteudo.addEventListener("click", () => {
    const nome = nomeConteudo.value.trim();

    if (!nome) {
      alert("Digite o nome do conteúdo.");
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    // EDITANDO CONTEÚDO EXISTENTE
    if (conteudoSelecionadoId !== null) {
      const conteudo = materia.conteudos.find(
        (item) => item.id === conteudoSelecionadoId
      );

      if (!conteudo) {
        return;
      }

      conteudo.nome = nome;
      conteudo.status = statusConteudo.value;
    }

    // CRIANDO NOVO CONTEÚDO
    else {
      const novoConteudo = {
        id: Date.now(),
        nome: nome,
        status: statusConteudo.value
      };

      materia.conteudos.push(novoConteudo);
    }

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    modalConteudo.classList.remove("ativo");

    conteudoSelecionadoId = null;

    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // SALVAR ATIVIDADE
  salvarAtividade.addEventListener("click", () => {
    const nome = nomeAtividade.value.trim();
    const data = dataAtividade.value;

    if (!nome) {
      alert("Digite o nome da atividade.");
      return;
    }

    if (!data) {
      alert("Informe a data da atividade.");
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    // EDITANDO ATIVIDADE EXISTENTE
    if (atividadeSelecionadaId !== null) {
      const atividade = materia.atividades.find(
        (item) => item.id === atividadeSelecionadaId
      );

      if (!atividade) {
        return;
      }

      atividade.nome = nome;
      atividade.data = data;
      atividade.status = statusAtividade.value;
      atividade.mostrarDashboard = dashboardAtividade.value === "sim";
    }

    // CRIANDO NOVA ATIVIDADE
    else {
      const novaAtividade = {
        id: Date.now(),
        nome: nome,
        data: data,
        status: statusAtividade.value,
        mostrarDashboard: dashboardAtividade.value === "sim"
      };

      materia.atividades.push(novaAtividade);
    }

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    renderizarProximasAtividades();
    modalAtividade.classList.remove("ativo");
    atividadeSelecionadaId = null;
    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // EXCLUIR ATIVIDADE
  excluirAtividade.addEventListener("click", () => {
    if (atividadeSelecionadaId === null) {
      return;
    }

    const confirmar = confirm(
      "Tem certeza que deseja excluir esta atividade?"
    );

    if (!confirmar) {
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    materia.atividades = materia.atividades.filter(
      (item) => item.id !== atividadeSelecionadaId
    );

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    renderizarProximasAtividades();
    modalAtividade.classList.remove("ativo");
    atividadeSelecionadaId = null;
    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // EXCLUIR CONTEÚDO
  excluirConteudo.addEventListener("click", () => {
    if (conteudoSelecionadoId === null) {
      return;
    }

    const confirmar = confirm(
      "Tem certeza que deseja excluir este conteúdo?"
    );

    if (!confirmar) {
      return;
    }

    const estudo = estudos.find(
      (item) => item.id === estudoSelecionadoId
    );

    if (!estudo) {
      return;
    }

    const materia = estudo.materias.find(
      (item) => item.id === materiaSelecionadaId
    );

    if (!materia) {
      return;
    }

    materia.conteudos = materia.conteudos.filter(
      (item) => item.id !== conteudoSelecionadoId
    );

    localStorage.setItem(
      "estudos",
      JSON.stringify(estudos)
    );

    modalConteudo.classList.remove("ativo");
    conteudoSelecionadoId = null;
    abrirDetalheMateria(materiaSelecionadaId);
  });
  
  // TESTE — PRÓXIMAS ATIVIDADES
  console.log("TESTE PRÓXIMAS ATIVIDADES");
  renderizarProximasAtividades();

// ========================================
// MÓDULO DE TREINO
// ========================================
  // PARTE DE TREINO
  function atualizarTreinoHoje() {
    const diaSemana = new Date().getDay();
  
    const treinosSemana = {
      1: {
        nome: "Push",
        descricao: "Peito, Ombros e Tríceps"
      },
      2: {
        nome: "Pull",
        descricao: "Costas e Bíceps"
      },
      3: {
        nome: "Lower A",
        descricao: "Quadríceps"
      },
      4: {
        nome: "Upper",
        descricao: "Parte superior completa"
      },
      5: {
            nome: "Lower B",
            descricao: "Posterior"
      }
    };
  
    const treino = treinosSemana[diaSemana];
    const container =
    document.getElementById(
      "treinoHojeInicio"
    );
    if (!treino) {
      container.innerHTML = `
        <p>😴 Hoje é dia de descanso.</p>
      `;
  
      return;
    }
  
    container.innerHTML = `
      <strong>${treino.nome}</strong>
      <p>${treino.descricao}</p>
    `;
  
  }

  document
    .getElementById("treinoHojeInicio")
    .addEventListener(
      "click",
      () => {
        const diaSemana = new Date().getDay();

        const treinosSemana = {
          1: "Push",
          2: "Pull",
          3: "Lower A",
          4: "Upper",
          5: "Lower B"
        };

        const treino = treinosSemana[diaSemana];

        if (!treino) {
          return;
        }

        document.getElementById(
          "modalNomeTreino"
        ).textContent = treino;

        document.getElementById(
          "modalTreino"
        ).style.display = "flex";
      }
    );

  const modalTreino = document.getElementById("modalTreino");
  
  document.getElementById("btnCancelarTreino").addEventListener("click", () => {
    modalTreino.style.display = "none";
  });
  
  document.getElementById("btnSalvarFicha").addEventListener("click", () => {
    salvarEdicaoFichaTreino();
  });
  
  document.getElementById("btnCancelarEdicaoFicha").addEventListener("click", () => {
    const treino = window.treinoEmEdicao;

    if (!treino || !fichasTreino[treino]) return;

    abrirFichaTreino(treino, false);
  });


  document
    .getElementById("voltarListaTreinos")
    .addEventListener(
      "click",
      () => {
        document.getElementById(
          "fichaTreino"
        ).style.display = "none";

        document.getElementById(
          "modalTreino"
        ).style.display = "none";

        Object.values(telasModulos).forEach(
          modulo => {
            modulo.style.display = "none";
          }
        );

        telasModulos.treino.style.display = "block";
      }
    );

  modalTreino.addEventListener(
    "click",
    (evento) => {
      if (
        evento.target === modalTreino
      ) {
        modalTreino.style.display = "none";
      }
    }
  );

  // FICHAS DE TREINO
  const fichasTreino = {
    push: {
      nome: "Push",
      descricao: "Peito, Ombros e Tríceps",

      grupos: {
        "PEITO": [
          {
            nome: "Supino reto com halter",
            series: 4,
            repeticoes: "6-8"
          },
          {
            nome: "Supino inclinado com halteres",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Crucifixo unilateral na polia",
            series: 3,
            repeticoes: "12-15"
          }
        ],

        "OMBROS": [
          {
            nome: "Desenvolvimento com halteres",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Elevação lateral",
            series: 4,
            repeticoes: "12-15"
          }
        ],

        "TRÍCEPS": [
          {
            nome: "Tríceps corda",
            series: 3,
            repeticoes: "10-12"
          },
          {
            nome: "Tríceps francês",
            series: 2,
            repeticoes: "12-15"
          }
        ]
      }
    },
  
    pull: {
      nome: "Pull",
      descricao: "Costas e Bíceps",

      grupos: {
        "COSTAS": [
          {
            nome: "Puxada alta",
            series: 4,
            repeticoes: "8-10"
          },
          {
            nome: "Remada curvada",
            series: 4,
            repeticoes: "8-10"
          },
          {
            nome: "Remada baixa",
            series: 3,
            repeticoes: "10-12"
          },
          {
            nome: "Pulldown com braços retos",
            series: 3,
            repeticoes: "12-15"
          }
        ],

        "OMBRO POSTERIOR": [
          {
            nome: "Face pull",
            series: 3,
            repeticoes: "15"
          }
        ],

        "BÍCEPS": [
          {
            nome: "Rosca direta",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Rosca martelo",
            series: 3,
            repeticoes: "10-12"
          }
        ]
      }
    },
  
    lowerA: {
      nome: "Lower A",
      descricao: "Quadríceps",

      grupos: {
        "PERNAS": [
          {
            nome: "Agachamento livre",
            series: 4,
            repeticoes: "6-8"
          },
          {
            nome: "Stiff",
            series: 4,
            repeticoes: "8-10"
          },
          {
            nome: "Leg Press",
            series: 4,
            repeticoes: "10"
          },
          {
            nome: "Afundo com halteres ou no Smith",
            series: 3,
            repeticoes: "10 por perna"
          },
          {
            nome: "Panturrilha em pé",
            series: 5,
            repeticoes: "15"
          }
        ],

        "ABDÔMEN": [
          {
            nome: "Prancha",
            series: 3,
            repeticoes: "30-60 segundos"
          }
        ]
      }
    },

    upper: {
      nome: "Upper",
      descricao: "Parte superior completa",

      grupos: {
        "PEITO": [
          {
            nome: "Supino inclinado",
            series: 3,
            repeticoes: "8-10"
          }
        ],

        "COSTAS": [
          {
            nome: "Barra fixa ou puxada alta",
            series: 3,
            repeticoes: "8-10"
          },
          {
            nome: "Remada unilateral",
            series: 3,
            repeticoes: "10"
          }
        ],

        "OMBROS": [
          {
            nome: "Desenvolvimento com halteres",
            series: 3,
            repeticoes: "10"
          },
          {
            nome: "Elevação lateral",
            series: 3,
            repeticoes: "15"
          }
        ],

        "BRAÇOS": [
          {
            nome: "Rosca direta",
            series: 3,
            repeticoes: "10"
          },
          {
            nome: "Tríceps corda",
            series: 3,
            repeticoes: "10"
          }
        ]
      }
    },

    lowerB: {
      nome: "Lower B",
      descricao: "Posterior",

      grupos: {
        "PERNAS": [
          {
            nome: "Afundo no Smith",
            series: 3,
            repeticoes: "10-12 por perna"
          },
          {
            nome: "Flexora sentada",
            series: 4,
            repeticoes: "10-12"
          },
          {
            nome: "Cadeira extensora",
            series: 3,
            repeticoes: "12"
          },
          {
            nome: "Panturrilha sentada",
            series: 5,
            repeticoes: "15"
          }
        ],

        "ABDÔMEN": [
          {
            nome: "Abdômen na polia",
            series: 3,
            repeticoes: "15"
          }
        ]
      }
    }
  };

  const CHAVE_FICHAS_TREINO = "minhaRotina_fichasTreino";
  
  // Mantém uma cópia dos treinos originais
  const fichasTreinoPadrao = JSON.parse(
    JSON.stringify(fichasTreino)
  );
  
  // Carrega as fichas salvas ou usa as originais
  function carregarFichasTreino() {
    try {
      const dadosSalvos = localStorage.getItem(
        CHAVE_FICHAS_TREINO
      );

      if (!dadosSalvos) {
        return JSON.parse(
          JSON.stringify(fichasTreinoPadrao)
        );
      }

      const fichasSalvas = JSON.parse(dadosSalvos);

      if (
        !fichasSalvas ||
        typeof fichasSalvas !== "object" ||
        Array.isArray(fichasSalvas)
      ) {
        throw new Error("Formato de fichas inválido.");
      }

      return fichasSalvas;
    } catch (erro) {
      console.error(
        "Erro ao carregar as fichas de treino:",
        erro
      );

      return JSON.parse(
        JSON.stringify(fichasTreinoPadrao)
      );
    }
  }
  
  // Salva as fichas no dispositivo
  function salvarFichasTreino() {
    try {
      localStorage.setItem(
        CHAVE_FICHAS_TREINO,
        JSON.stringify(fichasTreino)
      );

      return true;
    } catch (erro) {
      console.error(
        "Erro ao salvar as fichas de treino:",
        erro
      );

      return false;
    }
  }
  
  // Recupera as fichas ao iniciar o módulo
  Object.assign(fichasTreino, carregarFichasTreino());

  // ABRIR FICHAS DE TRENO
  function abrirFichaTreino(treino, modoEdicao = false) {
    const ficha = fichasTreino[treino];
    const acoesFicha = document.getElementById("acoesFichaTreino");
    
    acoesFicha.style.display = modoEdicao ? "flex" : "none";

    console.log("Modo edição:", modoEdicao);
    console.log("Ações da ficha:", acoesFicha);
    console.log("Display das ações:", acoesFicha.style.display);
    
    document.getElementById("btnSalvarFicha").style.display = "inline-block";
    document.getElementById("btnCancelarEdicaoFicha").style.display = "inline-block";
    
    window.treinoEmEdicao = modoEdicao ? treino : null;

    if (!ficha || !ficha.grupos) {
      console.error(
        "Ficha de treino inválida:",
        treino,
        ficha
      );
      return;
    }

    document.getElementById(
      "nomeFichaTreino"
    ).textContent =
      ficha.nome;

    document.getElementById(
      "descricaoFichaTreino"
    ).textContent =
      ficha.descricao;

    const container =
      document.getElementById(
        "conteudoFichaTreino"
      );

    container.innerHTML = "";

    Object.entries(
      ficha.grupos
    ).forEach(
      ([grupo, exercicios]) => {
        const grupoElemento =
          document.createElement("div");

        grupoElemento.className =
          "grupo-muscular";

        grupoElemento.innerHTML = `
          <h3>
            ${grupo}
          </h3>
        `;

        exercicios.forEach(
          exercicio => {
            const exercicioElemento = document.createElement("div");

            exercicioElemento.className = "exercicio-ficha";
            
            exercicioElemento.dataset.exercicio = exercicio.nome;
            
            exercicioElemento.innerHTML = `
              <strong>${exercicio.nome}</strong>
            
              <div class="campos-ficha">
                <div>
                  <label>Séries</label>
                  <input
                    type="number"
                    data-campo="series"
                    value="${exercicio.series}"
                    min="1"
                    ${modoEdicao ? "" : "disabled"}>
                </div>
            
                <span>×</span>
            
                <div>
                  <label>Repetições</label>
                  <input
                    type="text"
                    data-campo="repeticoes"
                    value="${exercicio.repeticoes}"
                    ${modoEdicao ? "" : "disabled"}>
                </div>
            
                <div>
                  <label>Carga</label>
                  <div class="campo-carga">
                    <input
                      type="number"
                      data-campo="carga"
                      value="${exercicio.carga ?? 0}"
                      min="0"
                      step="0.5"
                      ${modoEdicao ? "" : "disabled"}>
                    <span>kg</span>
                  </div>
                </div>
              </div>
            `;
            
            grupoElemento.appendChild(
              exercicioElemento
            );
          }
        );

        container.appendChild(
          grupoElemento
        );
      }
    );

    Object.values(telasModulos).forEach(modulo => {
      modulo.style.display = "none";
    });
    
    telasModulos.treino.style.display = "block";
    
    document.getElementById("cabecalhoDashboard").style.display = "none";
    document.getElementById("tituloDashboard").style.display = "none";

    document.getElementById("fichaTreino").style.display = "flex";

  }

  // SALVAR EDIÇÃO FICHA DE TREINO
  function salvarEdicaoFichaTreino() {
    const treino = window.treinoEmEdicao;

    if (!treino || !fichasTreino[treino]) {
      console.error("Nenhum treino selecionado para edição.");
      return;
    }

    const fichaElemento = document.getElementById("conteudoFichaTreino");
    const ficha = fichasTreino[treino];

    Object.entries(ficha.grupos).forEach(([nomeGrupo, exercicios]) => {
      exercicios.forEach(exercicio => {
        const elemento = Array.from(
          fichaElemento.querySelectorAll(".exercicio-ficha")
        ).find(el => el.dataset.exercicio === exercicio.nome);

        if (!elemento) return;

        const campo = nome =>
          elemento.querySelector(`[data-campo="${nome}"]`);

        const campoSeries = campo("series");
        const campoRepeticoes = campo("repeticoes");
        const campoCarga = campo("carga");

        if (!campoSeries || !campoRepeticoes || !campoCarga) {
          console.error("Campos não encontrados:", exercicio.nome);
          return;
        }

        exercicio.series = Number(campoSeries.value);
        exercicio.repeticoes = campoRepeticoes.value.trim();
        exercicio.carga = Number(campoCarga.value);
      });
    });

    if (!salvarFichasTreino()) {
      alert("Não foi possível salvar a ficha. Confira o espaço disponível no navegador.");
      return;
    }

    abrirFichaTreino(treino, false);
    alert("Ficha de treino salva com sucesso!");
  }

  document.querySelectorAll(
    ".card-treino"
  ).forEach(
    card => {
      card.addEventListener(
        "click",
        () => {
          const treino = card.dataset.treino;

          abrirFichaTreino(treino);
        }
      );
    }
  );

  // OBTER TREINO 
  function obterTreinoDoModal() {
    const nome = document
      .getElementById("modalNomeTreino")
      .textContent
      .trim()
      .toLowerCase();

    const nomesTreinos = {
      "push": "push",
      "pull": "pull",
      "lower a": "lowerA",
      "upper": "upper",
      "lower b": "lowerB"
    };

    return nomesTreinos[nome] || null;
  }
  
  document
    .getElementById("btnVisualizarFicha")
    .addEventListener("click", () => {
      const treino = obterTreinoDoModal();

      if (!treino || !fichasTreino[treino]) {
        console.error("Não foi possível identificar a ficha do modal.");
        return;
      }

      abrirFichaTreino(treino, false);

      document.getElementById("modalTreino").style.display = "none";
    });
  
  document
  .getElementById("btnEditarFicha")
  .addEventListener("click", () => {
    const treino = obterTreinoDoModal();

    if (!treino || !fichasTreino[treino]) {
      console.error("Não foi possível identificar a ficha do modal.");
      return;
    }

    abrirFichaTreino(treino, true);

    document.getElementById("modalTreino").style.display = "none";
  });

// ==========================================
// MÓDULO DE ALIMENTAÇÃO
// ==========================================
  let refeicaoAtual = null;
  
  let alimentosRefeicao = [];
  
  const formularioRefeicao = document.getElementById(
    "formularioRefeicao"
  );
  
  const modalRefeicao = document.getElementById(
    "modalRefeicao"
  );
  
  const botaoCancelarRefeicao = document.getElementById("cancelarRefeicao");
  
  botaoCancelarRefeicao.addEventListener(
    "click",
    () => {
      modalRefeicao.style.display = "none";
    }
  );

  modalRefeicao.addEventListener(
    "click",
    (evento) => {
      if (
        evento.target === modalRefeicao
      ) {
        modalRefeicao.style.display = "none";
      }
    }
  );

  console.log("Modal refeição:", modalRefeicao);
  
  const tituloRefeicao = document.getElementById(
    "tituloRefeicao"
  );
  
  const nomeRefeicao = {
    cafe: "Café da manhã",
    lanche: "Lanche da manhã",
    almoco: "Almoço",
    pre_treino: "Pré-treino",
    jantar: "Jantar",
    ceia: "Ceia"
  };
  
  document.querySelectorAll(".card-refeicao").forEach(card => {
    card.addEventListener("click", () => {
      const refeicao = card.dataset.refeicao;

      refeicaoAtual = refeicao;

      tituloRefeicao.textContent = nomeRefeicao[refeicao];

      modalRefeicao.style.display = "flex";
    });
  });

  const botaoSalvarRefeicao = document.getElementById(
    "salvarRefeicao"
  );
  
  const campoComidaRefeicao = document.getElementById(
    "comidaRefeicao"
  );
  
  const botaoAdicionarAlimento = document.getElementById(
    "adicionarAlimento"
  );
  
  const listaAlimentosRefeicao = document.getElementById(
    "listaAlimentosRefeicao"
  );

  botaoAdicionarAlimento.addEventListener("click", () => {
    const alimento = campoComidaRefeicao.value.trim();

    if (alimento === "") {
      alert("Digite um alimento.");
      return;
    }

    alimentosRefeicao.push(alimento);

    campoComidaRefeicao.value = "";

    listaAlimentosRefeicao.innerHTML = "";

    alimentosRefeicao.forEach((alimento, indice) => {
      const item = document.createElement("div");
  
      item.className = "item-alimento";
  
      item.innerHTML = `
        <span>• ${alimento}</span>

        <span
          class="remover-alimento"
          data-indice="${indice}">
          ×
        </span>
      `;

      listaAlimentosRefeicao.appendChild(item);
    });
  });

  listaAlimentosRefeicao.addEventListener(
    "click",
    evento => {
      if (
        !evento.target.classList.contains(
          "remover-alimento"
        )
      ) {
        return;
      }

      const indice =
      Number(
        evento.target.dataset.indice
      );

      alimentosRefeicao.splice(
        indice,
        1
      );

      listaAlimentosRefeicao.innerHTML = "";

      alimentosRefeicao.forEach(
        (alimento, indice) => {
          const item = document.createElement("div");

          item.className = "item-alimento";

          item.innerHTML = `
            <span>• ${alimento}</span>

            <span
              class="remover-alimento"
              data-indice="${indice}">
              ×
            </span>
          `;

          listaAlimentosRefeicao.appendChild(
            item
          );
        }
      );
    }
  );

  botaoSalvarRefeicao.addEventListener("click", () => {
    if (alimentosRefeicao.length === 0) {
      alert("Adicione pelo menos um alimento.");
      return;
    }

    const hoje = dataHoje();

    let alimentacao = JSON.parse(
      localStorage.getItem("alimentacao")
    ) || {};

    if (!alimentacao[hoje]) {
      alimentacao[hoje] = {};
    }

    alimentacao[hoje][refeicaoAtual] = alimentosRefeicao;

    localStorage.setItem(
      "alimentacao",
      JSON.stringify(alimentacao)
    );

    atualizarResumosAlimentacao();
    atualizarAlimentacaoRotina();

    alert("Refeição salva!");

    alimentosRefeicao = [];

    campoComidaRefeicao.value = "";

    listaAlimentosRefeicao.innerHTML = "";

    modalRefeicao.style.display =
    "none";
  });
  
  const listasAlimentacao = {
    cafe: "listaCafe",
    lanche: "listaLanche",
    almoco: "listaAlmoco",
    pre_treino: "listaPreTreino",
    jantar: "listaJantar",
    ceia: "listaCeia"
  };
  
  function atualizarResumosAlimentacao() {
    const hoje = dataHoje();

    const alimentacao = JSON.parse(
      localStorage.getItem("alimentacao")
    ) || {};

    const refeicoesHoje = alimentacao[hoje] || {};

    const resumos = {
      cafe: "Comece o dia com uma boa refeição.",
      lanche: "Uma opção rápida para o meio da manhã.",
      almoco: "Registre sua principal refeição do dia.",
      pre_treino: "Energia para o seu treino.",
      jantar: "Registre sua refeição da noite.",
      ceia: "Uma opção antes de dormir, se necessário."
    };

    const elementos = {
      cafe: document.getElementById("resumoCafe"),
      lanche: document.getElementById("resumoLanche"),
      almoco: document.getElementById("resumoAlmoco"),
      pre_treino: document.getElementById("resumoPreTreino"),
      jantar: document.getElementById("resumoJantar"),
      ceia: document.getElementById("resumoCeia")
    };

    Object.keys(elementos).forEach(
      refeicao => {
        const alimentos = refeicoesHoje[refeicao];

        if (alimentos) {
          elementos[refeicao].textContent =
            `✓ ${alimentos.length} ${
              alimentos.length === 1
              ? "item"
              : "itens"
            } registrado${alimentos.length === 1 ? "" : "s"}`
        } else {
          elementos[refeicao].textContent = resumos[refeicao];
        }
      }
    );
  
    Object.keys(listasAlimentacao).forEach(
      refeicao => {
        const lista =
        document.getElementById(
          listasAlimentacao[refeicao]
        );
  
        lista.innerHTML = "";
  
        const alimentos = refeicoesHoje[refeicao];
        
        if (!alimentos) {
          return;
        }
        
        const listaAlimentos =
        Array.isArray(alimentos)
        ? alimentos
        : [alimentos];
        
        listaAlimentos.forEach((alimento, indice) => {
          const item =
            document.createElement("div");
      
          item.className = "item-alimento";
      
          item.innerHTML = `
            <span>• ${alimento}</span>
    
            <span
              class="remover-alimento"
              data-indice="${indice}">
              ×
            </span>
          `;
      
          lista.appendChild(item);
        });
      }
    );
  }
  
  atualizarResumosAlimentacao();
  
  document.querySelectorAll(
    ".lista-alimentos"
  ).forEach(
    lista => {
      lista.addEventListener(
        "click",
        evento => {
          if (
            !evento.target.classList.contains(
              "remover-alimento"
            )
          ) {
            return;
          }

          const indice =
            Number(
              evento.target.dataset.indice
            );

          const refeicao =
            Object.keys(
                listasAlimentacao
            ).find(
              chave =>
              listasAlimentacao[chave] ===
              lista.id
            );

          const hoje = dataHoje();

          let alimentacao =
            JSON.parse(
              localStorage.getItem(
                "alimentacao"
              )
            ) || {};

          const alimentosSalvos = alimentacao[hoje][refeicao];
          
          const listaAlimentos =
          Array.isArray(alimentosSalvos)
          ? alimentosSalvos
          : [alimentosSalvos];
          
          listaAlimentos.splice(
            indice,
            1
          );
          
          if (listaAlimentos.length === 0) {
            delete alimentacao[hoje][refeicao];
          } else {
            alimentacao[hoje][refeicao] = listaAlimentos;
          }

          localStorage.setItem(
            "alimentacao",
            JSON.stringify(
              alimentacao
            )
          );

          atualizarResumosAlimentacao();
        }
      );
    }
  );

  // ÁGUA — CONTROLE DE HIDRATAÇÃO
    const META_AGUA = 2000;

    // Painel Alimentação
    const totalAgua = document.getElementById("totalAgua");
    const metaAguaTexto = document.getElementById("metaAguaTexto");
    const progressoAgua = document.getElementById("progressoAgua");
    const barraAgua = document.getElementById("barraAgua");
    const percentualAgua = document.getElementById("percentualAgua");
    const mensagemAgua = document.getElementById("mensagemAgua");
    const btnDesfazerAgua = document.getElementById("btnDesfazerAgua");

    // Painel Hábitos
    const totalAguaHabitos = document.getElementById("totalAguaHabitos");
    const metaAguaHabitos = document.getElementById("metaAguaHabitos");
    const progressoAguaHabitos = document.getElementById("progressoAguaHabitos");
    const barraAguaHabitos = document.getElementById("barraAguaHabitos");
    const percentualAguaHabitos = document.getElementById("percentualAguaHabitos");
    const mensagemAguaHabitos = document.getElementById("mensagemAguaHabitos");
    const btnDesfazerAguaHabitos = document.getElementById("btnDesfazerAguaHabitos");

    // Recupera os registros existentes sem apagar o histórico.
    function obterRegistrosAgua() {
        return JSON.parse(localStorage.getItem("registroAgua") || "{}");
    }

    // Atualiza os dois painéis com o mesmo registro.
    function atualizarPainelAgua() {
      const hoje = dataHoje();
      const registros = obterRegistrosAgua();

      if (!registros[hoje]) {
        registros[hoje] = {
          total: 0,
          adicoes: []
        };
      }

      const registro = registros[hoje];

      // Proteção para registros antigos ou incompletos.
      if (!Array.isArray(registro.adicoes)) {
        registro.adicoes = [];
      }

      if (typeof registro.total !== "number") {
        registro.total = 0;
      }

      const percentual = Math.round(
        (registro.total / META_AGUA) * 100
      );

      const percentualVisual = Math.min(percentual, 100);

      const mensagem = registro.total === 0
      ? "Vamos começar a cuidar da sua hidratação!"
      : registro.total >= META_AGUA
      ? "Meta diária atingida! 💧"
      : `Faltam ${META_AGUA - registro.total} ml para sua meta.`;

      // Atualiza Alimentação e Hábitos, se os elementos existirem.
      const paineis = [
        {
          total: totalAgua,
          meta: metaAguaTexto,
          progresso: progressoAgua,
          barra: barraAgua,
          percentual: percentualAgua,
          mensagem: mensagemAgua,
          desfazer: btnDesfazerAgua
        },
        {
          total: totalAguaHabitos,
          meta: metaAguaHabitos,
          progresso: progressoAguaHabitos,
          barra: barraAguaHabitos,
          percentual: percentualAguaHabitos,
          mensagem: mensagemAguaHabitos,
          desfazer: btnDesfazerAguaHabitos
        }
      ];

      paineis.forEach(painel => {
        if (painel.total) {
          painel.total.textContent = `${registro.total} ml`;
        }

        if (painel.meta) {
          painel.meta.textContent =
            `de ${META_AGUA.toLocaleString("pt-BR")} ml`;
        }

        if (painel.progresso) {
          painel.progresso.setAttribute(
            "aria-valuenow",
            registro.total
          );
        }

        if (painel.barra) {
          painel.barra.style.width = `${percentualVisual}%`;
        }

        if (painel.percentual) {
          painel.percentual.textContent = `${percentual}% da meta`;
        }

        if (painel.mensagem) {
          painel.mensagem.textContent = mensagem;
        }

        if (painel.desfazer) {
          painel.desfazer.hidden = registro.adicoes.length === 0;
        }
      });

      localStorage.setItem("registroAgua", JSON.stringify(registros));
    }

    // Registra uma quantidade de água para o dia atual.
    function adicionarAgua(quantidade) {
      const hoje = dataHoje();
      const registros = obterRegistrosAgua();

      if (!registros[hoje]) {
        registros[hoje] = {
          total: 0,
          adicoes: []
        };
      }

      if (!Array.isArray(registros[hoje].adicoes)) {
        registros[hoje].adicoes = [];
      }

      registros[hoje].total += quantidade;
      registros[hoje].adicoes.push(quantidade);

      localStorage.setItem("registroAgua", JSON.stringify(registros));

      atualizarPainelAgua();
    }

    // Botões do painel Alimentação.
    document.querySelectorAll(".btn-adicionar-agua").forEach(botao => {
      botao.addEventListener("click", () => {
        adicionarAgua(Number(botao.dataset.ml));
      });
    });

    // Botões do painel Hábitos.
    document.querySelectorAll(".btn-adicionar-agua-habitos").forEach(botao => {
      botao.addEventListener("click", () => {
        adicionarAgua(Number(botao.dataset.ml));
      });
    });

    // Desfaz a última adição do dia, em qualquer um dos painéis.
    function desfazerAgua() {
      const hoje = dataHoje();
      const registros = obterRegistrosAgua();
      const registro = registros[hoje];

      if (!registro || !Array.isArray(registro.adicoes) ||
        registro.adicoes.length === 0) {
        return;
      }

      const ultimaAdicao = registro.adicoes.pop();

      registro.total = Math.max(0, registro.total - ultimaAdicao);

      localStorage.setItem("registroAgua", JSON.stringify(registros));

      atualizarPainelAgua();
    }

    if (btnDesfazerAgua) {
      btnDesfazerAgua.addEventListener("click", desfazerAgua);
    }
  
    if (btnDesfazerAguaHabitos) {
      btnDesfazerAguaHabitos.addEventListener("click", desfazerAgua);
    }
  
    // Inicializa os dois painéis.
    atualizarPainelAgua();

// ==========================================
// MÓDULO DE FINANÇAS
// ==========================================

let transacoes =
    JSON.parse(localStorage.getItem("transacoes")) || [];

let transacaoEditando = null;

const btnNovaTransacao =
document.getElementById("btnNovaTransacao");
const modalTransacao =
document.getElementById("modalTransacao");
const salvarTransacao =
document.getElementById("salvarTransacao");
const cancelarTransacao =
document.getElementById("cancelarTransacao");
const tipoTransacao =
document.getElementById("tipoTransacao");
const descricaoTransacao =
document.getElementById("descricaoTransacao");
const valorTransacao =
document.getElementById("valorTransacao");
const categoriaTransacao =
document.getElementById("categoriaTransacao");
const dataTransacao =
document.getElementById("dataTransacao");
const listaTransacoes =
document.getElementById("listaTransacoes");

btnNovaTransacao.addEventListener("click", () => {

    modalTransacao.classList.add("ativo");

});


cancelarTransacao.addEventListener("click", () => {

    modalTransacao.classList.remove("ativo");

    transacaoEditando = null;

});

// ==========================================
// SALVAR TRANSAÇÃO
// ==========================================

salvarTransacao.addEventListener("click", () => {

    const tipo = tipoTransacao.value;
    const descricao = descricaoTransacao.value.trim();
    const valor = Number(valorTransacao.value);
    const categoria = categoriaTransacao.value;
    const data = dataTransacao.value;

  if (transacaoEditando !== null) {

    const transacao =
        transacoes.find(
            item => item.id === transacaoEditando
        );


    if (transacao) {

        transacao.tipo = tipo;
        transacao.descricao = descricao;
        transacao.valor = valor;
        transacao.categoria = categoria;
        transacao.data = data;

    }


    localStorage.setItem(
        "transacoes",
        JSON.stringify(transacoes)
    );


    transacaoEditando = null;


    modalTransacao.classList.remove("ativo");


    descricaoTransacao.value = "";
    valorTransacao.value = "";
    dataTransacao.value = "";


    renderizarTransacoes();
    atualizarResumoFinanceiro();

    return;
}

    // Verificar campos obrigatórios
    if (!descricao || !valor || !data) {

        alert("Preencha todos os campos.");

        return;

    }


    const novaTransacao = {

        id: Date.now(),

        tipo: tipo,

        descricao: descricao,

        valor: valor,

        categoria: categoria,

        data: data

    };


    transacoes.push(novaTransacao);


    localStorage.setItem(
        "transacoes",
        JSON.stringify(transacoes)
    );


    modalTransacao.classList.remove("ativo");


    // Limpar formulário

    descricaoTransacao.value = "";

    valorTransacao.value = "";

    dataTransacao.value = "";

  
    renderizarTransacoes();
    atualizarResumoFinanceiro();

});

// ==========================================
// RENDERIZAR TRANSAÇÕES
// ==========================================

function renderizarTransacoes() {

    listaTransacoes.innerHTML = "";


    if (transacoes.length === 0) {

        listaTransacoes.innerHTML = `
            <p class="estado-vazio-financeiro">
                Nenhuma movimentação registrada.
            </p>
        `;

        return;

    }


    transacoes.forEach(transacao => {

        const item = document.createElement("div");

        item.className =
            `transacao ${transacao.tipo}`;


        item.innerHTML = `

            <div class="transacao-info">

                <span class="transacao-descricao">
                    ${transacao.descricao}
                </span>

                <span class="transacao-categoria">
                    ${transacao.categoria}
                </span>

                <span class="transacao-data">
                    ${transacao.data}
                </span>

            </div>


            <span class="transacao-valor">

                ${transacao.tipo === "entrada" ? "+" : "-"}
                R$ ${transacao.valor.toFixed(2).replace(".", ",")}

            </span>


            <div class="acoes-transacao">

              <button
                  class="btn-editar-transacao"
                  data-id="${transacao.id}"
                  title="Editar">
          
                  ✏️
          
              </button>
          
          
              <button
                  class="btn-excluir-transacao"
                  data-id="${transacao.id}"
                  title="Excluir">
          
                  🗑️
          
              </button>
            
            </div>

        `;


        listaTransacoes.appendChild(item);

    });

    document
      .querySelectorAll(".btn-editar-transacao")
      .forEach(botao => {
  
          botao.addEventListener("click", () => {
  
              const id =
                  Number(botao.dataset.id);
  
  
              const transacao =
                  transacoes.find(
                      item => item.id === id
                  );
  
  
              if (!transacao) {
                  return;
              }
  
  
              transacaoEditando = id;
  
  
              tipoTransacao.value =
                  transacao.tipo;
  
              descricaoTransacao.value =
                  transacao.descricao;
  
              valorTransacao.value =
                  transacao.valor;
  
              categoriaTransacao.value =
                  transacao.categoria;
  
              dataTransacao.value =
                  transacao.data;
  
  
              modalTransacao.classList.add("ativo");
  
          });
  
      });
    
    document
      .querySelectorAll(".btn-excluir-transacao")
      .forEach(botao => {

          botao.addEventListener("click", () => {

              const id =
                  Number(botao.dataset.id);


              transacoes =
                  transacoes.filter(
                      transacao =>
                          transacao.id !== id
                  );


              localStorage.setItem(
                  "transacoes",
                  JSON.stringify(transacoes)
              );


              renderizarTransacoes();

              atualizarResumoFinanceiro();

          });

      });

}

  // ATUALIZAR RESUMO FINANCEIRO
  function atualizarResumoFinanceiro() {
    
    let totalEntradas = 0;
    let totalSaidas = 0;

    // MOVIMENTAÇÕES
    transacoes.forEach(transacao => {
        if (transacao.tipo === "entrada") {
          totalEntradas += transacao.valor;
        }

        if (transacao.tipo === "saida") {
          totalSaidas += transacao.valor;
        }
    });


    // CONTAS PAGAS
    contas.forEach(conta => {
        if (conta.paga) {
          totalSaidas += conta.valor;
        }
    });


    // CALCULAR SALDO
    const saldo =
      totalEntradas - totalSaidas;

    // ATUALIZAR TELA
    document.getElementById("totalEntradas").textContent =
      `R$ ${totalEntradas.toFixed(2).replace(".", ",")}`;

    document.getElementById("totalSaidas").textContent =
      `R$ ${totalSaidas.toFixed(2).replace(".", ",")}`;

    document.getElementById("saldoFinanceiro").textContent =
      `R$ ${saldo.toFixed(2).replace(".", ",")}`;
  }

  // CONTAS
  let contas =
  JSON.parse(localStorage.getItem("contas")) || [];
  let contaEditando = null;
  
  const btnNovaConta =
  document.getElementById("btnNovaConta");
  const modalConta =
  document.getElementById("modalConta");
  const salvarConta =
  document.getElementById("salvarConta");
  const cancelarConta =
  document.getElementById("cancelarConta");
  const descricaoConta =
  document.getElementById("descricaoConta");
  const valorConta =
  document.getElementById("valorConta");
  const categoriaConta =
  document.getElementById("categoriaConta");
  const areaComprasCartao =
    document.getElementById("areaComprasCartao");

  categoriaConta.addEventListener("change", () => {
    if (categoriaConta.value === "Cartão") {
      areaComprasCartao.style.display = "block";
      renderizarComprasCartao();
      atualizarValorContaCartao();
    } else {
      areaComprasCartao.style.display = "none";
    }
  });

  let comprasCartao = [];

  const listaComprasCartao =
    document.getElementById("listaComprasCartao");
  const btnAdicionarCompraCartao =
    document.getElementById("btnAdicionarCompraCartao");
  const totalComprasCartao =
    document.getElementById("totalComprasCartao");
  const descricaoCompraCartao =
    document.getElementById("descricaoCompraCartao");
  const valorCompraCartao =
    document.getElementById("valorCompraCartao");
  
  btnAdicionarCompraCartao.addEventListener("click", () => {
    const descricao = descricaoCompraCartao.value.trim();
    const valor = Number(valorCompraCartao.value);

    if (!descricao || valor <= 0 || !Number.isFinite(valor)) {
      alert("Informe a descrição e um valor válido para a compra.");
      return;
    }

    comprasCartao.push({
      id: Date.now(),
      descricao: descricao,
      valor: valor
    });

    descricaoCompraCartao.value = "";
    valorCompraCartao.value = "";

    renderizarComprasCartao();
    atualizarValorContaCartao();
    descricaoCompraCartao.focus();
  });

  const vencimentoConta =
  document.getElementById("vencimentoConta");
  const pagaConta =
  document.getElementById("pagaConta");
  const listaContas =
  document.getElementById("listaContas");

  // ATUALIZAR O VALOR CONTA CARTÃO
  function atualizarValorContaCartao() {
    if (categoriaConta.value !== "Cartão") {
      return;
    }

    const total = comprasCartao.reduce(
      (soma, compra) => soma + compra.valor,
      0
    );

    valorConta.value = total.toFixed(2);
  }

  // REDERIZAR COMPRAS CARTÃO
  function renderizarComprasCartao() {
    listaComprasCartao.innerHTML = "";

    if (comprasCartao.length === 0) {
      listaComprasCartao.innerHTML = `
        <p>Nenhuma compra adicionada.</p>
      `;
      totalComprasCartao.textContent =
        "Total das compras: R$ 0,00";
      return;
    }

    let total = 0;

    comprasCartao.forEach(compra => {
        total += compra.valor;
        const item =
          document.createElement("div");
        item.innerHTML = `
          <span>
            ${compra.descricao}
            — R$ ${compra.valor.toFixed(2).replace(".", ",")}
          </span>

          <button
            type="button"
            class="btn-excluir-compra-cartao"
            data-id="${compra.id}"
          >
            🗑️
          </button>
        `;

        listaComprasCartao.appendChild(item);

    });

    totalComprasCartao.textContent =
      `Total das compras: R$ ${total.toFixed(2).replace(".", ",")}`;

    document
      .querySelectorAll(".btn-excluir-compra-cartao")
      .forEach(botao => {

        botao.addEventListener("click", () => {
          const id =
              Number(botao.dataset.id);

          comprasCartao =
              comprasCartao.filter(
                compra => compra.id !== id
              );

          renderizarComprasCartao();
          atualizarValorContaCartao();
        });
      });
  }

  // ABRIR MODAL DE NOVA CONTA
  btnNovaConta.addEventListener("click", () => {
    contaEditando = null;
    comprasCartao = [];

    descricaoConta.value = "";
    valorConta.value = "";
    categoriaConta.value = "Alimentação";
    vencimentoConta.value = "";
    pagaConta.checked = false;

    areaComprasCartao.style.display = "none";
    renderizarComprasCartao();

    modalConta.classList.add("ativo");
  });

  // CANCELAR
  cancelarConta.addEventListener("click", () => {
    modalConta.classList.remove("ativo");

    contaEditando = null;
    comprasCartao = [];

    renderizarComprasCartao();
  });

  // SALVAR CONTA
  salvarConta.addEventListener("click", () => {
      const descricao =
        descricaoConta.value.trim();
      const valor =
        Number(valorConta.value);
      const categoria =
        categoriaConta.value;
      const vencimento =
        vencimentoConta.value;
      const paga =
        pagaConta.checked;

      // Verificar campos obrigatórios
      if (!descricao || !valor || !vencimento) {
        alert("Preencha todos os campos.");
        return;
      }
  
      if (contaEditando !== null) {
        const conta =
          contas.find(
            item => item.id === contaEditando
          );
    
        if (conta) {
          conta.descricao = descricao;
          conta.valor = valor;
          conta.categoria = categoria;
          conta.vencimento = vencimento;
          conta.paga = paga;
      
          conta.compras = categoria === "Cartão"
              ? [...comprasCartao]
              : [];
        }
    
        localStorage.setItem(
          "contas",
          JSON.stringify(contas)
        );
    
        contaEditando = null;
    
        modalConta.classList.remove("ativo");
    
        descricaoConta.value = "";
        valorConta.value = "";
        vencimentoConta.value = "";
        pagaConta.checked = false;
    
        renderizarContas();
        atualizarResumoContas();
        renderizarTransacoes();
        atualizarResumoFinanceiro();
    
        return;
      }
  
  
      const novaConta = {
        id: Date.now(),
        descricao: descricao,
        valor: valor,
        categoria: categoria,
        vencimento: vencimento,
        paga: paga,
        
        compras: categoria === "Cartão"
        ? [...comprasCartao]
        : []
      };
  
  
      contas.push(novaConta);
  
  
      localStorage.setItem(
        "contas",
        JSON.stringify(contas)
      );
  
  
      modalConta.classList.remove("ativo");
  
  
      // Limpar formulário
  
      descricaoConta.value = "";
  
      valorConta.value = "";
  
      vencimentoConta.value = "";
  
      pagaConta.checked = false;
  
  
      renderizarContas();
  
  });

// ==========================================
// RENDERIZAR CONTAS
// ==========================================
function renderizarContas() {
    listaContas.innerHTML = "";

    if (contas.length === 0) {
      listaContas.innerHTML = `
        <p class="estado-vazio-financeiro">
          Nenhuma conta cadastrada.
        </p>
      `;

      return;
    }

    const hoje = new Date();

    hoje.setHours(0, 0, 0, 0);
  
    contas.forEach(conta => {
      let statusTexto;
      let classeStatus;
  
      if (conta.paga) {
        statusTexto = "🟢 Paga";
        classeStatus = "paga";
      } else {
        const vencimento =
          new Date(conta.vencimento + "T00:00:00");

        if (vencimento < hoje) {
          statusTexto = "🔴 Atrasada";
          classeStatus = "atrasada";
        } else {
          statusTexto = "🟡 Pendente";
          classeStatus = "pendente";
        }
      }

      const item =
        document.createElement("div");

      item.className =
        "conta";

      item.innerHTML = `
        <div class="conta-info">
          <span class="conta-descricao">
            ${conta.descricao}
          </span>

          <span class="conta-detalhes">
            ${conta.categoria}
            •
            R$ ${conta.valor.toFixed(2).replace(".", ",")}
            •
            Vencimento: ${conta.vencimento}
          </span>
        </div>

        <div class="acoes-conta"
          <span class="status-conta ${classeStatus}">
            ${statusTexto}
          </span>
      
          <label class="checkbox-pagar-conta">
            <input
              type="checkbox"
              class="checkbox-conta-paga"
              data-id="${conta.id}"
              ${conta.paga ? "checked" : ""}
            >
            Pago
          </label>
      
          <button
            class="btn-editar-conta"
            data-id="${conta.id}"
            title="Editar">
            ✏️
          </button>
      
          <button
            class="btn-excluir-conta"
            data-id="${conta.id}"
            title="Excluir">
            🗑️
          </button>
        </div>
      `;

      listaContas.appendChild(item);
    });

    // listener do checkbox
    document
      .querySelectorAll(".checkbox-conta-paga")
      .forEach(checkbox => {

        checkbox.addEventListener("change", () => {
          const id =
            Number(checkbox.dataset.id);

          const conta =
            contas.find(
              item => item.id === id
            );

          if (!conta) {
            return;
          }

          conta.paga =
            checkbox.checked;

          localStorage.setItem(
            "contas",
            JSON.stringify(contas)
          );

          renderizarContas();
          atualizarResumoContas();
          atualizarResumoFinanceiro();

        });

      });

      // listener do editar
      document
        .querySelectorAll(".btn-editar-conta")
        .forEach(botao => {
    
          botao.addEventListener("click", () => {
  
            const id =
              Number(botao.dataset.id);

            const conta =
              contas.find(
                item => item.id === id
              );

            if (!conta) {
              return;
            }

            contaEditando = id;

            descricaoConta.value =
              conta.descricao;

            valorConta.value =
              conta.valor;

            categoriaConta.value =
              conta.categoria;

            vencimentoConta.value =
              conta.vencimento;

            pagaConta.checked = conta.paga;

            // Recuperar as compras da conta
            comprasCartao = Array.isArray(conta.compras)
              ? [...conta.compras]
              : [];
            
            // Mostrar a área somente para cartões
            areaComprasCartao.style.display =
              conta.categoria === "Cartão" ? "block" : "none";
            
            renderizarComprasCartao();
            
            modalConta.classList.add("ativo");
  
          });
    
        });

        // listener do excluir
        document
            .querySelectorAll(".btn-excluir-conta")
            .forEach(botao => {
          
                botao.addEventListener("click", () => {
          
                    const id =
                        Number(botao.dataset.id);
          
                    const confirmar =
                        confirm("Deseja excluir esta conta?");
          
                    if (!confirmar) {
                        return;
                    }
          
                    contas =
                        contas.filter(
                            conta => conta.id !== id
                        );
          
                    localStorage.setItem(
                        "contas",
                        JSON.stringify(contas)
                    );
          
                    renderizarContas();
                    atualizarResumoContas();
          
                });
          
            });
  

}

renderizarContas();
atualizarResumoContas();

// ==========================================
// ATUALIZAR RESUMO DAS CONTAS
// ==========================================

function atualizarResumoContas() {

    let atrasadas = 0;
    let pendentes = 0;
    let pagas = 0;


    const hoje = new Date();

    hoje.setHours(0, 0, 0, 0);


    contas.forEach(conta => {

        if (conta.paga) {

            pagas++;

            return;

        }


        const vencimento =
            new Date(conta.vencimento + "T00:00:00");


        if (vencimento < hoje) {

            atrasadas++;

        } else {

            pendentes++;

        }

    });


    document.getElementById("contasAtrasadas").textContent =
        `🔴 ${atrasadas} atrasadas`;


    document.getElementById("contasPendentes").textContent =
        `🟡 ${pendentes} pendentes`;


    document.getElementById("contasPagas").textContent =
        `🟢 ${pagas} pagas`;

}




// ==========================================
// MÓDULO DE TRABALHO
// ==========================================
  

// ==========================================
// MÓDULO DE LEITURA
// ==========================================
  let livrosLeitura =
    JSON.parse(
      localStorage.getItem("livrosLeitura")
    ) || [];
  
  const btnNovoLivroLeitura =
    document.getElementById(
      "btnNovoLivroLeitura"
    );
  
  const modalNovoLivroLeitura =
    document.getElementById(
      "modalNovoLivroLeitura"
    );
  
  const nomeLivroLeitura =
    document.getElementById(
      "nomeLivroLeitura"
    );
  
  const autorLivroLeitura =
    document.getElementById(
      "autorLivroLeitura"
    );
  
  const totalPaginasLivroLeitura =
    document.getElementById(
      "totalPaginasLivroLeitura"
    );
  
  const paginaAtualLivroLeitura =
    document.getElementById(
      "paginaAtualLivroLeitura"
    );
  
  const dataInicioLivroLeitura =
    document.getElementById(
      "dataInicioLivroLeitura"
    );
  
  const btnCancelarNovoLivroLeitura =
    document.getElementById(
      "btnCancelarNovoLivroLeitura"
    );
  
  const btnSalvarNovoLivroLeitura =
    document.getElementById(
      "btnSalvarNovoLivroLeitura"
    );
  
  
  // ABRIR MODAL  
  btnNovoLivroLeitura.addEventListener(
    "click",
    () => {

      nomeLivroLeitura.value = "";
      autorLivroLeitura.value = "";
      totalPaginasLivroLeitura.value = "";
      paginaAtualLivroLeitura.value = 0;

      dataInicioLivroLeitura.value =
        obterDataHojeTrabalho();

      modalNovoLivroLeitura.style.display =
        "flex";
    }
  );
  
  
  // CANCELAR
  btnCancelarNovoLivroLeitura.addEventListener(
    "click",
    () => {

      modalNovoLivroLeitura.style.display =
        "none";

    }
  );
  
  
  // SALVAR LIVRO
  btnSalvarNovoLivroLeitura.addEventListener(
    "click",
    () => {

      const nome =
        nomeLivroLeitura.value.trim();

      const autor =
        autorLivroLeitura.value.trim();

      const totalPaginas =
        Number(
            totalPaginasLivroLeitura.value
        );

      const paginaAtual =
        Number(
            paginaAtualLivroLeitura.value
        );

      const dataInicio =
        dataInicioLivroLeitura.value;


      if (!nome) {

        alert(
            "Digite o nome do livro."
        );

        return;
      }


      if (!totalPaginas || totalPaginas <= 0) {

        alert(
            "Digite o total de páginas."
        );

        return;
      }


      if (
        paginaAtual < 0 ||
        paginaAtual > totalPaginas
      ) {

        alert(
          "A página atual precisa estar entre 0 e o total de páginas."
        );

          return;
      }


      const progresso =
        Math.round(
          (
            paginaAtual /
            totalPaginas
          ) * 100
        );


      const novoLivro = {
        id: Date.now(),

        nome: nome,

        autor: autor,

        totalPaginas:
          totalPaginas,

        paginaAtual:
          paginaAtual,

        progresso:
          progresso,

        dataInicio:
          dataInicio,

        dataConclusao:
          null,

        status:
          paginaAtual >= totalPaginas
            ? "concluido"
            : paginaAtual > 0
              ? "em_andamento"
              : "nao_iniciado",

        historico:
          []

      };

      livrosLeitura.push(
        novoLivro
      );

      localStorage.setItem(
        "livrosLeitura",
        JSON.stringify(
          livrosLeitura
        )
      );

      modalNovoLivroLeitura.style.display =
        "none";

      renderizarLivrosLeitura();
      atualizarResumoLeituraRotina();

    }
  );

  // RENDERIZAR LIVROS
  function renderizarLivrosLeitura() {
    const lista =
      document.getElementById(
        "listaLivrosLeitura"
      );

    const livroAtual =
      document.getElementById(
        "livroAtualLeitura"
      );

    if (!lista || !livroAtual) {
      return;
    }


    lista.innerHTML = "";
    livroAtual.innerHTML = "";


    // NENHUM LIVRO
    if (livrosLeitura.length === 0) {

      livroAtual.innerHTML = `
        <p class="estado-vazio-leitura">
          Nenhum livro em andamento.
        </p>
      `;

      lista.innerHTML = `
        <p class="estado-vazio-leitura">
          Nenhum livro cadastrado.
        </p>
      `;

      return;
    }


    // LIVRO ATUAL
    const livroAtualLeitura =
      livrosLeitura.find(
        livro =>
          livro.status ===
          "em_andamento"
      );


    if (livroAtualLeitura) {
      
      livroAtual.innerHTML = `
        <div class="card-livro-atual">
          <h3>
            📖 ${livroAtualLeitura.nome}
          </h3>

          ${
            livroAtualLeitura.autor
              ? `
                  <p>
                    ✍️ ${livroAtualLeitura.autor}
                  </p>
                `
              : ""
          }

          <p>
            📄
            ${livroAtualLeitura.paginaAtual}
            /
            ${livroAtualLeitura.totalPaginas}
            páginas
          </p>

          <div class="progresso-leitura">
            <div
              class="barra-progresso-leitura"
              style="
                  width: ${livroAtualLeitura.progresso}%;
              "
            ></div>
          </div>

          <strong>
            ${livroAtualLeitura.progresso}%
            concluído
          </strong>

          <button
            class="btn-atualizar-progresso-leitura"
            data-id="${livroAtualLeitura.id}"
          >
            📖 Atualizar progresso
          </button>
        </div>
      `;

    } else {
      livroAtual.innerHTML = `
        <p class="estado-vazio-leitura">
          Nenhum livro em andamento.
        </p>
      `;
    }

    // LISTA DE LIVROS
    livrosLeitura.forEach(
      livro => {
        const item =
        document.createElement(
          "div"
        );

        item.className = "item-livro-leitura";

        let statusTexto = "⚪ Não iniciado";

        if (
          livro.status ===
          "em_andamento"
        ) {
          statusTexto =
            "🟡 Em andamento";
        } else if (
          livro.status ===
          "concluido"
        ) {
          statusTexto = "🟢 Concluído";
        }

        item.innerHTML = `
          <div>
            <strong>
              ${livro.nome}
            </strong>
  
            ${
              livro.autor
              ? `
                  <p>
                    ${livro.autor}
                  </p>
                `
              : ""
            }
  
            <p>
              📄
              ${livro.paginaAtual}
              /
              ${livro.totalPaginas}
              páginas
              ·
              ${livro.progresso}%
            </p>
  
            <span>
              ${statusTexto}
            </span>
             
            <div class="acoes-livro-leitura">
              <button
                class="btn-menu-livro-leitura"
                data-id="${livro.id}"
                aria-label="Opções do livro"
                aria-expanded="false"
              >
                ⋮
              </button>
            
              <div
                class="menu-livro-leitura"
                hidden
              >
                <button
                  class="btn-editar-livro-leitura"
                  data-id="${livro.id}"
                >
                  Editar
                </button>
              </div>
            </div>
          </div>
        `;

        lista.appendChild(
          item
        );
      }
    );
  }

  // MENU DE OPÇÕES DOS LIVROS
  document.addEventListener("click", evento => {
    const botaoMenu = evento.target.closest(
      ".btn-menu-livro-leitura"
    );

    // Clique nos três pontinhos
    if (botaoMenu) {
      const acoes = botaoMenu.closest(
        ".acoes-livro-leitura"
      );

      const menu = acoes.querySelector(
        ".menu-livro-leitura"
      );

      const vaiAbrir = menu.hidden;

      // Fecha os outros menus
      document.querySelectorAll(
        ".menu-livro-leitura"
      ).forEach(outroMenu => {
        outroMenu.hidden = true;
      });

      document.querySelectorAll(
        ".btn-menu-livro-leitura"
      ).forEach(outroBotao => {
        outroBotao.setAttribute(
          "aria-expanded",
          "false"
        );
      });

      // Abre ou fecha o menu clicado
      menu.hidden = !vaiAbrir;

      botaoMenu.setAttribute(
        "aria-expanded",
        String(vaiAbrir)
      );

      return;
    }

    // Fecha o menu ao clicar fora dele
    if (!evento.target.closest(".acoes-livro-leitura")) {
      document.querySelectorAll(
        ".menu-livro-leitura"
      ).forEach(menu => {
        menu.hidden = true;
      });

      document.querySelectorAll(
        ".btn-menu-livro-leitura"
      ).forEach(botao => {
        botao.setAttribute(
          "aria-expanded",
          "false"
        );
      });
    }
  });


  // ABRIR, FECHAR E SALVAR MODAL DE EDIÇÃO DO LIVRO

  const modalEditarLivro = document.getElementById(
    "modalEditarLivroLeitura"
  );

  const formEditarLivro = document.getElementById(
    "formEditarLivroLeitura"
  );

  function fecharModalLivroLeitura() {
    modalEditarLivro.hidden = true;
  }

  // Abrir o modal ao clicar em Editar
  document.addEventListener("click", evento => {
    const botao = evento.target.closest(
      ".btn-editar-livro-leitura"
    );

    if (!botao) return;

    const id = Number(botao.dataset.id);

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    document.getElementById("editarLivroId").value =
      livro.id;

    document.getElementById("editarLivroNome").value =
      livro.nome || "";

    document.getElementById("editarLivroAutor").value =
      livro.autor || "";

    document.getElementById("editarLivroPaginaAtual").value =
      livro.paginaAtual ?? 0;

    document.getElementById("editarLivroTotalPaginas").value =
      livro.totalPaginas ?? 1;

    // Fecha o menu dos três pontinhos
    document.querySelectorAll(
      ".menu-livro-leitura"
    ).forEach(menu => {
      menu.hidden = true;
    });

    modalEditarLivro.hidden = false;

    document.getElementById("editarLivroNome").focus();
  });

  // Fechar pelo botão X
  document.getElementById(
    "fecharModalEditarLivro"
  ).addEventListener("click", fecharModalLivroLeitura);

  // Fechar pelo botão Cancelar
  document.getElementById(
    "cancelarEdicaoLivro"
  ).addEventListener("click", fecharModalLivroLeitura);

  // Fechar clicando no fundo escuro
  modalEditarLivro.addEventListener("click", evento => {
    if (evento.target === modalEditarLivro) {
      fecharModalLivroLeitura();
    }
  });

  // Salvar alterações
  formEditarLivro.addEventListener("submit", evento => {
    evento.preventDefault();

    const id = Number(
      document.getElementById("editarLivroId").value
    );

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    const nome = document.getElementById(
      "editarLivroNome"
    ).value.trim();

    const autor = document.getElementById(
      "editarLivroAutor"
    ).value.trim();

    const paginaAtual = Number(
      document.getElementById("editarLivroPaginaAtual").value
    );

    const totalPaginas = Number(
      document.getElementById("editarLivroTotalPaginas").value
    );

    if (
      !nome ||
      !Number.isInteger(paginaAtual) ||
      !Number.isInteger(totalPaginas) ||
      paginaAtual < 0 ||
      totalPaginas < 1 ||
      paginaAtual > totalPaginas
    ) {
      alert("Confira o nome e as páginas informadas.");
      return;
    }

    livro.nome = nome;
    livro.autor = autor;
    livro.paginaAtual = paginaAtual;
    livro.totalPaginas = totalPaginas;

    livro.progresso = Math.round(
      (paginaAtual / totalPaginas) * 100
    );

    // Atualiza o status conforme o progresso
    if (paginaAtual >= totalPaginas) {
      livro.status = "concluido";
      livro.dataConclusao =
        livro.dataConclusao || obterDataHojeTrabalho();
    } else if (paginaAtual > 0) {
      livro.status = "em_andamento";
      delete livro.dataConclusao;
    } else {
      livro.status = "nao_iniciado";
      delete livro.dataConclusao;
    }

    localStorage.setItem(
      "livrosLeitura",
      JSON.stringify(livrosLeitura)
    );

    // Atualiza o nome no card da última leitura, se for esse livro
    const ultimaLeitura = JSON.parse(
      localStorage.getItem("ultimaLeituraRotina") || "null"
    );

    if (ultimaLeitura?.livroId === livro.id) {
      ultimaLeitura.nome = livro.nome;

      localStorage.setItem(
        "ultimaLeituraRotina",
        JSON.stringify(ultimaLeitura)
      );
    }

    renderizarLivrosLeitura();
    atualizarResumoLeituraRotina();
    fecharModalLivroLeitura();
  });

  
  // ATUALIZAR PROGRESSO DA LEITURA COM MODAL
  const modalProgressoLeitura = document.getElementById(
    "modalProgressoLeitura"
  );

  const formProgressoLeitura = document.getElementById(
    "formProgressoLeitura"
  );

  function fecharModalProgresso() {
    modalProgressoLeitura.hidden = true;
  }

  function atualizarVisualProgressoModal(livro) {
    const percentual = Math.round(
      (livro.paginaAtual / livro.totalPaginas) * 100
    );

    document.getElementById(
      "percentualProgressoModal"
    ).textContent = `${percentual}%`;

    document.getElementById(
      "barraProgressoModal"
    ).style.width = `${percentual}%`;

    document.getElementById(
      "paginasProgressoModal"
    ).textContent =
      `${livro.paginaAtual} de ${livro.totalPaginas} páginas`;

    document.getElementById(
      "novaPaginaProgresso"
    ).max = livro.totalPaginas;

    document.getElementById(
      "ajudaPaginaProgresso"
    ).textContent =
      `Informe um número de 0 a ${livro.totalPaginas}.`;
  }

  // Abrir modal
  document.addEventListener("click", evento => {
    const botao = evento.target.closest(
      ".btn-atualizar-progresso-leitura"
    );

    if (!botao) return;

    const id = Number(botao.dataset.id);

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    document.getElementById(
      "progressoLivroId"
    ).value = livro.id;

    document.getElementById(
      "nomeLivroProgresso"
    ).textContent = livro.nome;

    document.getElementById(
      "novaPaginaProgresso"
    ).value = livro.paginaAtual;

    atualizarVisualProgressoModal(livro);

    modalProgressoLeitura.hidden = false;

    document.getElementById(
      "novaPaginaProgresso"
    ).focus();
  });

  // Atualizar a prévia quando a página for alterada
  document.getElementById(
    "novaPaginaProgresso"
  ).addEventListener("input", evento => {
    const id = Number(
      document.getElementById("progressoLivroId").value
    );

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    const pagina = Number(evento.target.value);

    if (
      evento.target.value === "" ||
      !Number.isInteger(pagina) ||
      pagina < 0 ||
      pagina > livro.totalPaginas
    ) {
      return;
    }

    const previa = {
      ...livro,
      paginaAtual: pagina,
      progresso: Math.round(
        (pagina / livro.totalPaginas) * 100
      )
    };

    atualizarVisualProgressoModal(previa);
  });

  // Fechar modal
  document.getElementById(
    "fecharModalProgressoLeitura"
  ).addEventListener("click", fecharModalProgresso);

  document.getElementById(
    "cancelarModalProgresso"
  ).addEventListener("click", fecharModalProgresso);

  modalProgressoLeitura.addEventListener("click", evento => {
    if (evento.target === modalProgressoLeitura) {
      fecharModalProgresso();
    }
  });

  // Salvar progresso
  formProgressoLeitura.addEventListener("submit", evento => {
    evento.preventDefault();

    const id = Number(
      document.getElementById("progressoLivroId").value
    );

    const livro = livrosLeitura.find(
      item => item.id === id
    );

    if (!livro) return;

    const campoPagina = document.getElementById(
      "novaPaginaProgresso"
    );

    const pagina = Number(campoPagina.value);

    if (
      campoPagina.value.trim() === "" ||
      !Number.isInteger(pagina) ||
      pagina < 0 ||
      pagina > livro.totalPaginas
    ) {
      alert(
        `Digite uma página entre 0 e ${livro.totalPaginas}.`
      );
      return;
    }

    livro.paginaAtual = pagina;

    livro.progresso = Math.round(
      (pagina / livro.totalPaginas) * 100
    );

    const hoje = obterDataHojeTrabalho();

    if (!livro.historico) {
      livro.historico = [];
    }

    const registroExistente = livro.historico.find(
      registro => registro.data === hoje
    );

    if (registroExistente) {
      registroExistente.pagina = pagina;
      registroExistente.progresso = livro.progresso;
    } else {
      livro.historico.push({
        data: hoje,
        pagina: pagina,
        progresso: livro.progresso
      });
    }

    if (pagina >= livro.totalPaginas) {
      livro.status = "concluido";
      livro.dataConclusao = hoje;
    } else if (pagina > 0) {
      livro.status = "em_andamento";
      delete livro.dataConclusao;
    } else {
      livro.status = "nao_iniciado";
      delete livro.dataConclusao;
    }

    localStorage.setItem(
      "ultimaLeituraRotina",
      JSON.stringify({
        livroId: livro.id,
        nome: livro.nome,
        data: hoje,
        hora: new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit"
        })
      })
    );

    localStorage.setItem(
      "livrosLeitura",
      JSON.stringify(livrosLeitura)
    );

    renderizarLivrosLeitura();
    atualizarResumoLeituraRotina();
    fecharModalProgresso();
  });


  // RENDERIZAR HISTÓRICO DE LEITURA
  function renderizarHistoricoLeitura() {
      const container =
          document.getElementById(
            "historicoLeitura"
          );
  
      if (!container) {
        return;
      }
  
      container.innerHTML = "";
  
  
      // ENCONTRAR LIVROS COM HISTÓRICO
      const livrosComHistorico =
          livrosLeitura.filter(
              livro =>
                  livro.historico &&
                  livro.historico.length > 0
          );
  
  
      if (livrosComHistorico.length === 0) {
  
          container.innerHTML = `
              <p class="estado-vazio-leitura">
                  Nenhum registro de leitura.
              </p>
          `;
  
          return;
      }
  
  
    // MOSTRAR HISTÓRICO DE CADA LIVRO
    livrosComHistorico.forEach(
      livro => {
        const bloco =
        document.createElement(
            "div"
        );

        bloco.className = "bloco-historico-livro";

        bloco.innerHTML = `
          <h4>
            📖 ${livro.nome}
          </h4>
        `;

        const registros =
        [...livro.historico].sort(
          (a, b) =>
          b.data.localeCompare(
            a.data
          )
        );

        registros.forEach(
          registro => {
            const item =
            document.createElement(
              "div"
            );

            item.className = "item-historico-leitura";

            const [ano, mes, dia] = registro.data.split("-");

            const dataFormatada = `${dia}/${mes}/${ano}`;

            item.innerHTML = `
              <div>
                <strong>
                  📅 ${dataFormatada}
                </strong>

                <p>
                  📄 Página
                  ${registro.pagina}
                  ·
                  ${registro.progresso}%
                </p>
              </div>
            `;

            bloco.appendChild(
              item
            );
          }
        );

        container.appendChild(
            bloco
        );
      }
    );  
  }
  
  renderizarLivrosLeitura();
  renderizarHistoricoLeitura();
  atualizarResumoLeituraRotina();

  // RESUMO DE LEITURA NOS HÁBITOS
  function atualizarResumoLeituraRotina() {
    const resumo = document.getElementById(
      "statusLeituraRotina"
    );

    if (!resumo) return;

    const ultimaLeitura = JSON.parse(
      localStorage.getItem("ultimaLeituraRotina") || "null"
    );

    if (!ultimaLeitura) {
      resumo.textContent = "Nenhuma leitura registrada";
      return;
    }

    resumo.textContent =
      `${ultimaLeitura.nome} · ${ultimaLeitura.hora}`;
  }
  
  atualizarResumoLeituraRotina();

// ==========================================
// METAS
// ==========================================
let metas = JSON.parse(localStorage.getItem("metas")) || [];

// ==========================================
// ELEMENTOS
// ==========================================
const btnNovaMeta = document.getElementById("btnNovaMeta");
const modalNovaMeta = document.getElementById("modalNovaMeta");
const btnCancelarMeta = document.getElementById("btnCancelarMeta");
const btnCriarMeta = document.getElementById("btnCriarMeta");
const listaMetas = document.getElementById("listaMetas");
const tipoMeta = document.getElementById("tipoMeta");
const camposNumeroMeta = document.getElementById("camposNumeroMeta");
const campoPorcentagemMeta = document.getElementById("campoPorcentagemMeta");
const camposQuantidadeMeta = document.getElementById("camposQuantidadeMeta");
const btnAdicionarEtapa = document.getElementById("btnAdicionarEtapa");
const listaEtapasMeta = document.getElementById("listaEtapasMeta");

// ==========================================
// ABRIR MODAL
// ==========================================

btnNovaMeta.addEventListener("click", () => {

    modalNovaMeta.classList.add("aberto");

});


// ==========================================
// FECHAR MODAL
// ==========================================

btnCancelarMeta.addEventListener("click", () => {

    modalNovaMeta.classList.remove("aberto");

});


// ==========================================
// TIPO DE PROGRESSO
// ==========================================

tipoMeta.addEventListener("change", () => {

    const tipo = tipoMeta.value;

    camposNumeroMeta.style.display =
        tipo === "numero"
            ? "block"
            : "none";

    campoPorcentagemMeta.style.display =
        tipo === "porcentagem"
            ? "block"
            : "none";

    camposQuantidadeMeta.style.display =
        tipo === "quantidade"
            ? "block"
            : "none";

});


// ==========================================
// ETAPAS
// ==========================================

btnAdicionarEtapa.addEventListener("click", () => {

    const etapa = document.createElement("div");

    etapa.className = "etapa-meta";

    etapa.innerHTML = `
        <input
            type="text"
            class="input-etapa-meta"
            placeholder="Nome da etapa"
        >

        <button
            type="button"
            class="btn-remover-etapa"
        >
            ×
        </button>
    `;

    etapa
        .querySelector(".btn-remover-etapa")
        .addEventListener("click", () => {

            etapa.remove();

        });

    listaEtapasMeta.appendChild(etapa);

});


// ==========================================
// CRIAR META
// ==========================================

btnCriarMeta.addEventListener("click", () => {

    const nome =
        document.getElementById("nomeMeta").value.trim();

    if (!nome) {
        alert("Digite o nome da meta.");
        return;
    }


    const descricao =
        document.getElementById("descricaoMeta").value.trim();

    const tipo =
        document.getElementById("tipoMeta").value;

    const prazo =
        document.getElementById("prazoMeta").value;

    const status =
        document.getElementById("statusMeta").value;


    // ======================================
    // ETAPAS
    // ======================================

    const etapas = [];

    document
        .querySelectorAll(".input-etapa-meta")
        .forEach(input => {

            const nomeEtapa =
                input.value.trim();

            if (nomeEtapa) {

                etapas.push({
                    nome: nomeEtapa,
                    concluida: false
                });

            }

        });


    // ======================================
    // RELACIONAMENTOS
    // ======================================

    const relacionados = [];

    document
        .querySelectorAll(".relacionamentos-meta input:checked")
        .forEach(input => {

            relacionados.push(input.value);

        });


    // ======================================
    // PROGRESSO
    // ======================================

    const progresso = {

        tipo: tipo,

        valorAtual: null,

        valorObjetivo: null,

        unidade: "",

        porcentagem: 0

    };


    if (tipo === "numero") {

        progresso.valorAtual =
            Number(
                document
                    .getElementById("valorAtualMeta")
                    .value
            ) || 0;

        progresso.valorObjetivo =
            Number(
                document
                    .getElementById("valorObjetivoMeta")
                    .value
            ) || 0;

        progresso.unidade =
            document
                .getElementById("unidadeMeta")
                .value
                .trim();

    }


    if (tipo === "porcentagem") {

        progresso.porcentagem =
            Number(
                document
                    .getElementById("porcentagemMeta")
                    .value
            ) || 0;

    }


    if (tipo === "quantidade") {

        progresso.valorAtual =
            Number(
                document
                    .getElementById("quantidadeAtualMeta")
                    .value
            ) || 0;

        progresso.valorObjetivo =
            Number(
                document
                    .getElementById("quantidadeObjetivoMeta")
                    .value
            ) || 0;

        progresso.unidade =
            document
                .getElementById("unidadeQuantidadeMeta")
                .value
                .trim();

    }


    // ======================================
    // CRIAR META
    // ======================================

    const novaMeta = {

        id: Date.now(),

        nome: nome,

        descricao: descricao,

        progresso: progresso,

        prazo: prazo,

        status: status,

        etapas: etapas,

        relacionados: relacionados,

        anotacoes:
            document
                .getElementById("anotacoesMeta")
                .value
                .trim(),

        historico: [],

        criadaEm:
            new Date().toISOString()

    };


    // ======================================
    // SALVAR
    // ======================================

    metas.push(novaMeta);

    salvarMetas();


    // ======================================
    // LIMPAR
    // ======================================

    limparFormularioMeta();


    // ======================================
    // FECHAR MODAL
    // ======================================

    modalNovaMeta.classList.remove("aberto");


    // ======================================
    // ATUALIZAR LISTA
    // ======================================

    renderizarMetas();

});


// ==========================================
// LIMPAR FORMULÁRIO
// ==========================================

function limparFormularioMeta() {

    document.getElementById("nomeMeta").value = "";

    document.getElementById("descricaoMeta").value = "";

    document.getElementById("prazoMeta").value = "";

    document.getElementById("anotacoesMeta").value = "";

    document.getElementById("valorAtualMeta").value = "";

    document.getElementById("valorObjetivoMeta").value = "";

    document.getElementById("unidadeMeta").value = "";

    document.getElementById("porcentagemMeta").value = "";

    document.getElementById("quantidadeAtualMeta").value = "";

    document.getElementById("quantidadeObjetivoMeta").value = "";

    document.getElementById("unidadeQuantidadeMeta").value = "";

    listaEtapasMeta.innerHTML = "";


    document
        .querySelectorAll(
            ".relacionamentos-meta input"
        )
        .forEach(input => {

            input.checked = false;

        });


    tipoMeta.value = "numero";

    camposNumeroMeta.style.display = "block";

    campoPorcentagemMeta.style.display = "none";

    camposQuantidadeMeta.style.display = "none";

}

// ==========================================
// RENDERIZAR METAS
// ==========================================

function renderizarMetas() {

    listaMetas.innerHTML = "";

    if (!Array.isArray(metas) || metas.length === 0) {

        listaMetas.innerHTML = `
            <p class="mensagem-vazia">
                Você ainda não possui nenhuma meta.
            </p>
        `;

        return;
    }


    metas.forEach(meta => {

        const card = document.createElement("div");

        card.className = "card-meta";
        card.dataset.metaId = meta.id;


        // ======================================
        // PROGRESSO
        // ======================================

        let porcentagem = 0;
        let textoProgresso = "";


        if (
            meta.progresso &&
            meta.progresso.tipo === "numero"
        ) {

            const atual =
                Number(meta.progresso.valorAtual) || 0;

            const objetivo =
                Number(meta.progresso.valorObjetivo) || 0;

            if (objetivo > 0) {
                porcentagem = (atual / objetivo) * 100;
            }

            textoProgresso =
                `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
        }


        else if (
            meta.progresso &&
            meta.progresso.tipo === "porcentagem"
        ) {

            porcentagem =
                Number(meta.progresso.porcentagem) || 0;

            textoProgresso =
                `${porcentagem}%`;
        }


        else if (
            meta.progresso &&
            meta.progresso.tipo === "quantidade"
        ) {

            const atual =
                Number(meta.progresso.valorAtual) || 0;

            const objetivo =
                Number(meta.progresso.valorObjetivo) || 0;

            if (objetivo > 0) {
                porcentagem = (atual / objetivo) * 100;
            }

            textoProgresso =
                `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
        }


        else if (
            meta.progresso &&
            meta.progresso.tipo === "etapas"
        ) {

            const etapas =
                Array.isArray(meta.etapas)
                    ? meta.etapas
                    : [];

            const total =
                etapas.length;

            const concluidas =
                etapas.filter(
                    etapa => etapa.concluida
                ).length;

            if (total > 0) {
                porcentagem =
                    (concluidas / total) * 100;
            }

            textoProgresso =
                `${concluidas} / ${total} etapas`;
        }


        porcentagem =
            Math.max(
                0,
                Math.min(100, porcentagem)
            );


        // ======================================
        // STATUS
        // ======================================

        let textoStatus =
            "🟢 Em andamento";

        if (meta.status === "pausada") {
            textoStatus = "⏸️ Pausada";
        }

        if (meta.status === "concluida") {
            textoStatus = "✅ Concluída";
        }

        if (meta.status === "cancelada") {
            textoStatus = "❌ Cancelada";
        }


        // ======================================
        // PRAZO
        // ======================================

        let textoPrazo =
            "Sem prazo definido";

        if (meta.prazo) {

            const data =
                new Date(meta.prazo + "T00:00:00");

            textoPrazo =
                data.toLocaleDateString("pt-BR");
        }


        // ======================================
        // ETAPAS
        // ======================================

        const etapas =
            Array.isArray(meta.etapas)
                ? meta.etapas
                : [];

        const totalEtapas =
            etapas.length;

        const etapasConcluidas =
            etapas.filter(
                etapa => etapa.concluida
            ).length;


        // ======================================
        // CARD
        // ======================================

        card.innerHTML = `

            <div class="card-meta-topo">

                <div>

                    <h3>
                        🎯 ${meta.nome}
                    </h3>

                    <p>
                        ${meta.descricao || "Sem descrição."}
                    </p>

                </div>

                <span class="status-meta">
                    ${textoStatus}
                </span>

            </div>


            <div class="progresso-meta">

                <div class="progresso-meta-info">

                    <strong>
                        📊 ${textoProgresso}
                    </strong>

                    <span>
                        ${Math.round(porcentagem)}%
                    </span>

                </div>


                <div class="barra-progresso-meta">

                    <div
                        class="barra-progresso-meta-preenchida"
                        style="width: ${porcentagem}%"
                    ></div>

                </div>

            </div>


            <div class="card-meta-informacoes">

                <span>
                    📅 ${textoPrazo}
                </span>

                <span>
                    ☑️ ${etapasConcluidas}
                    de ${totalEtapas} etapas
                </span>

            </div>

        `;


        listaMetas.appendChild(card);

    });

}


// ==========================================
// CARREGAR METAS
// ==========================================

renderizarMetas();

// ==========================================
// FICHA DA META
// ==========================================

const telaMetas =
    document.getElementById("telaMetas");

const fichaMeta =
    document.getElementById("fichaMeta");

const fichaMetaConteudo =
    document.getElementById("fichaMetaConteudo");

const btnVoltarMetas =
    document.getElementById("btnVoltarMetas");

let metaSelecionada = null;


// ==========================================
// ABRIR FICHA
// ==========================================

listaMetas.addEventListener("click", evento => {

    const card =
        evento.target.closest(".card-meta");

    if (!card) {
        return;
    }

    const idMeta =
        Number(card.dataset.metaId);

    const metaEncontrada =
        metas.find(meta => meta.id === idMeta);

    if (!metaEncontrada) {
        console.error("Meta não encontrada:", idMeta);
        return;
    }

    metaSelecionada = metaEncontrada;

    abrirFichaMeta();

});


// ==========================================
// ABRIR
// ==========================================

function abrirFichaMeta() {

    if (!metaSelecionada) {
        return;
    }

    telaMetas.style.display = "none";

    fichaMeta.style.display = "block";

    renderizarFichaMeta();

}


// ==========================================
// VOLTAR
// ==========================================

btnVoltarMetas.addEventListener("click", () => {

    fichaMeta.style.display = "none";

    telaMetas.style.display = "block";

    metaSelecionada = null;

    renderizarMetas();

});


// ==========================================
// RENDERIZAR FICHA
// ==========================================
function renderizarFichaMeta() {
  const meta = metaSelecionada;
  let porcentagem = 0;
  let textoProgresso = "";

    // PROGRESSO
    if (meta.progresso.tipo === "numero") {
      const atual =
        Number(meta.progresso.valorAtual) || 0;
      const objetivo =
        Number(meta.progresso.valorObjetivo) || 0;
      if (objetivo > 0) {
        porcentagem =
          (atual / objetivo) * 100;
      }
        textoProgresso =
          `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
    }

    if (meta.progresso.tipo === "porcentagem") {
        porcentagem =
          Number(meta.progresso.porcentagem) || 0;
        textoProgresso =
          `${porcentagem}%`;
    }

    if (meta.progresso.tipo === "quantidade") {
      const atual =
        Number(meta.progresso.valorAtual) || 0;
      const objetivo =
        Number(meta.progresso.valorObjetivo) || 0;
      if (objetivo > 0) {
        porcentagem =
          (atual / objetivo) * 100;
      }
      textoProgresso =
        `${atual} / ${objetivo} ${meta.progresso.unidade || ""}`;
    }

    if (meta.progresso.tipo === "etapas") {
        const total =
            meta.etapas.length;
        const concluidas =
            meta.etapas.filter(
                etapa => etapa.concluida
            ).length;
        if (total > 0) {
            porcentagem =
                (concluidas / total) * 100;
        }
        textoProgresso =
            `${concluidas} / ${total} etapas`;
    }


    porcentagem =
        Math.max(
            0,
            Math.min(100, porcentagem)
        );


    // ======================================
    // STATUS
    // ======================================

    let statusTexto = "🟢 Em andamento";

    if (meta.status === "pausada") {
        statusTexto = "⏸️ Pausada";
    }

    if (meta.status === "concluida") {
        statusTexto = "✅ Concluída";
    }

    if (meta.status === "cancelada") {
        statusTexto = "❌ Cancelada";
    }


    // ======================================
    // PRAZO
    // ======================================

    let prazoTexto =
        "Sem prazo definido";

    if (meta.prazo) {

        const data =
            new Date(
                meta.prazo + "T00:00:00"
            );

        prazoTexto =
            data.toLocaleDateString("pt-BR");

    }


    // ======================================
    // ETAPAS
    // ======================================

    let htmlEtapas = "";

    if (meta.etapas.length === 0) {

        htmlEtapas =
            "<p>Nenhuma etapa adicionada.</p>";

    } else {

        meta.etapas.forEach((etapa, indice) => {

            htmlEtapas += `

                <label class="etapa-ficha">

                    <input
                        type="checkbox"
                        ${etapa.concluida ? "checked" : ""}
                        data-indice-etapa="${indice}"
                    >

                    <span>
                        ${etapa.nome}
                    </span>

                </label>

            `;

        });

    }


    // ======================================
    // RELACIONAMENTOS
    // ======================================

    const nomesRelacionados = {

        habitos: "✅ Hábitos",

        treino: "🏋️ Treino",

        alimentacao: "🍽️ Alimentação",

        estudos: "📚 Estudos",

        trabalho: "💼 Trabalho",

        financas: "💰 Finanças",

        leitura: "📖 Leitura"

    };


    let htmlRelacionados = "";

    meta.relacionados.forEach(relacionado => {

        htmlRelacionados += `

            <span class="relacionado-ficha">

                ${nomesRelacionados[relacionado] || relacionado}

            </span>

        `;

    });


    if (!htmlRelacionados) {

        htmlRelacionados =
            "<p>Nenhum módulo relacionado.</p>";

    }


    // ======================================
    // HTML
    // ======================================

    fichaMetaConteudo.innerHTML = `
    
        <div class="ficha-meta">
    
            <div class="ficha-meta-titulo">
    
                <div>
    
                    <h2>
                        🎯 ${meta.nome}
                    </h2>
    
                    <p class="ficha-meta-descricao">
                        ${
                            meta.descricao ||
                            "Sem descrição."
                        }
                    </p>
    
                </div>
    
                <div class="ficha-meta-menu">
    
                    <button
                        type="button"
                        class="btn-menu-meta"
                        id="btnMenuMeta"
                        aria-label="Opções da meta"
                    >
                        ⋮
                    </button>
    
                    <div
                        class="menu-acoes-meta"
                        id="menuAcoesMeta"
                        style="display: none;"
                    >
    
                        <button
                            type="button"
                            id="btnEditarMeta"
                        >
                            ✏️ Editar
                        </button>
    
                        <button
                            type="button"
                            id="btnExcluirMeta"
                        >
                            🗑️ Excluir
                        </button>
    
                    </div>
    
                </div>
    
            </div>
    
    
            <!-- PROGRESSO -->
    
            <div class="ficha-meta-secao">
    
                <h3>📊 Progresso</h3>
    
                <div class="ficha-meta-progresso-info">
    
                    <strong>
                        ${textoProgresso}
                    </strong>
    
                    <span>
                        ${Math.round(porcentagem)}%
                    </span>
    
                </div>
    
                <div class="ficha-meta-barra">
    
                    <div
                        class="ficha-meta-barra-preenchida"
                        style="width: ${porcentagem}%"
                    ></div>
    
                </div>
    
            </div>
    
    
            <!-- PRAZO -->
    
            <div class="ficha-meta-secao">
    
                <h3>📅 Prazo</h3>
    
                <p>
                    ${prazoTexto}
                </p>
    
            </div>
    
    
            <!-- ETAPAS -->
    
            <div class="ficha-meta-secao">
    
                <h3>☑️ Etapas</h3>
    
                <div>
                    ${htmlEtapas}
                </div>
    
            </div>
    
    
            <!-- RELACIONADOS -->
    
            <div class="ficha-meta-secao">
    
                <h3>🔗 Relacionados</h3>
    
                <div class="relacionados-ficha">
    
                    ${htmlRelacionados}
    
                </div>
    
            </div>
    
    
            <!-- ANOTAÇÕES -->
    
            <div class="ficha-meta-secao">
    
                <h3>📝 Anotações</h3>
    
                <p class="anotacoes-ficha">
    
                    ${
                        meta.anotacoes ||
                        "Nenhuma anotação."
                    }
    
                </p>
    
            </div>
    
        </div>
    
    `;


    // ======================================
    // MENU DE OPÇÕES
    // ======================================
    
    const btnMenuMeta =
        document.getElementById("btnMenuMeta");
    
    const menuAcoesMeta =
        document.getElementById("menuAcoesMeta");
    
    
    btnMenuMeta.addEventListener("click", evento => {
    
        evento.stopPropagation();
    
        const aberto =
            menuAcoesMeta.style.display === "block";
    
        menuAcoesMeta.style.display =
            aberto ? "none" : "block";
    
    });
    
    
    document.addEventListener("click", evento => {
    
        if (
            !evento.target.closest(".ficha-meta-menu")
        ) {
    
            menuAcoesMeta.style.display = "none";
    
        }
    
    });


    // ======================================
    // EVENTOS DAS ETAPAS
    // ======================================
    fichaMetaConteudo
      .querySelectorAll(
          "[data-indice-etapa]"
      )
      .forEach(checkbox => {

        checkbox.addEventListener(
          "change",
          () => {

            const indice =
              Number(
                checkbox.dataset
                  .indiceEtapa
              );

            metaSelecionada
              .etapas[indice]
              .concluida =
                checkbox.checked;

            salvarMetas();
            renderizarFichaMeta();

          }
        );

      });
}

// ==========================================
// SALVAR METAS
// ==========================================
function salvarMetas() {
  localStorage.setItem(
    "metas",
     JSON.stringify(metas)
  );
}
