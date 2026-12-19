import {
  clearTurn,
  deleteQueuedShip,
  getCurrLength,
  getPassingTurn,
  queueLength,
  queueShip,
  resetGame,
  resetPlacements,
  togglePassingTurn,
  updateTurn,
} from "../gameDriver.js";
import {
  clearGameUI,
  closeDrawer,
  createMPForm,
  createSPForm,
  removePassScreen,
  renderPassScreen,
  selectorsMap,
} from "./render.js";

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
  makeCPUMove,
  renderCurrentTurn,
} from "../gameDriver.js";
import {
  renderShipsOnDrawer,
  clearPreview,
  render,
  renderBoardWithPlacement,
} from "./render.js";
import { Ship } from "../instances/ship.js";

document
  .querySelector(selectorsMap.singlePlayerBtn)
  .addEventListener("click", (e) => {
    e.target.disabled = false;
    createSPForm();
  });

document
  .querySelector(selectorsMap.multiPlayerBtn)
  .addEventListener("click", (e) => {
    createMPForm();
  });

document.body.addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.initGameSPBtn)) {
    resetGame();
    e.preventDefault();
    const pName = document.getElementById("p-name-input").value;
    if (!pName) {
      alert("Please fill out player names");
      return;
    }
    document.querySelector("form").remove();
    prepareSP(pName);
  }
});

document.body.addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.initGameMPBtn)) {
    resetGame();
    e.preventDefault();
    const p1Name = document.getElementById("p1-name-input").value;
    const p2Name = document.getElementById("p2-name-input").value;
    if (!p1Name || !p2Name) {
      alert("Please fill out player names");
      return;
    }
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
    for (let i = 0; i < getCurrLength(); i++) {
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
    if (placed) deleteQueuedShip();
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
    closeDrawer();

    if (controller.isOpponentCPU) {
      if (controller.currentPlayer.gameboard.areAllShipsPlaced()) {
        renderTurn(controller.currentPlayer);
        return;
      }
    }
    renderPassScreen();

    if (controller.allPlayersPlacedShips()) {
      renderTurn(controller.currentPlayer);
      return;
    }
    controller.currentPlayer = opponent;
    document
      .querySelector(selectorsMap.main)
      .replaceChildren(renderBoardWithPlacement(opponent));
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
      togglePassingTurn(true);
      renderTurn(attackingPlayer);
      if (!controller.isOpponentCPU)
        document.querySelector(selectorsMap.endTurnBtn).disabled = false;
      if (controller.gameOver) {
        document.querySelector(selectorsMap.endTurnBtn).disabled = true;
        document.querySelector(selectorsMap.showWinnerBoardBtn).disabled =
          false;
        document.querySelector(selectorsMap.showLoserBoardBtn).disabled = false;
        document.querySelector(".curr-p-name").textContent =
          `${controller.currentPlayer.name} Won!`;
        return;
      }
    } else return;
    if (controller.isOpponentCPU) {
      makeCPUMove();
      if (controller.gameOver) {
        document.querySelector(selectorsMap.showWinnerBoardBtn).disabled =
          false;
        document.querySelector(selectorsMap.showLoserBoardBtn).disabled = false;
        clearTurn();

        const human = controller.players.find(
          (player) => player !== controller.currentPlayer,
        );
        renderTurn(human);
        document.querySelector(".curr-p-name").textContent =
          `${controller.winner.name} Won!`;
      } else {
        const turnParams = setTimeout(() => {
          togglePassingTurn(false);
          renderCurrentTurn();
        }, 1000);
        updateTurn(turnParams);
      }
    }
  }
});

document
  .querySelector(selectorsMap.resetGameBtn)
  .addEventListener("click", () => {
    resetGame();
    clearGameUI();
  });

document.querySelector(selectorsMap.main).addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.resetPlacementsBtn)) {
    resetPlacements();
  }
});

document.body.addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.passGameBtn)) {
    const controller = getController();
    if (!controller.isOpponentCPU) {
      removePassScreen();
    }
  }
});

document.querySelector(selectorsMap.main).addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.endTurnBtn)) {
    renderPassScreen();
    const turnParams = setTimeout(() => {
      togglePassingTurn(false);
      renderCurrentTurn();
    }, 50);
    updateTurn(turnParams);
  }
});
