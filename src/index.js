import "./style.css";
import {
  startSingleplayer,
  startMultiplayer,
  prepareSP,
} from "./modules/gameDriver.js";
import { renderShipsOnDrawer } from "./modules/render.js";
import { Ship } from "./modules/ship.js";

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
    startMultiplayer(p1Name, p2Name);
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
});

const colorBtns = document.querySelectorAll("#color-btn");

colorBtns.forEach((btn) => {
  btn.addEventListener("change", () => {
    const ship = btn.closest("div.ship-preview");
    ship.dataset.color = btn.value;
  });
});

document.querySelectorAll(".ship-preview").forEach((shipPreview) => {
  shipPreview.addEventListener("dragstart", (e) => {
    const length = Number(shipPreview.dataset.length);
    const color = shipPreview.dataset.color;
    const ship = new Ship(length, color);
  });
});

document.querySelectorAll(".gameboard-square").forEach((square) => {});
