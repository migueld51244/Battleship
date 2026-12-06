import { Player } from "./player.js";
import { Ship } from "./ship.js";
import { GameController } from "./gamecontroller.js";
import { render } from "./render.js";

let controller;
let isPassingTurn = false;
let passTurnTimeout;
let isOpponentCPU;
let cpuQueuedMoves = [];

function renderTurn(player) {
  const opponent = controller.players.find((other) => other !== player);
  render(player, opponent);
}

function renderCurrentTurn() {
  renderTurn(controller.currentPlayer);
}

export function startSingleplayer(playerName) {
  clearTimeout(passTurnTimeout);
  isPassingTurn = false;
  const human = new Player(playerName);
  const CPU = new Player("Computer");
  const s1 = new Ship(5);
  const s2 = new Ship(2);
  human.gameboard.placeShip(s1, [2, 4], "vertical");
  CPU.gameboard.placeShip(s2, [1, 0], "vertical");
  controller = new GameController(human, CPU);
  renderCurrentTurn();
  isOpponentCPU = true;
  if (controller.currentPlayer.name === "Computer") {
    alert("cpu time");
    makeCPUMove();
    const opponent = controller.players.find(
      (other) => other !== controller.currentPlayer,
    );
    renderTurn(opponent);
    passTurnTimeout = setTimeout(() => {
      isPassingTurn = false;
      renderCurrentTurn();
    }, 1000);
  }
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

function isCPUPlaying() {
  if (controller.currentPlayer.name === "Computer") {
    renderTurn(controller.currentPlayer);
  } else {
    return true;
  }
}

function makeCPUMove() {
  const human = controller.players.find(
    (other) => other !== controller.currentPlayer,
  );
  let valid = false;

  if (cpuQueuedMoves.length > 0) {
    const coordinate = cpuQueuedMoves.shift();
    controller.playTurn([coordinate[0], coordinate[1]]);
    if (human.gameboard.attacks[coordinate[0]][coordinate[1]] === "hit") {
      const ship = human.gameboard.board[coordinate[0]][coordinate[1]];
      if (ship.isSunk()) {
        cpuQueuedMoves = [];
      } else {
        queueNeighbors(coordinate[0], coordinate[1], human);
      }
    }
  } else {
    while (!valid) {
      const x = Math.floor(Math.random() * 10);
      const y = Math.floor(Math.random() * 10);
      if (!human.gameboard.attacks[x][y]) {
        valid = true;
        controller.playTurn([x, y]);
        if (human.gameboard.attacks[x][y] === "hit") {
          queueNeighbors(x, y, human);
          console.log(cpuQueuedMoves);
        }
      }
    }
  }
}

function queueNeighbors(x, y, human) {
  const max = human.gameboard.board.length;
  const neighbors = [
    [x + 1, y],
    [x - 1, y],
    [x, y + 1],
    [x, y - 1],
  ];

  neighbors.forEach(([nx, ny]) => {
    if (nx >= max || nx < 0 || ny >= max || ny < 0) {
      return;
    }
    if (human.gameboard.attacks[nx][ny]) {
      return;
    }
    if (cpuQueuedMoves.some(([qx, qy]) => qx === nx && qy === ny)) {
      return;
    }
    cpuQueuedMoves.push([nx, ny]);
  });
}

function makeHumanMove() {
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
    }
  }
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
    } else {
      return;
    }
    if (isOpponentCPU) {
      makeCPUMove();
      isPassingTurn = true;
      if (controller.gameOver) {
        clearTimeout(passTurnTimeout);
        document.querySelector(".curr-p-name").textContent =
          `${controller.currentPlayer.name} Won!`;
      } else {
        passTurnTimeout = setTimeout(() => {
          isPassingTurn = false;
          renderCurrentTurn();
        }, 1000);
      }
    }
  }
});
