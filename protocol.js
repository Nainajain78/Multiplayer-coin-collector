
// Shared constants and message types
export const MSG = {
  // Client → Server
  INPUT: 'input',        // {id, input: {up,down,left,right}}
  JOIN: 'join',          // {name}

  // Server → Client
  STATE: 'state',        // Full game state (authoritative)
  WELCOME: 'welcome',    // {id, players, coins}
  SCORE: 'score',        // {playerId, score}
  COIN_SPAWN: 'coin',    // {id, x, y}
  COIN_REMOVE: 'coinrm'  // {id}
};

export const PLAYER_SPEED = 150;
export const PLAYER_RADIUS = 20;
export const COIN_RADIUS = 15;
export const WORLD_WIDTH = 800;
export const WORLD_HEIGHT = 600;
export const COIN_SPAWN_INTERVAL = 3000;
