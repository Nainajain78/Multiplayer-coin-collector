import { WebSocketServer } from 'ws';
import { MSG, PLAYER_SPEED, PLAYER_RADIUS, COIN_RADIUS, WORLD_WIDTH, WORLD_HEIGHT, COIN_SPAWN_INTERVAL } from '../shared/protocol.js';
import { v4 as uuidv4 } from 'uuid';

const wss = new WebSocketServer({ port: 8080 });
console.log('Server running on ws://localhost:8080');

const clients = new Map();     // id → {ws, player}
const players = new Map();     // id → {x, y, score, name}
const coins = new Map();       // id → {x, y}
let nextCoinTime = 0;

function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const client of clients.values()) {
    if (client.ws.readyState === client.ws.OPEN) {
      client.ws.send(data);
    }
  }
}

function spawnCoin() {
  const id = uuidv4();
  const coin = {
    id,
    x: COIN_RADIUS + Math.random() * (WORLD_WIDTH - 2 * COIN_RADIUS),
    y: COIN_RADIUS + Math.random() * (WORLD_HEIGHT - 2 * COIN_RADIUS)
  };
  coins.set(id, coin);
  broadcast({ type: MSG.COIN_SPAWN, ...coin });
}

function checkCoinCollisions() {
  for (const [playerId, player] of players) {
    for (const [coinId, coin] of coins) {
      const dx = player.x - coin.x;
      const dy = player.y - coin.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < PLAYER_RADIUS + COIN_RADIUS) {
        coins.delete(coinId);
        player.score += 10;
        broadcast({ type: MSG.COIN_REMOVE, id: coinId });
        broadcast({ type: MSG.SCORE, playerId, score: player.score });
      }
    }
  }
}

function getGameState() {
  return {
    type: MSG.STATE,
    players: Object.fromEntries(players.entries()),
    coins: Object.fromEntries(coins.entries()),
    serverTime: Date.now()
  };
}

wss.on('connection', ws => {
  const id = uuidv4();
  const player = {
    x: WORLD_WIDTH / 2 + (Math.random() - 0.5) * 200,
    y: WORLD_HEIGHT / 2 + (Math.random() - 0.5) * 200,
    score: 0,
    name: `Player${clients.size + 1}`
  };

  players.set(id, player);
  clients.set(id, { ws, player });

  // Welcome new player
  ws.send(JSON.stringify({
    type: MSG.WELCOME,
    id,
    players: Object.fromEntries(players.entries()),
    coins: Object.fromEntries(coins.entries())
  }));

  // Tell others
  broadcast({ type: MSG.STATE, players: Object.fromEntries(players.entries()) });

  ws.on('message', data => {
    try {
      const msg = JSON.parse(data);
      if (msg.type === MSG.INPUT) {
        const input = msg.input;
        const p = players.get(id);
        if (!p) return;

        const dt = 1 / 60; // 60 FPS fixed timestep
        if (input.left) p.x -= PLAYER_SPEED * dt;
        if (input.right) p.x += PLAYER_SPEED * dt;
        if (input.up) p.y -= PLAYER_SPEED * dt;
        if (input.down) p.y += PLAYER_SPEED * dt;

        // Boundary clamp
        p.x = Math.max(PLAYER_RADIUS, Math.min(WORLD_WIDTH - PLAYER_RADIUS, p.x));
        p.y = Math.max(PLAYER_RADIUS, Math.min(WORLD_HEIGHT - PLAYER_RADIUS, p.y));
      }
    } catch (e) {}
  });

  ws.on('close', () => {
    clients.delete(id);
    players.delete(id);
    broadcast({ type: MSG.STATE, players: Object.fromEntries(players.entries()) });
  });
});

// Game loop
setInterval(() => {
  const now = Date.now();
  if (now > nextCoinTime) {
    spawnCoin();
    nextCoinTime = now + COIN_SPAWN_INTERVAL;
  }
  checkCoinCollisions();
  broadcast(getGameState());
}, 1000 / 60); // 60 Hz
