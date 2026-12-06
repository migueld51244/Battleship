import "./style.css";
import { startMultiplayer } from "./modules/gameDriver.js";


const multiPlayerBtn = document.getElementById("mp-game-btn");

multiPlayerBtn.addEventListener("click", () => {
  const form = document.createElement("form");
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
  p1Area.append(p1Label, p1Name);
  p2Area.append(p2Label, p2Name);
  form.append(p1Area, p2Area, start);
  document.body.append(form);
  multiPlayerBtn.disabled = true;
});

document.body.addEventListener("click", (e) => {
  if (e.target.matches(".init-game-mp")) {
    e.preventDefault();
    const p1Name = document.getElementById("p1-name-input").value;
    const p2Name = document.getElementById("p2-name-input").value;
    document.querySelector('form').remove()
    startMultiplayer(p1Name, p2Name);
  }
});
