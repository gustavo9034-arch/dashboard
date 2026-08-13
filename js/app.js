let dadosAlunos = [];

const turmaSelect = document.getElementById("turma");
const materiaSelect = document.getElementById("materia");
const statusDados = document.getElementById("statusDados");

const PLANILHA_ID = "12LMdZYwgdEmmEbNMhAkX962UZkE3JKnL2n4KXnfIehw";
const NOME_ABA = "notas";

const URL_PLANILHA =
    `https://docs.google.com/spreadsheets/d/${PLANILHA_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(NOME_ABA)}`;


function numero(valor) {
    if (typeof valor === "number") return valor;

    return parseFloat(
        String(valor)
            .replace(",", ".")
            .trim()
    ) || 0;
}


function calcularSituacao(media) {
    return media >= 6
        ? "Aprovado"
        : "Em Recuperação";
}


async function carregarDados() {

    try {

        statusDados.textContent = "Carregando dados...";

        const resposta = await fetch(URL_PLANILHA);

        if (!resposta.ok) {
            throw new Error(`Erro ao acessar planilha: ${resposta.status}`);
        }

        const texto = await resposta.text();

        // Remove o começo e o final:
        // google.visualization.Query.setResponse(...)
        const inicio = texto.indexOf("{");
        const fim = texto.lastIndexOf("}");

        if (inicio === -1 || fim === -1) {
            throw new Error("Resposta da planilha inválida.");
        }

        const json = JSON.parse(
            texto.substring(inicio, fim + 1)
        );

        const tabela = json.table;

        console.log("PLANILHA:", tabela);

        // Pega os nomes das colunas
        const colunas = tabela.cols.map(coluna => coluna.label);

        console.log("COLUNAS:", colunas);


        dadosAlunos = tabela.rows
            .filter(linha => linha.c && linha.c.some(celula => celula !== null))
            .map((linha, indice) => {

                const valores = linha.c.map(celula => {
                    return celula ? celula.v : "";
                });

                console.log("LINHA:", valores);

                const matematica = numero(valores[3]);
                const portugues = numero(valores[4]);
                const historia = numero(valores[5]);
                const informatica = numero(valores[6]);

                // Média que está na coluna H
                const mediaGeral = numero(valores[7]);

                return {
                    ID: valores[0] || indice + 1,
                    Aluno: valores[1] || "",
                    Turma: valores[2] || "",

                    Matemática: matematica,
                    Português: portugues,
                    História: historia,
                    Informática: informatica,

                    "Média Geral": mediaGeral,

                    // Calcula automaticamente
                    Situação: calcularSituacao(mediaGeral)
                };
            })
            .filter(aluno => aluno.Aluno !== "");


        console.log("DADOS FINAIS:", dadosAlunos);


        if (dadosAlunos.length === 0) {
            throw new Error(
                "Nenhum aluno foi encontrado na planilha."
            );
        }


        preencherTurmas();


        statusDados.textContent =
            `Planilha carregada • ${dadosAlunos.length} alunos`;


        atualizarDashboard();

    } catch (erro) {

        console.error("ERRO:", erro);

        statusDados.textContent =
            "Erro ao carregar a planilha";

        console.error(erro);
    }
}


function preencherTurmas() {

    const turmas = [
        ...new Set(
            dadosAlunos.map(aluno => aluno.Turma)
        )
    ].sort();


    turmaSelect.innerHTML =
        `<option value="Todas">Todas</option>`;


    turmas.forEach(nomeTurma => {

        turmaSelect.innerHTML +=
            `<option value="${nomeTurma}">${nomeTurma}</option>`;

    });
}


function obterAlunosFiltrados() {

    if (turmaSelect.value === "Todas") {
        return dadosAlunos;
    }

    return dadosAlunos.filter(aluno =>
        aluno.Turma === turmaSelect.value
    );
}


function classeNota(valor) {

    if (valor > 6) {
        return "nota-alta";
    }

    if (valor < 6) {
        return "nota-baixa";
    }

    return "nota-neutra";
}


function notaFormatada(valor) {

    return numero(valor)
        .toFixed(1)
        .replace(".", ",");
}


function atualizarDashboard() {

    const lista = obterAlunosFiltrados();

    const materiaSelecionada = materiaSelect.value;


    let valoresParaMedia;


    if (materiaSelecionada === "Todas") {

        valoresParaMedia = lista.map(aluno =>
            aluno["Média Geral"]
        );

    } else {

        valoresParaMedia = lista.map(aluno =>
            aluno[materiaSelecionada]
        );

    }


    const mediaAtual = valoresParaMedia.length > 0
        ? valoresParaMedia.reduce(
            (total, valor) => total + numero(valor),
            0
        ) / valoresParaMedia.length
        : 0;


    const aprovados = lista.filter(aluno =>
        aluno["Média Geral"] >= 6
    ).length;


    const recuperacao = lista.filter(aluno =>
        aluno["Média Geral"] < 6
    ).length;


    document.getElementById("totalAlunos").textContent =
        lista.length;


    document.getElementById("mediaGeral").textContent =
        mediaAtual.toFixed(1).replace(".", ",");


    document.getElementById("aprovados").textContent =
        aprovados;


    document.getElementById("recuperacao").textContent =
        recuperacao;


    document.getElementById("contadorTabela").textContent =
        `${lista.length} alunos`;


    const tabelaHTML = lista.map(aluno => `

        <tr>

            <td>${aluno.ID}</td>

            <td>${aluno.Aluno}</td>

            <td>${aluno.Turma}</td>

            <td class="${classeNota(aluno.Matemática)}">
                ${notaFormatada(aluno.Matemática)}
            </td>

            <td class="${classeNota(aluno.Português)}">
                ${notaFormatada(aluno.Português)}
            </td>

            <td class="${classeNota(aluno.História)}">
                ${notaFormatada(aluno.História)}
            </td>

            <td class="${classeNota(aluno.Informática)}">
                ${notaFormatada(aluno.Informática)}
            </td>

            <td class="${classeNota(aluno["Média Geral"])}">
                ${notaFormatada(aluno["Média Geral"])}
            </td>

            <td class="${
                aluno["Média Geral"] >= 6
                    ? "status-ok"
                    : "status-rec"
            }">

                ${calcularSituacao(aluno["Média Geral"])}

            </td>

        </tr>

    `).join("");


    document.getElementById("tabelaAlunos").innerHTML =
        tabelaHTML;


    // Atualiza os gráficos somente depois de os dados existirem
    if (typeof atualizarCharts === "function") {
        atualizarCharts(lista);
    }
}


/* FILTROS */

turmaSelect.addEventListener(
    "change",
    atualizarDashboard
);


materiaSelect.addEventListener(
    "change",
    atualizarDashboard
);


document.getElementById("limparFiltros")
    .addEventListener("click", () => {

        turmaSelect.value = "Todas";
        materiaSelect.value = "Todas";

        atualizarDashboard();
    });


/* MENU LATERAL */

document.querySelectorAll(".menu-link")
    .forEach(botao => {

        botao.addEventListener("click", () => {

            const destino = document.getElementById(
                botao.dataset.target
            );

            if (!destino) return;

            document.querySelectorAll(".menu-link")
                .forEach(item => {
                    item.classList.remove("active");
                });

            botao.classList.add("active");

            destino.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });


/* INICIAR O DASHBOARD */

carregarDados();