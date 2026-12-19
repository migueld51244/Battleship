import { resetOrientation } from "../gameDriver.js";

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
  resetGameBtn: "#reset-game-btn",
  resetPlacementsBtn: "#reset-placements",
  passGameBtn: "#pass-game-btn",
  endTurnBtn: "#end-turn-btn",
};

export function createSPForm() {
  document.querySelector(selectorsMap.singlePlayerBtn).disabled = true;
  const form = document.createElement("form");
  form.id = "start-game-form";
  const start = document.createElement("button");
  start.textContent = "Start game!";
  start.id = "init-game-sp";

  const playerArea = document.createElement("div");
  const playerLabel = document.createElement("label");
  const playerName = document.createElement("input");
  playerName.setAttribute("autocomplete", "off");
  playerName.id = "p-name-input";
  playerLabel.textContent = "Enter player name:";
  playerArea.append(playerLabel, playerName);
  form.append(playerArea, start);

  document.querySelector(selectorsMap.main).replaceChildren();
  document.querySelector(selectorsMap.main).append(form);
  document.querySelector(selectorsMap.multiPlayerBtn).disabled = false;
}

export function createMPForm() {
  document.querySelector(selectorsMap.multiPlayerBtn).disabled = true;
  document.querySelector(selectorsMap.singlePlayerBtn).disabled = false;
  const form = document.createElement("form");
  form.id = "start-game-form";
  const start = document.createElement("button");
  start.textContent = "Start game!";
  start.id = "init-game-mp";
  const p1Area = document.createElement("div");
  const p2Area = document.createElement("div");
  const p1Name = document.createElement("input");
  const p2Name = document.createElement("input");
  p1Name.id = "p1-name-input";
  p2Name.id = "p2-name-input";
  const p1Label = document.createElement("label");
  const p2Label = document.createElement("label");
  p1Label.textContent = "Enter player 1 name:";
  p2Label.textContent = "Enter player 2 name:";
  p1Name.setAttribute("autocomplete", "off");
  p2Name.setAttribute("autocomplete", "off");
  p1Area.append(p1Label, p1Name);
  p2Area.append(p2Label, p2Name);
  form.append(p1Area, p2Area, start);
  document.querySelector(selectorsMap.main).replaceChildren();
  document.querySelector(selectorsMap.main).append(form);
}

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
  if (!adversary.cpu) {
    const controlsWrapper = document.createElement("div");
    controlsWrapper.classList.add('game-controls')
    const endTurn = document.createElement("button");
    endTurn.id = "end-turn-btn";
    endTurn.textContent = "End Turn";
    endTurn.disabled = true;
    controlsWrapper.append(endTurn);
    main.append(controlsWrapper);
  }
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
  resetPlacementBtn.id = "reset-placements";
  const proceedBtn = document.createElement("button");
  proceedBtn.textContent = "Proceed";
  proceedBtn.setAttribute("disabled", "true");
  proceedBtn.id = "proceed-game";
  proceedBtn.classList.add("start-game-btn");
  const buttonsWrapper = document.createElement("div");
  buttonsWrapper.classList.add("game-controls");
  buttonsWrapper.append(resetPlacementBtn, proceedBtn);
  boardWrapper.append(boardName, board, buttonsWrapper);
  return boardWrapper;
}

export function renderShipsOnDrawer(currentPlayer) {
  resetOrientation();
  document.querySelector(".drawer-content").innerHTML = "";
  const rotateBtn = document.createElement("button");
  rotateBtn.setAttribute("type", "button");
  rotateBtn.textContent = "Rotate ships";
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
        square.style.borderColor = player.gameboard.board[i][j].color;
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

export function closeDrawer() {
  document.querySelector(selectorsMap.footer).classList.add("collapsed");
}

export function clearGameUI() {
  document.querySelector(selectorsMap.main).replaceChildren();
  document.querySelector(selectorsMap.singlePlayerBtn).disabled = false;
  document.querySelector(selectorsMap.multiPlayerBtn).disabled = false;
  document.querySelector(selectorsMap.drawerContent).replaceChildren();
}

export function renderPassScreen() {
  const screenBg = document.createElement("div");
  const passBtn = document.createElement("button");
  const passContainer = document.createElement("div");
  const passMessage = document.createElement("p");
  passContainer.classList.add("pass-container");
  passContainer.append(passMessage, passBtn);
  screenBg.classList.add("pass-screen-wrapper");
  passMessage.textContent = "Hand the device to the next player";
  passMessage.classList.add("pass-message");
  passBtn.id = "pass-game-btn";
  passBtn.textContent = "Proceed";
  screenBg.append(passContainer);
  document.body.append(screenBg);
}

export function removePassScreen() {
  document.querySelector(".pass-screen-wrapper").remove();
}

export function toggleDrawer() {
  document.querySelector(selectorsMap.drawer).classList.toggle("collapsed");
  const isCollapsed = document
    .querySelector(selectorsMap.drawer)
    .classList.contains("collapsed");
  document.querySelector(selectorsMap.toggleDrawerBtn).textContent = isCollapsed
    ? "▲ Show"
    : "▼ Hide";
}

export function rotateShipsOnDrawer() {
  document
    .querySelectorAll(".ship-preview")
    .forEach((ship) => ship.classList.toggle("rotate"));
}

export function repaintShip(event) {
  const ship = event.target.closest(".ship-preview");
  ship.dataset.color = event.target.value;
  ship.style.backgroundColor = event.target.value;
}

export function displayShipPreview(orientation, length, e) {
  const humanGameboard = document.querySelector("article.gameboard");
  const x = Number(e.target.dataset.row);
  const y = Number(e.target.dataset.col);
  for (let i = 0; i < length; i++) {
    const px = orientation === "horizontal" ? x : x + i;
    const py = orientation === "horizontal" ? y + i : y;
    if (px < 10 && py < 10) {
      const square = humanGameboard.children[px].children[py];
      square.classList.add("preview");
    }
  }
}
