export class GameController {
  constructor(p1, p2) {
    this.players = [p1, p2];
    this.currentPlayer = Math.random() < 0.5 ? p1 : p2;
  }
  playTurn(coordinate) {
    const adversary = this.players.find(
      (player) => player !== this.currentPlayer,
    );
    try {
      const move = this.currentPlayer.attack(adversary.gameboard, coordinate);
      this.currentPlayer = adversary;
      return true;
    } catch (err) {
      return false;
    }
  }
}
