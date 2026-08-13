let charts = {};

const materias = [
    "Matemática",
    "Português",
    "História",
    "Informática"
];

function calcularMedia(lista, campo) {

    if (!lista.length) {
        return 0;
    }

    const soma = lista.reduce((total, aluno) => {
        return total + Number(aluno[campo] || 0);
    }, 0);

    return soma / lista.length;
}


function destruirGraficos() {

    Object.values(charts).forEach(chart => {
        chart.destroy();
    });

    charts = {};
}


function criarGrafico(
    id,
    tipo,
    labels,
    dados,
    label,
    cores,
    maximo = null
) {

    const canvas = document.getElementById(id);

    charts[id] = new Chart(canvas, {

        type: tipo,

        data: {
            labels: labels,

            datasets: [{
                label: label,
                data: dados,
                backgroundColor: cores,
                borderColor: "#ffffff",
                borderWidth: 1,
                borderRadius: tipo === "bar" ? 5 : 0
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            resizeDelay: 100,

            animation: {
                duration: 300
            },

            plugins: {
                legend: {
                    display: tipo === "doughnut",
                    position: "bottom"
                }
            },

            scales: tipo === "doughnut"
                ? {}
                : {
                    y: {
                        beginAtZero: true,
                        max: maximo,

                        grid: {
                            color: "#e8edf1"
                        }
                    },

                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
        }
    });
}


function atualizarCharts(lista) {

    destruirGraficos();


    /* MÉDIA POR MATÉRIA */

    criarGrafico(
        "materiasChart",
        "bar",

        materias,

        materias.map(materia =>
            Number(
                calcularMedia(lista, materia).toFixed(1)
            )
        ),

        "Média",

        [
            "#1976d2",
            "#7b1fa2",
            "#00897b",
            "#f57c00"
        ],

        10
    );


    /* APROVADOS E RECUPERAÇÃO */

    const aprovados = lista.filter(
        aluno => aluno.Situação === "Aprovado"
    ).length;


    criarGrafico(
        "situacaoChart",
        "doughnut",

        [
            "Aprovados",
            "Em recuperação"
        ],

        [
            aprovados,
            lista.length - aprovados
        ],

        "Alunos",

        [
            "#2e7d32",
            "#c62828"
        ]
    );


    /* TURMAS */

    const turmas = [
        ...new Set(lista.map(aluno => aluno.Turma))
    ].sort();


    criarGrafico(
        "turmaChart",
        "bar",

        turmas,

        turmas.map(turma =>
            Number(
                calcularMedia(
                    lista.filter(aluno => aluno.Turma === turma),
                    "Média Geral"
                ).toFixed(1)
            )
        ),

        "Média",

        [
            "#1976d2",
            "#7b1fa2",
            "#00897b",
            "#f57c00"
        ],

        10
    );


    /* QUANTIDADE DE ALUNOS */

    criarGrafico(
        "quantidadeChart",
        "bar",

        turmas,

        turmas.map(turma =>
            lista.filter(aluno => aluno.Turma === turma).length
        ),

        "Alunos",

        [
            "#546e7a",
            "#00897b",
            "#f57c00",
            "#7b1fa2"
        ]
    );
}