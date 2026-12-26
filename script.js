
import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const tabuleiro = document.getElementById("tabuleiro");
const status = document.getElementById("status");
const botaoReiniciar = document.getElementById("reiniciar");
const botaoDesfazer = document.getElementById("desfazer");

const jogo = new Chess();

let selecionada = null;
let movimentosPossiveis = [];

const simbolos = {
    wk: "♔",
    wq: "♕",
    wr: "♖",
    wb: "♗",
    wn: "♘",
    wp: "♙",

    bk: "♚",
    bq: "♛",
    br: "♜",
    bb: "♝",
    bn: "♞",
    bp: "♟"
};

const letras = "abcdefgh";

function desenharTabuleiro() {
    tabuleiro.innerHTML = "";

    const casas = jogo.board();

    for (let linha = 0; linha < 8; linha++) {
        for (let coluna = 0; coluna < 8; coluna++) {

            const casa = document.createElement("button");

            casa.type = "button";
            casa.className = "casa";

            const nomeCasa =
                letras[coluna] + (8 - linha);

            if ((linha + coluna) % 2 === 0) {
                casa.classList.add("clara");
            } else {
                casa.classList.add("escura");
            }

            if (selecionada === nomeCasa) {
                casa.classList.add("selecionada");
            }

            const peca = casas[linha][coluna];

            if (peca !== null) {
                const simbolo = document.createElement("span");

                simbolo.className = "peca";

                simbolo.textContent =
                    simbolos[peca.color + peca.type];

                simbolo.classList.add(
                    peca.color === "w" ? "branca" : "preta"
                );

                casa.appendChild(simbolo);
            }

            const movimento = movimentosPossiveis.find(
                item => item.to === nomeCasa
            );

            if (movimento) {
                if (peca === null) {
                    casa.classList.add("movimento-possivel");
                } else {
                    casa.classList.add("captura-possivel");
                }
            }

            casa.addEventListener("click", () => {
                clicarCasa(nomeCasa);
            });

            tabuleiro.appendChild(casa);
        }
    }

    marcarReiEmXeque();
    atualizarStatus();
}

function marcarReiEmXeque() {
    if (!jogo.isCheck()) return;

    const casas = jogo.board();
    const cor = jogo.turn();

    for (let linha = 0; linha < 8; linha++) {
        for (let coluna = 0; coluna < 8; coluna++) {

            const peca = casas[linha][coluna];

            if (
                peca !== null &&
                peca.type === "k" &&
                peca.color === cor
            ) {
                const nome =
                    letras[coluna] + (8 - linha);

                const indice = linha * 8 + coluna;

                tabuleiro.children[indice]
                    .classList.add("em-xeque");
            }
        }
    }
}

function clicarCasa(casa) {

    if (jogo.isGameOver()) return;

    const peca = jogo.get(casa);

    if (selecionada === null) {

        if (peca === null) return;

        if (peca.color !== jogo.turn()) return;

        selecionada = casa;

        movimentosPossiveis = jogo.moves({
            square: casa,
            verbose: true
        });

    } else {

        if (selecionada === casa) {
            selecionada = null;
            movimentosPossiveis = [];

        } else if (
            peca !== null &&
            peca.color === jogo.turn()
        ) {
            selecionada = casa;

            movimentosPossiveis = jogo.moves({
                square: casa,
                verbose: true
            });

        } else {

            const movimentoValido =
                movimentosPossiveis.some(
                    movimento => movimento.to === casa
                );

            if (!movimentoValido) {
                selecionada = null;
                movimentosPossiveis = [];

            } else {

                let promocao = "q";

                const ePromocao = jogo.isPromotion({
                    from: selecionada,
                    to: casa
                });

                if (ePromocao) {
                    const escolha = prompt(
                        "Escolha a promoção:\n" +
                        "D = Dama\n" +
                        "T = Torre\n" +
                        "B = Bispo\n" +
                        "C = Cavalo",
                        "D"
                    );

                    const opcoes = {
                        d: "q",
                        t: "r",
                        b: "b",
                        c: "n"
                    };

                    promocao =
                        opcoes[(escolha || "d").toLowerCase()] || "q";
                }

                try {
                    jogo.move({
                        from: selecionada,
                        to: casa,
                        promotion: promocao
                    });
                } catch (erro) {
                    console.error(erro);
                }

                selecionada = null;
                movimentosPossiveis = [];
            }
        }
    }

    desenharTabuleiro();
}

function atualizarStatus() {

    const turno = jogo.turn() === "w"
        ? "Brancas"
        : "Pretas";

    if (jogo.isCheckmate()) {
        const vencedor = jogo.turn() === "w"
            ? "Pretas"
            : "Brancas";

        status.textContent =
            "XEQUE-MATE! Vitória das " + vencedor + "!";

    } else if (jogo.isStalemate()) {

        status.textContent = "Empate por afogamento!";

    } else if (jogo.isThreefoldRepetition()) {

        status.textContent = "Empate por repetição!";

    } else if (jogo.isDraw()) {

        status.textContent = "Empate!";

    } else if (jogo.isCheck()) {

        status.textContent = "XEQUE! Vez das " + turno;

    } else {

        status.textContent = "Vez das " + turno;
    }
}

function reiniciar() {
    jogo.reset();

    selecionada = null;
    movimentosPossiveis = [];

    desenharTabuleiro();
}

function desfazer() {
    jogo.undo();

    selecionada = null;
    movimentosPossiveis = [];

    desenharTabuleiro();
}

botaoReiniciar.addEventListener("click", reiniciar);
botaoDesfazer.addEventListener("click", desfazer);

desenharTabuleiro();
