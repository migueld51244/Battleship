export class GameController {
  constructor(p1, p2) {
    this.players = [p1, p2];
    this.currentPlayer = Math.random() < 0.5 ? p1 : p2;
    this.winner = null;
    this.gameOver = false;
  }
  playTurn(coordinate) {
    if (this.gameOver) return false;

    const adversary = this.players.find(
      (player) => player !== this.currentPlayer,
    );
    try {
      const move = this.currentPlayer.attack(adversary.gameboard, coordinate);
      if (!move) return false;

      // Detect winner
      if (
        adversary.gameboard.ships.length > 0 &&
        adversary.gameboard.areAllShipsSunk()
      ) {
        this.winner = this.currentPlayer;
        this.gameOver = true;
        return true;
      }

      this.currentPlayer = adversary;
      return true;
    } catch (err) {
      return false;
    }
  }
}
