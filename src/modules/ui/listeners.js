import {
  clearTurn,
  getCurrLength,
  getOpponent,
  getPassingTurn,
  insertShip,
  queueLength,
  queueShip,
  resetGame,
  resetPlacements,
  toggleCurrentPlayer,
  togglePassingTurn,
  updateTurn,
} from "../gameDriver.js";
import {
  clearGameUI,
  closeDrawer,
  createMPForm,
  createSPForm,
  displayShipPreview,
  removePassScreen,
  renderPassScreen,
  repaintShip,
  rotateShipsOnDrawer,
  selectorsMap,
  toggleDrawer,
} from "./render.js";

import {
  prepareSP,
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
  renderBoardWithPlacement,
} from "./render.js";

document
  .querySelector(selectorsMap.singlePlayerBtn)
  .addEventListener("click", (e) => {
    createSPForm();
  });

document
  .querySelector(selectorsMap.multiPlayerBtn)
  .addEventListener("click", (e) => {
    createMPForm();
  });

document.body.addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.initGameSPBtn)) {
    e.preventDefault();
    resetGame();
    const pName = document.getElementById("p-name-input").value;
    if (!pName) {
      alert("Please fill out player name!");
      return;
    }
    document.querySelector("form").remove();
    prepareSP(pName);
  }
});

document.body.addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.initGameMPBtn)) {
    e.preventDefault();
    resetGame();
    const p1Name = document.getElementById("p1-name-input").value;
    const p2Name = document.getElementById("p2-name-input").value;
    if (!p1Name || !p2Name) {
      alert("Please fill out player names!");
      return;
    }
    document.querySelector("form").remove();
    prepareMP(p1Name, p2Name);
  }
});

document
  .querySelector(selectorsMap.toggleDrawerBtn)
  .addEventListener("click", () => {
    toggleDrawer();
  });

document.querySelector(selectorsMap.footer).addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.rotateShipsBtn)) {
    toggleOrientation();
    rotateShipsOnDrawer();
  }
});

document
  .querySelector(selectorsMap.drawerContent)
  .addEventListener("input", (e) => {
    if (e.target.matches(selectorsMap.colorBtn)) {
      repaintShip(e);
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
    e.preventDefault();
    const orientation = getController().orientation;
    const targetLength = getCurrLength();
    displayShipPreview(orientation, targetLength, e);
  }
});

document.querySelector(selectorsMap.main).addEventListener("dragleave", (e) => {
  if (e.target.matches(selectorsMap.gameboardSquare)) {
    clearPreview();
  }
});

document.querySelector(selectorsMap.main).addEventListener("drop", (e) => {
  if (e.target.matches(selectorsMap.gameboardSquare)) {
    e.preventDefault();
    const orientation = getController().orientation;
    insertShip(e, orientation);
  }
});

document.querySelector(selectorsMap.main).addEventListener("click", (e) => {
  if (e.target.matches(selectorsMap.proceedGameBtn)) {
    const controller = getController();
    const opponent = getOpponent();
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
    toggleCurrentPlayer();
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
