import "./style.css";
import {
  startSingleplayer,
  startMultiplayer,
  prepareSP,
  placeShip,
  canPlayerStart,
  prepareMP,
  getController,
  renderTurn,
} from "./modules/gameDriver.js";
import {
  renderShipsOnDrawer,
  clearPreview,
  render,
  renderBoardWithPlacement,
} from "./modules/render.js";
import { Ship } from "./modules/ship.js";

let orientation = "horizontal";
let currLength;

let inUseShip;

const singlePlayerBtn = document.getElementById("sp-game-btn");
const multiPlayerBtn = document.getElementById("mp-game-btn");
const main = document.querySelector("main");

singlePlayerBtn.addEventListener("click", () => {
  multiPlayerBtn.disabled = false;
  const form = document.createElement("form");
  form.id = "start-game-form";
  const start = document.createElement("button");
  start.textContent = "Start game!";
  start.classList.add("init-game-sp");

  const playerArea = document.createElement("div");
  const playerLabel = document.createElement("label");
  const playerName = document.createElement("input");
  playerName.setAttribute("autocomplete", "off");
  playerName.id = "p-name-input";
  playerLabel.textContent = "Enter player name:";
  playerArea.append(playerLabel, playerName);
  form.append(playerArea, start);

  main.replaceChildren();
  main.append(form);
  singlePlayerBtn.disabled = true;
});

multiPlayerBtn.addEventListener("click", () => {
  singlePlayerBtn.disabled = false;
  const form = document.createElement("form");
  form.id = "start-game-form";
  const start = document.createElement("button");
  start.textContent = "Start game!";
  start.classList.add("init-game-mp");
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
  main.replaceChildren();
  main.append(form);
  multiPlayerBtn.disabled = true;
});

document.body.addEventListener("click", (e) => {
  if (e.target.matches(".init-game-sp")) {
    e.preventDefault();
    const pName = document.getElementById("p-name-input").value;
    document.querySelector("form").remove();
    prepareSP(pName);
  }
});

document.body.addEventListener("click", (e) => {
  if (e.target.matches(".init-game-mp")) {
    e.preventDefault();
    const p1Name = document.getElementById("p1-name-input").value;
    const p2Name = document.getElementById("p2-name-input").value;
    document.querySelector("form").remove();
    prepareMP(p1Name, p2Name);
  }
});

const drawer = document.querySelector(".drawer");
const toggleBtn = document.getElementById("drawer-toggle");

toggleBtn.addEventListener("click", () => {
  drawer.classList.toggle("collapsed");
  const isCollapsed = drawer.classList.contains("collapsed");
  toggleBtn.textContent = isCollapsed ? "▲ Show" : "▼ Hide";
});

renderShipsOnDrawer();

document.getElementById("rotate-btn").addEventListener("click", () => {
  document
    .querySelectorAll(".ship-preview")
    .forEach((ship) => ship.classList.toggle("rotate"));
  if (orientation === "vertical") {
    orientation = "horizontal";
  } else {
    orientation = "vertical";
  }
});

document.querySelector(".drawer-content").addEventListener("change", (e) => {
  if (e.target.matches("#color-btn")) {
    e.target.closest(".ship-preview").dataset.color = e.target.value;
  }
});

document.querySelector(".drawer-content").addEventListener("dragstart", (e) => {
  const shipPreview = e.target.closest(".ship-preview");
  if (!shipPreview) return;
  inUseShip = shipPreview;
  const length = Number(shipPreview.dataset.length);
  const color = shipPreview.dataset.color;
  const shipData = { color, length };
  e.dataTransfer.setData("application/json", JSON.stringify(shipData));
  currLength = length;
});

const squares = document.querySelectorAll(".gameboard-square");

document.querySelector("main").addEventListener("dragover", (e) => {
  if (e.target.matches(".gameboard-square")) {
    e.preventDefault();
    const humanGameboard = document.querySelector("article.gameboard");
    const x = Number(e.target.dataset.row);
    const y = Number(e.target.dataset.col);
    for (let i = 0; i < currLength; i++) {
      const px = orientation === "horizontal" ? x : x + i;
      const py = orientation === "horizontal" ? y + i : y;
      if (px < 10 && py < 10) {
        const square = humanGameboard.children[px].children[py];
        square.classList.add("preview");
      }
    }
  }
});

document.querySelector("main").addEventListener("dragleave", (e) => {
  if (e.target.matches(".gameboard-square")) {
    clearPreview();
  }
});

document.querySelector("main").addEventListener("drop", (e) => {
  if (e.target.matches(".gameboard-square")) {
    e.preventDefault();
    const x = Number(e.target.dataset.row);
    const y = Number(e.target.dataset.col);
    const shipData = JSON.parse(e.dataTransfer.getData("application/json"));
    const ship = new Ship(shipData.length, shipData.color);
    const placed = placeShip(ship, [x, y], orientation);
    e.dataTransfer.clearData();
    if (placed) inUseShip.remove();
    inUseShip = null;
    canPlayerStart();
  }
});

document.querySelector("main").addEventListener("click", (e) => {
  if (e.target.matches("#proceed-game")) {
    const controller = getController();
    const opponent = controller.players.find(
      (other) => other !== controller.currentPlayer,
    );

    if (controller.isOpponentCPU) {
      if (controller.currentPlayer.gameboard.areAllShipsPlaced()) {
        renderTurn(controller.currentPlayer);
        return;
      }
    }

    if (controller.allPlayersPlacedShips()) {
      renderTurn(controller.currentPlayer);
      return;
    }
    controller.currentPlayer = opponent;
    main.replaceChildren(renderBoardWithPlacement(opponent));
    renderShipsOnDrawer(controller.currentPlayer);
  }
});
