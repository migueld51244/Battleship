# Missile Lock

<div align="center">
  <img src="./preview.png" alt="Missile Lock Battleship game preview" width="900">

  **A browser-based Battleship game with local multiplayer, a smart computer opponent, and customizable ships.**

  [Features](#features) • [How to Play](#how-to-play) • [Getting Started](#getting-started) • [Technologies](#technologies) • [Project Structure](#project-structure)
</div>

## Overview

**Missile Lock** is a modern implementation of the classic Battleship board game built with vanilla JavaScript. Choose between a match against the computer or pass-and-play with a friend, place a fleet on a 10 × 10 grid, and take turns hunting for every enemy ship.

The game includes manual ship placement, horizontal and vertical orientation controls, ship color customization, move tracking, pass screens for local multiplayer, and automatic win detection.

## Preview

![Missile Lock in-game preview](./preview.png)

## Features

- **Single-player mode** against a computer opponent
- **Two-player pass-and-play** mode for the same device
- **Interactive 10 × 10 grids** for placement and attacks
- **Drag-and-drop ship placement**
- **Horizontal and vertical ship rotation**
- **Custom ship colors**
- **Automatic random placement** for the computer fleet
- **Hit, miss, and sunk-ship detection**
- **Pass screen** so local players cannot see each other's boards
- **Reset controls** for the fleet and the entire match
- **Responsive visual interface** with a compact ships drawer
- **Unit tests** for ships, boards, players, and game flow

## How to Play

### 1. Select a mode

Choose **Single Player (vs Computer)** or **2 Player (pass and play)** from the control panel.

Enter one player name for single-player mode, or names for both players in multiplayer mode.

### 2. Place your fleet

Drag the following ships onto your board:

| Ship | Length |
| --- | ---: |
| Destroyer | 2 |
| Cruiser | 3 |
| Submarine | 3 |
| Battleship | 4 |
| Carrier | 5 |

Use **Rotate ships** to switch between horizontal and vertical placement. You can also select a color for a ship before placing it. Ships cannot overlap or extend outside the grid.

After all five ships are placed, select **Proceed**.

### 3. Attack

Select a square on the opponent's target grid:

- **Red** marks a hit
- **Blue** marks a miss
- **X** marks a hit on the player's own board

Players alternate turns. In multiplayer mode, the pass screen protects each player's placement and target information.

### 4. Win the game

The first player to sink all five enemy ships wins the match.

Use **Reset Game** at any time to clear the match and return to mode selection.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm

### Installation

```bash
git clone https://github.com/migueld51244/Battleship.git
cd Battleship
npm install
```

### Development Server

```bash
npx webpack serve --open
```

Webpack will serve the game locally and open it in your default browser.

### Production Build

```bash
npx webpack --mode production
```

The optimized build is written to the `dist/` directory.

### Run Tests

```bash
npm test
```

To run the tests once without Jest watch mode:

```bash
npm test -- --runInBand
```

## Technologies

- JavaScript modules
- HTML5 Drag and Drop API
- CSS
- Webpack 5
- Jest
- Babel

## Project Structure

```text
Battleship/
├── src/
│   ├── assets/
│   │   └── images/
│   ├── modules/
│   │   ├── instances/
│   │   │   ├── ship.js
│   │   │   ├── player.js
│   │   │   ├── gameboard.js
│   │   │   └── gamecontroller.js
│   │   ├── ui/
│   │   │   ├── render.js
│   │   │   └── listeners.js
│   │   └── gameDriver.js
│   ├── index.js
│   ├── style.css
│   └── template.html
├── tests/
├── preview.png
├── webpack.config.js
└── package.json
```

## Core Classes

- **`Ship`** tracks a ship's length, damage, custom color, and sunk state.
- **`Gameboard`** manages placement, attacks, grid boundaries, and sunk ships.
- **`Player`** stores player information and performs attacks.
- **`GameController`** coordinates turns, game mode, victory, and the computer opponent.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/my-feature
   ```

3. Make your changes and run the test suite.
4. Commit the changes and open a pull request.

## License

This project is published under the ISC license.
