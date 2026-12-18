import { resetOrientation } from "./gameDriver.js";

export const selectorsMap = {
  main: "main",
  footer: "footer",
  currentPlayerP: ".curr-p-name",
  singlePlayerBtn: "#sp-game-btn",
  multiPlayerBtn: "#mp-game-btn",
  initGameSPBtn: "#init-game-sp",
  initGameMPBtn: "#init-game-mp",
  drawer: ".drawer",
  toggleDrawerBtn: "#drawer-toggle",
  rotateShipsBtn: "#rotate-btn",
  drawerContent: ".drawer-content",
  colorBtn: "#color-btn",
  gameboardSquare: ".gameboard-square",
  attackSquare: ".attacks-square",
  proceedGameBtn: "#proceed-game",
};

export function render(player, adversary) {
  const main = document.querySelector("main");
  const p = document.createElement("p");
  p.classList.add("curr-p-name");
  p.textContent = `Current Player: ${player.name}`;
  const playerBoard = document.createElement("div");
  playerBoard.classList.add("player-board");
  main.replaceChildren();
  const board = renderBoard(player);
  const attacks = renderAttack(adversary || player);
  playerBoard.append(board, attacks);
  main.append(p, playerBoard);
}

export function renderBoardWithPlacement(player, cpu = false) {
  const board = renderBoard(player);
  const boardWrapper = document.createElement("div");
  const boardName = document.createElement("p");
  boardName.classList.add("curr-p-name");
  boardName.textContent = `${player.name}'s board`;
  boardWrapper.classList.add("board-wrapper");
  const resetPlacementBtn = document.createElement("button");
  resetPlacementBtn.textContent = "Reset placements";
  const proceedBtn = document.createElement("button");
  proceedBtn.textContent = "Proceed";
  proceedBtn.setAttribute("disabled", "true");
  proceedBtn.id = "proceed-game";
  proceedBtn.classList.add("start-game-btn");
  boardWrapper.append(boardName, board, resetPlacementBtn, proceedBtn);
  return boardWrapper;
}

export function renderShipsOnDrawer(currentPlayer) {
  resetOrientation();
  document.querySelector(".drawer-content").innerHTML = "";
  const rotateBtn = document.createElement("button");
  rotateBtn.setAttribute("type", "button");
  rotateBtn.textContent = "rotate";
  rotateBtn.id = "rotate-btn";
  const shipsLengths = [2, 3, 3, 4, 5];
  const ships = document.createElement("div");
  ships.classList.add("ships-wrapper");

  shipsLengths.forEach((length) => {
    const ship = document.createElement("div");
    const half = Math.round(length / 2);
    ship.setAttribute("draggable", "true");
    ship.classList.add("ship-preview");
    ship.dataset.length = length;
    ship.dataset.orientation = "horizontal";
    for (let i = 0; i < length; i++) {
      const square = document.createElement("div");
      if (i === half) {
        const colorBtn = document.createElement("input");
        colorBtn.id = "color-btn";
        colorBtn.type = "color";
        colorBtn.textContent = "color";
        square.append(colorBtn);
      }
      square.classList.add("ship-preview-square");
      ship.append(square);
    }
    ships.append(ship);
  });

  document.querySelector(".drawer-content").append(rotateBtn, ships);
}

export function renderBoard(player) {
  const gameboard = document.createElement("article");
  gameboard.classList.add("gameboard");
  for (let i = 0; i < 10; i++) {
    const col = document.createElement("div");
    col.classList.add("gameboard-row");
    for (let j = 0; j < 10; j++) {
      const square = document.createElement("div");
      square.classList.add("gameboard-square");
      square.dataset.row = i;
      square.dataset.col = j;
      if (!player.gameboard.board[i][j]) {
        square.classList.add("empty-board");
      } else {
        square.style.backgroundColor = player.gameboard.board[i][j].color;
      }
      if (player.gameboard.attacks[i][j] === "hit") {
        square.textContent = "X";
        square.style.color = "red";
      } else if (player.gameboard.attacks[i][j] === "miss") {
        square.style.backgroundColor = "lightblue";
      }
      col.append(square);
    }
    gameboard.append(col);
  }
  return gameboard;
}

export function renderAttack(player) {
  const attacks = document.createElement("article");
  attacks.classList.add("attacks");
  for (let i = 0; i < 10; i++) {
    const col = document.createElement("div");
    col.classList.add(`attacks-row`);
    for (let j = 0; j < 10; j++) {
      const square = document.createElement("div");
      square.dataset.row = i;
      square.dataset.col = j;
      square.classList.add(`attacks-square`);
      if (!player.gameboard.attacks[i][j]) {
        square.style.backgroundColor = "white";
      } else if (player.gameboard.attacks[i][j] === "hit") {
        square.style.backgroundColor = "red";
      } else {
        square.style.backgroundColor = "blue";
      }
      col.append(square);
    }
    attacks.append(col);
  }
  return attacks;
}

export function clearPreview() {
  document.querySelectorAll(".gameboard-square").forEach((square) => {
    square.classList.remove("preview");
  });
}
