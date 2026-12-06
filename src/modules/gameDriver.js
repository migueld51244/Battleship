import { Player } from "./player.js";
import { Ship } from "./ship.js";
import { GameController } from "./gamecontroller.js";
import { render } from "./render.js";

let controller;
let isPassingTurn = false;
let passTurnTimeout;

function renderTurn(player) {
  const opponent = controller.players.find((other) => other !== player);
  render(player, opponent);
}

function renderCurrentTurn() {
  renderTurn(controller.currentPlayer);
}

export function startMultiplayer(p1Name, p2Name) {
  clearTimeout(passTurnTimeout);
  isPassingTurn = false;
  const player1 = new Player(p1Name);
  const s1 = new Ship(2);
  const s2 = new Ship(2);
  const player2 = new Player(p2Name);
  player1.gameboard.placeShip(s1, [0, 0], "vertical");
  player2.gameboard.placeShip(s2, [1, 0], "vertical");
  controller = new GameController(player1, player2);
  renderCurrentTurn();
}

document.querySelector("main").addEventListener("click", (e) => {
  if (!isPassingTurn && e.target.matches(".attacks-square")) {
    const x = e.target.parentElement.className;
    const matchesX = x.match(/(\d+)/);
    const y = e.target.className;
    const matchesY = y.match(/(\d+)/);
    const coordinate = [Number(matchesX[0]), Number(matchesY[0])];
    const attackingPlayer = controller.currentPlayer;
    const move = controller.playTurn(coordinate);
    if (move) {
      isPassingTurn = true;
      renderTurn(attackingPlayer);
      if (controller.gameOver) {
        document.querySelector(".curr-p-name").textContent =
          `${controller.currentPlayer.name} Won!`;
        return;
      }
      passTurnTimeout = setTimeout(() => {
        isPassingTurn = false;
        renderCurrentTurn();
      }, 1000);
    }
  }
});
