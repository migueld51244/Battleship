export class GameController {
  constructor(p1, p2) {
    this.players = [p1, p2];
    this.currentPlayer = Math.random() < 0.5 ? p1 : p2;
  }
}
