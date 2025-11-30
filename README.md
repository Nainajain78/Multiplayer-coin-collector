# Multiplayer Coin Collector - Associate Game Developer Test

Fully authoritative server, client prediction-free interpolation, 200ms simulated latency, secure scoring.

## Features
- Authoritative server (Node.js + WebSockets)
- Client sends only input
- Server validates coin pickup by proximity
- Entity interpolation (smooth movement despite 200ms RTT)
- Artificial 200ms latency on both send/receive
- Clean, modular code

## How to Run

### 1. Start Server
```bash
cd server
npm install
npm start
