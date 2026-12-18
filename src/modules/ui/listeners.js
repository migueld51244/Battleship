import {
  clearTurn,
  getPassingTurn,
  queueLength,
  queueShip,
  updateTurn,
} from "../gameDriver.js";
import { selectorsMap } from "../render.js";

import {
  startSingleplayer,
  startMultiplayer,
  prepareSP,
  placeShip,
  canPlayerStart,
  prepareMP,
  getController,
  renderTurn,
  toggleOrientation,
} from "../gameDriver.js";
import {
  renderShipsOnDrawer,
  clearPreview,
  render,
  renderBoardWithPlacement,
} from "../render.js";
import { Ship } from "../ship.js";

document
  .querySelector(selectorsMap.singlePlayerBtn)
  .addEventListener("click", (e) => {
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

document
  .querySelector(selectorsMap.multiPlayerBtn)
  .addEventListener("click", (e) => {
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
  if (e.target.matches(selectorsMap.initGameSPBtn)) {
    e.preventDefault();
    const pName = document.getElementById("p-name-input").value;
    document.querySelector("form").remove();
    prepareSP(pName);
  }
});

document.body.addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.initGameMPBtn)) {
    e.preventDefault();
    const p1Name = document.getElementById("p1-name-input").value;
    const p2Name = document.getElementById("p2-name-input").value;
    document.querySelector("form").remove();
    prepareMP(p1Name, p2Name);
  }
});

document
  .querySelector(selectorsMap.toggleDrawerBtn)
  .addEventListener("click", () => {
    document.querySelector(selectorsMap.drawer).classList.toggle("collapsed");
    const isCollapsed = document
      .querySelector(selectorsMap.drawer)
      .classList.contains("collapsed");
    document.querySelector(selectorsMap.toggleDrawerBtn).textContent =
      isCollapsed ? "▲ Show" : "▼ Hide";
  });

document.querySelector(selectorsMap.footer).addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.rotateShipsBtn)) {
    document
      .querySelectorAll(".ship-preview")
      .forEach((ship) => ship.classList.toggle("rotate"));
    toggleOrientation();
  }
});

document
  .querySelector(selectorsMap.drawerContent)
  .addEventListener("change", (e) => {
    if (e.target.matches(selectorsMap.colorBtn)) {
      e.target.closest(".ship-preview").dataset.color = e.target.value;
    }
  });

document
  .querySelector(selectorsMap.drawerContent)
  .addEventListener("dragstart", (e) => {
    const shipPreview = e.target.closest(".ship-preview");
    if (!shipPreview) return;
    queueShip(shipPreview);
    const length = Number(shipPreview.dataset.length);
    const color = shipPreview.dataset.color;
    const shipData = { color, length };
    e.dataTransfer.setData("application/json", JSON.stringify(shipData));
    queueLength(length);
  });

document.querySelector(selectorsMap.main).addEventListener("dragover", (e) => {
  if (e.target.matches(selectorsMap.gameboardSquare)) {
    const orientation = getController().orientation;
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

document.querySelector(selectorsMap.main).addEventListener("dragleave", (e) => {
  if (e.target.matches(selectorsMap.gameboardSquare)) {
    clearPreview();
  }
});

document.querySelector(selectorsMap.main).addEventListener("drop", (e) => {
  if (e.target.matches(selectorsMap.gameboardSquare)) {
    const orientation = getController().orientation;
    e.preventDefault();
    const x = Number(e.target.dataset.row);
    const y = Number(e.target.dataset.col);
    const shipData = JSON.parse(e.dataTransfer.getData("application/json"));
    const ship = new Ship(shipData.length, shipData.color);
    const placed = placeShip(ship, [x, y], orientation);
    e.dataTransfer.clearData();
    if (placed) inUseShip.remove();
    queueShip(null);
    canPlayerStart();
  }
});

document.querySelector(selectorsMap.main).addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.proceedGameBtn)) {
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

document.querySelector(selectorsMap.main).addEventListener("click", (e) => {
  const isPassingTurn = getPassingTurn();
  const controller = getController();
  if (!isPassingTurn && e.target.matches(selectorsMap.attackSquare)) {
    const x = e.target.dataset.row;
    const y = e.target.dataset.col;
    const coordinate = [Number(x), Number(y)];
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
      const turnParams = setTimeout(() => {
        isPassingTurn = false;
        renderCurrentTurn();
      }, 1000);
      updateTurn(turnParams);
    } else return;
    if (controller.isOpponentCPU) {
      makeCPUMove();
      if (controller.gameOver) {
        clearTurn();
        const human = controller.players.find(
          (player) => player !== controller.currentPlayer,
        );
        renderTurn(human);
        document.querySelector(".curr-p-name").textContent =
          `${controller.winner.name} Won!`;
      } else {
        const turnParams = setTimeout(() => {
          isPassingTurn = false;
          renderCurrentTurn();
        }, 1000);
        updateTurn(turnParams);
      }
    }
  }
});
