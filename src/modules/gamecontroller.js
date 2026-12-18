export class GameController {
  constructor(p1, p2) {
    this.players = [p1, p2];
    const humans = this.players.filter((p) => !p.cpu);
    const pool = humans.length ? humans : this.players;
    this.currentPlayer = pool[Math.floor(Math.random() * pool.length)];
    this.winner = null;
    this.gameOver = false;
    this.isOpponentCPU = humans.length === 1 ? true : false;
    this.orientation = "horizontal";
    this.cpuQueuedMoves = [];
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
  allPlayersPlacedShips() {
    for (const player of this.players) {
      if (!player.gameboard.areAllShipsPlaced()) {
        return false;
      }
    }
    return true;
  }
}
