import { Gameboard } from "./gameboard.js";

export class Player {
  constructor(name, cpu = false) {
    if (typeof name !== "string" || name.length <= 0) {
      throw new Error("Invalid name");
    }
    this.name = name;
    this.gameboard = new Gameboard();
    this.cpu = cpu;
  }

  attack(board, coordinate) {
    return board.receiveAttack(coordinate);
  }
}
