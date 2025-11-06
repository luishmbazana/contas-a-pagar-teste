// inicialização
let lista = document.getElementById("lista");
let selecionado = null;
let contas = JSON.parse(localStorage.getItem("contas") || "[]");

atualizarTabela(contas);
atualizarTotal(contas);

// adicionar conta
function adicionar() {
  let empresa = document.getElementById("empresa").value;
  let descricao = document.getElementById("descricao").value.trim();
  let vencimento = document.getElementById("vencimento").value;
  let valorCampo = document.getElementById("valor").value;
  if (!descricao || !vencimento || !valorCampo) {
    return alert("Preencha todos os campos!");
  }

  let partes = vencimento.split("-");
  let vencimentoFormatado = `${partes[2]}-${partes[1]}-${partes[0]}`;

  const agora = new Date();
  const dataCadastro =
    agora.toLocaleDateString("pt-BR") +
    " " +
    agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  let valorNumerico =
    parseFloat(
      valorCampo
        .replace("R$", "")
        .replace(/\./g, "")
        .replace(",", ".")
    ) || 0;

  let novaConta = {
    empresa,
    descricao,
    vencimento: vencimentoFormatado,
    valor: valorNumerico.toFixed(2),
    situacao: "Pendente",
    cadastro: dataCadastro
  };

  contas.push(novaConta);
  salvar(); // só grava no localStorage
  atualizarTabela(contas);
  atualizarTotal(contas);

  // limpar campos
  document.getElementById("empresa").selectedIndex = 0;
  document.getElementById("descricao").value = "";
  document.getElementById("vencimento").value = "";
  document.getElementById("valor").value = "";
}

// salvar
function salvar() {
  localStorage.setItem("contas", JSON.stringify(contas));
}

// atualizarTabela: limpa e recria linhas
function atualizarTabela(listaDeContas) {
  const tabela = document.querySelector("#lista"); // tbody
  tabela.innerHTML = "";

  listaDeContas.forEach((c, index) => {
    const valorNum = parseFloat(c.valor || 0);
    const valorFormatado = valorNum
      .toFixed(2)
      .replace('.', ',')
      .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    const row = tabela.insertRow();
    row.insertCell().innerText = c.cadastro || c.cadastro || "-";
    row.insertCell().innerText = c.empresa;
    row.insertCell().innerText = c.descricao;
    row.insertCell().innerText = c.vencimento;
    row.insertCell().innerText = `R$ ${valorFormatado}`;
    row.insertCell().innerText = c.status || "Pendente";

    if (c.status && c.status.toLowerCase().includes("pago")) {
      row.classList.add("ok");
    }

    // ações
    const cellAcoes = row.insertCell();
    const btnPago = document.createElement("button");
    btnPago.textContent = "✅ Pago";
    btnPago.onclick = () => {
      // usa o índice do array contas
      contas[index].status = "Pago ✓";
      salvar();
      atualizarTabela(contas);
      atualizarTotal(contas);
    };

    const btnRemover = document.createElement("button");
    btnRemover.textContent = "❌ Remover";
    btnRemover.onclick = () => {
      // remove o item do array pelo índice
      contas.splice(index, 1);
      salvar();
      atualizarTabela(contas);
      atualizarTotal(contas);
    };

    cellAcoes.appendChild(btnPago);
    cellAcoes.appendChild(btnRemover);

    // seleção de linha 
    /*row.onclick = () => {
      if (selecionado) selecionado.classList.remove("selected");
      selecionado = row;
      row.classList.add("selected");
    };*/
  });
}

// atualizarTotal: soma pelo array
function atualizarTotal(listaDeContas = contas) {
  if (!Array.isArray(listaDeContas)) listaDeContas = contas;

  const total = listaDeContas.reduce((s, c) => {
    const n = parseValor(c.valor);
    return s + (isNaN(n) ? 0 : n);
  }, 0);

  mostrarTotal(total);
}

function mostrarTotal(total) {
  const txt = total.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const el = document.getElementById("totalContas");
  if (el) el.innerHTML = `<strong>Total:</strong> R$ ${txt}`;
}


function parseValor(textoValor) {
  if (textoValor == null) return 0;
  let s = textoValor.toString().replace(/\s/g, "").replace("R$", "").trim();

  const temPonto = s.indexOf('.') !== -1;
  const temVirgula = s.indexOf(',') !== -1;

  if (temPonto && temVirgula) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (temVirgula && !temPonto) {
    s = s.replace(',', '.');
  }

  s = s.replace(/[^\d.-]/g, '');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

//Máscara Real
function mascaraMoeda(campo) {
  let valor = campo.value;

  // Remove tudo que não for número
  valor = valor.replace(/\D/g, "");

  if (valor === "") {
    campo.value = "";
    return;
  }

  // Divide por 100 pra posicionar as casas decimais
  valor = (parseInt(valor, 10) / 100).toFixed(2) + "";

  // Troca o ponto por vírgula
  valor = valor.replace(".", ",");

  // Adiciona pontos de milhar
  valor = valor.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // Adiciona o símbolo "R$ "
  campo.value = "R$ " + valor;
}
function aplicarFiltros() {
  const filtroEmpresa = document.getElementById("filtroEmpresa").value;
  const filtroData1 = document.getElementById("filtroData").value;
  const filtroData2 = document.getElementById("filtroData2").value;
  const filtroSituacao = document.getElementById("situacao").value;

  // Começa com todas as contas
  let listaFiltrada = contas;

  //Filtra por empresa
  if (filtroEmpresa) {
    listaFiltrada = listaFiltrada.filter(c => c.empresa === filtroEmpresa);
  }

  //Filtra por período
  if (filtroData1 || filtroData2) {
  listaFiltrada = listaFiltrada.filter(c => {
        const dentroDoPeriodo =
      (!filtroData1 || dataVenc >= new Date(filtroData1)) &&
      (!filtroData2 || dataVenc <= new Date(filtroData2));

    return dentroDoPeriodo;
    });
  }

  //Filtra por situação
  if (filtroSituacao) {
    listaFiltrada = listaFiltrada.filter(c => c.situacao === filtroSituacao);
  }

  //Atualiza tabela e total
  atualizarTabela(listaFiltrada);
  atualizarTotal(listaFiltrada);
}

  function limparFiltros() {
  document.getElementById("filtroEmpresa").value = "";
  document.getElementById("filtroData").value = "";
  document.getElementById("filtroData2").value = "";
  document.getElementById("situacao").value = "";

  atualizarTabela(contas);
  atualizarTotal(contas);
}

