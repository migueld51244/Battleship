import { Player } from "./instances/player.js";
import { Ship } from "./instances/ship.js";
import { GameController } from "./instances/gamecontroller.js";
import {
  render,
  renderBoardWithPlacement,
  renderShipsOnDrawer,
  selectorsMap,
} from "./ui/render.js";

let controller;
let isPassingTurn = false;
let passTurnTimeout;
let inUseShip = null;
let currLength;

export function queueShip(ship) {
  inUseShip = ship;
}

export function queueLength(length) {
  currLength = length;
}

export function deleteQueuedShip() {
  inUseShip.remove();
}

export function renderTurn(player) {
  const opponent = controller.players.find((other) => other !== player);
  render(player, opponent);
}

export function renderCurrentTurn() {
  renderTurn(controller.currentPlayer);
}

export function canPlayerStart() {
  if (controller.currentPlayer.gameboard.areAllShipsPlaced()) {
    document.querySelector(".start-game-btn").disabled = false;
  }
}

export function placeShip(ship, start, orientation) {
  const placed = controller.currentPlayer.gameboard.placeShip(
    ship,
    start,
    orientation,
  );
  document.querySelector("main").innerHTML = "";
  document
    .querySelector("main")
    .append(renderBoardWithPlacement(controller.currentPlayer));
  return placed;
}

export function togglePassingTurn(bool) {
  isPassingTurn = bool;
}

export function prepareSP(name) {
  clearTimeout(passTurnTimeout);
  isPassingTurn = false;
  const human = new Player(name);
  const CPU = new Player("Computer", true);
  controller = new GameController(human, CPU);
  renderShipsOnDrawer(controller.currentPlayer);
  document.querySelector("main").innerHTML = "";
  document
    .querySelector("main")
    .append(renderBoardWithPlacement(controller.currentPlayer));
  randomlyPlaceShips(CPU);
}

export function resetOrientation() {
  controller.orientation = "horizontal";
}

export function toggleOrientation() {
  const orientation = getController().orientation;
  if (orientation === "vertical") {
    controller.orientation = "horizontal";
  } else {
    controller.orientation = "vertical";
  }
}

export function prepareMP(name1, name2) {
  clearTimeout(passTurnTimeout);
  isPassingTurn = false;
  const p1 = new Player(name1);
  const p2 = new Player(name2);
  controller = new GameController(p1, p2);
  renderShipsOnDrawer(controller.currentPlayer);
  document.querySelector("main").innerHTML = "";
  document
    .querySelector("main")
    .append(renderBoardWithPlacement(controller.currentPlayer));
}

export function getController() {
  return controller;
}

function randomlyPlaceShips(cpu) {
  const ships = [2, 3, 3, 4, 5];
  ships.forEach((length) => {
    const ship = new Ship(length);
    let placed = false;
    while (!placed) {
      const x = Math.floor(Math.random() * 10);
      const y = Math.floor(Math.random() * 10);
      const orientation = Math.random() < 0.5 ? "vertical" : "horizontal";
      const hasPlaced = cpu.gameboard.placeShip(ship, [x, y], orientation);
      if (hasPlaced) {
        placed = true;
      }
    }
  });
}

export function startSingleplayer() {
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

export function makeCPUMove() {
  const human = controller.players.find(
    (other) => other !== controller.currentPlayer,
  );
  let valid = false;

  if (controller.cpuQueuedMoves.length > 0) {
    const coordinate = controller.cpuQueuedMoves.shift();
    controller.playTurn([coordinate[0], coordinate[1]]);
    if (human.gameboard.attacks[coordinate[0]][coordinate[1]] === "hit") {
      const ship = human.gameboard.board[coordinate[0]][coordinate[1]];
      if (ship.isSunk()) {
        controller.cpuQueuedMoves = [];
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
    if (controller.cpuQueuedMoves.some(([qx, qy]) => qx === nx && qy === ny)) {
      return;
    }
    controller.cpuQueuedMoves.push([nx, ny]);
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

export function getPassingTurn() {
  return isPassingTurn;
}

export function clearTurn() {
  clearTimeout(passTurnTimeout);
  passTurnTimeout = null;
}

export function updateTurn(turnParams) {
  passTurnTimeout = turnParams;
}

export function getCurrLength() {
  return currLength;
}

export function updateLength(length) {
  currLength = length;
}

export function resetGame() {
  clearTurn();
  currLength = null;
  controller = null;
  inUseShip = null;
}

export function resetPlacements() {
  controller.currentPlayer.gameboard.ships = [];
  controller.currentPlayer.gameboard.board = Array.from({ length: 10 }, () =>
    new Array(10).fill(null),
  );
  document.querySelector(selectorsMap.main).replaceChildren();
  document
    .querySelector("main")
    .append(renderBoardWithPlacement(controller.currentPlayer));
  renderShipsOnDrawer(controller.currentPlayer);
}

export function insertShip(e, orientation) {
  const x = Number(e.target.dataset.row);
  const y = Number(e.target.dataset.col);
  const shipData = JSON.parse(e.dataTransfer.getData("application/json"));
  const ship = new Ship(shipData.length, shipData.color);
  const placed = placeShip(ship, [x, y], orientation);
  e.dataTransfer.clearData();
  if (placed) deleteQueuedShip();
  queueShip(null);
  canPlayerStart();
}

export function getOpponent() {
  return (opponent = controller.players.find(
    (other) => other !== controller.currentPlayer,
  ));
}

export function toggleCurrentPlayer() {
  controller.currentPlayer = getOpponent();
}
