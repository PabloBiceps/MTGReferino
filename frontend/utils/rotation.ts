export const getRotationAngle = (playerIndex: number, totalPlayers: number): number => {
  switch (totalPlayers) {
    case 2:
      // Player 1: 0°, Player 2: 180°
      return playerIndex === 0 ? 0 : 180;
    case 3:
      // Player 1: 0°, Player 2: 90°, Player 3: -90°
      if (playerIndex === 0) return 0;
      return playerIndex === 1 ? 90 : -90;
    case 4:
      // Player 1: 0°, Player 2: 90°, Player 3: 180°, Player 4: -90°
      if (playerIndex === 0) return 90;
      if (playerIndex === 1) return -90;
      if (playerIndex === 2) return 90;
      return -90;
    default:
      return 0;
  }
};
