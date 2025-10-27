const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

require('dotenv').config() // Module for importing .env variables

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Initialize SQLite database
const db = new sqlite3.Database('./gridmaster.db', (err) => {
  if (err) {
    console.error('Database error:', err);
  } else {
    console.log('Connected to SQLite database');
    initDatabase();
  }
});

// Create tables if they don't exist
function initDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS games (
      code TEXT PRIMARY KEY,
      created_at INTEGER,
      grid_data TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS game_states (
      game_code TEXT PRIMARY KEY,
      claimed_tiles TEXT,
      team_scores TEXT,
      FOREIGN KEY (game_code) REFERENCES games(code)
    )
  `);
}

// Generate random 5-character game code
function generateGameCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Default grid template (7x7 = 49 tiles)
// Center tile (index 24) is locked and cannot be claimed
function createDefaultGrid() {
  const tiles = [
    // Row 1 (indices 0-6)
    { id: 0, name: "Defeat the Doom of Mokhaiotl at depth 8 or deeper", points: 1000, icon: "/icons/doom.png" },
    { id: 1, name: "Defeat Sol Heredit", points: 1000, icon: "/icons/sol.png" },
    { id: 2, name: "Fully Decorate a Magic Totem in the Auburn Valley", points: 350, icon: "/icons/fletch.png" },
    { id: 3, name: "Kill an Ogress", points: 100, icon: "/icons/ogress.png" },
    { id: 4, name: "Defeat Jal-Zek within the Inferno", points: 350, icon: "/icons/zek.png" },
    { id: 5, name: "Obtain a rare drop from Yama", points: 1000, icon: "/icons/yama.png" },
    { id: 6, name: "Obtain a rare drop from Chambers of Xeric", points: 1000, icon: "/icons/cox.png" },
    
    // Row 2 (indices 7-13)
    { id: 7, name: "Reach 2000 total level", points: 1000, icon: "/icons/skill.png" },
    { id: 8, name: "Open the Lunar Chest", points: 350, icon: "/icons/moons.png" },
    { id: 9, name: "Obtain a rare drop from The Hueycoatl", points: 350, icon: "/icons/huey.png" },
    { id: 10, name: "Reach 500 total level", points: 100, icon: "/icons/skill.png" },
    { id: 11, name: "Cooke a shark while wearing a Chef's hat", points: 350, icon: "/icons/shark.png" },
    { id: 12, name: "Defeat Zulrah with a blowpipe", points: 350, icon: "/icons/zulrah.png" },
    { id: 13, name: "Complete the Inferno in 30 minutes or less", points: 1000, icon: "/icons/zuk.png" },
    
    // Row 3 (indices 14-20)
    { id: 14, name: "Obtain some Valuables from a house in Varlamore", points: 350, icon: "/icons/valuables.png" },
    { id: 15, name: "Obtain a rare Unique from the Barrows Chest, while wearing some rare Barrows Equipment", points: 350, icon: "/icons/barrows.png" },
    { id: 16, name: "Drink a Steamforge brew within the Stick Your Ore Inn", points: 100, icon: "/icons/steamforge.png" },
    { id: 17, name: "Chop Maple Logs", points: 100, icon: "/icons/logs.png" },
    { id: 18, name: "Defeat Scurrius", points: 100, icon: "/icons/scurrius.png" },
    { id: 19, name: "Kill a Lizard Shaman in the Lizardman Temple", points: 350, icon: "/icons/lizardman.png" },
    { id: 20, name: "Complate the Corrupted Gauntlet", points: 350, icon: "/icons/gauntlet.png" },
    
    // Row 4 (indices 21-27) - CENTER TILE AT 24
    { id: 21, name: "Gain over 30,000 coins from one Alchemy spell", points: 100, icon: "/icons/coins.png" },
    { id: 22, name: "Steal from a Fruit Stall", points: 100, icon: "/icons/apple.png" },
    { id: 23, name: "Throw a gnomeball", points: 100, icon: "/icons/gnomeball.png" },
    { id: 24, name: "Complete the Grid Master Tutorial", points: 100, icon: "/icons/tutorial.png", locked: true }, // CENTER - LOCKED
    { id: 25, name: "Equip any boots from the Stronghold of Security", points: 100, icon: "/icons/boots.png" },
    { id: 26, name: "Complete the Vampyre Slayer quest", points: 100, icon: "/icons/stake.png" },
    { id: 27, name: "Clean Grimy Herbs", points: 100, icon: "/icons/guam.png" },
    
    // Row 5 (indices 28-34)
    { id: 28, name: "Obtain a rare drop from Vorkath", points: 350, icon: "/icons/vorkath.png" },
    { id: 29, name: "Catch a Moth barehanded", points: 350, icon: "/icons/moth.png" },
    { id: 30, name: "Subdue Tempoross", points: 100, icon: "/icons/tempoross.png" },
    { id: 31, name: "Mine gold ore", points: 100, icon: "/icons/gold.png" },
    { id: 32, name: "Witness the gemstone crab burrow away", points: 100, icon: "/icons/gemstone.png" },
    { id: 33, name: "Make a Zamorak brew while wearing Zamorak moink robes in the Varrock chaos altar", points: 350, icon: "/icons/zamorak.png" },
    { id: 34, name: "Defeat TzTok-Jad", points: 350, icon: "/icons/jad.png" },
    
    // Row 6 (indices 35-41)
    { id: 35, name: "Defeat all 4 Awakened bosses", points: 1000, icon: "/icons/zaros.png" },
    { id: 36, name: "Defeat Kalphire Queen", points: 350, icon: "/icons/kq.png" },
    { id: 37, name: "Equip a unique item from God Wars Dungeon", points: 350, icon: "/icons/armadyl.png" },
    { id: 38, name: "Open Bryopthyta's chest", points: 100, icon: "/icons/bryophyta.png" },
    { id: 39, name: "Check a grown fruit tree", points: 350, icon: "/icons/papaya.png" },
    { id: 40, name: "Equip an Amulet of Fury", points: 350, icon: "/icons/fury.png" },
    { id: 41, name: "Complete floor 5 of the Hallowed Sepulchre", points: 1000, icon: "/icons/sepulchre.png" },
    
    // Row 7 (indices 42-48)
    { id: 42, name: "Obtain a rare unique from Tombs of Amascut", points: 1000, icon: "/icons/toa.png" },
    { id: 43, name: "Build a demonic throne in your player-owned house", points: 1000, icon: "/icons/throne.png" },
    { id: 44, name: "Deposit a skillcape into your player-owned house", points: 350, icon: "/icons/max.png" },
    { id: 45, name: "Defeat the lesser demon in the Wizards' Tower", points: 1000, icon: "/icons/demon.png" },
    { id: 46, name: "Reach 1,500 total level", points: 350, icon: "/icons/skill.png" },
    { id: 47, name: "Obtain a rare drop from Araxxor", points: 1000, icon: "/icons/araxxor.png" },
    { id: 48, name: "Obtain a rare drop from Theatre of Blood", points: 1000, icon: "/icons/tob.png" }
  ];
  
  return tiles;
}

// API Routes

// Create a new game
app.post('/api/game/create', (req, res) => {
  const code = generateGameCode();
  const gridData = createDefaultGrid();
  const now = Date.now();

  db.run(
    'INSERT INTO games (code, created_at, grid_data) VALUES (?, ?, ?)',
    [code, now, JSON.stringify(gridData)],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to create game' });
      }

      // Initialize game state
      const initialState = {
        claimedTiles: {}, // { tileId: 'blue' | 'green' | 'yellow' | 'red' }
        teamScores: { blue: 0, green: 0, yellow: 0, red: 0 }
      };

      db.run(
        'INSERT INTO game_states (game_code, claimed_tiles, team_scores) VALUES (?, ?, ?)',
        [code, JSON.stringify(initialState.claimedTiles), JSON.stringify(initialState.teamScores)],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to initialize game state' });
          }
          res.json({ code, gridData });
        }
      );
    }
  );
});

// Get game by code
app.get('/api/game/:code', (req, res) => {
  const { code } = req.params;

  db.get('SELECT * FROM games WHERE code = ?', [code], (err, game) => {
    if (err || !game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    db.get('SELECT * FROM game_states WHERE game_code = ?', [code], (err, state) => {
      if (err || !state) {
        return res.status(500).json({ error: 'Failed to load game state' });
      }

      res.json({
        code: game.code,
        gridData: JSON.parse(game.grid_data),
        claimedTiles: JSON.parse(state.claimed_tiles),
        teamScores: JSON.parse(state.team_scores)
      });
    });
  });
});

// Claim a tile
app.post('/api/game/:code/claim', (req, res) => {
  const { code } = req.params;
  const { tileId, team } = req.body;

  if (!['blue', 'green', 'yellow', 'red'].includes(team)) {
    return res.status(400).json({ error: 'Invalid team' });
  }

  db.get('SELECT * FROM game_states WHERE game_code = ?', [code], (err, state) => {
    if (err || !state) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const claimedTiles = JSON.parse(state.claimed_tiles);
    const teamScores = JSON.parse(state.team_scores);

    // Check if tile is already claimed
    if (claimedTiles[tileId]) {
      return res.status(400).json({ error: 'Tile already claimed' });
    }

    // Get tile points
    db.get('SELECT grid_data FROM games WHERE code = ?', [code], (err, game) => {
      if (err || !game) {
        return res.status(500).json({ error: 'Failed to load game' });
      }

      const gridData = JSON.parse(game.grid_data);
      const tile = gridData.find(t => t.id === tileId);

      if (!tile) {
        return res.status(400).json({ error: 'Invalid tile' });
      }

      // Prevent claiming locked tiles (center tile)
      if (tile.locked) {
        return res.status(400).json({ error: 'This tile is locked and cannot be claimed' });
      }

      // Claim the tile
      claimedTiles[tileId] = team;
      teamScores[team] += tile.points;

      db.run(
        'UPDATE game_states SET claimed_tiles = ?, team_scores = ? WHERE game_code = ?',
        [JSON.stringify(claimedTiles), JSON.stringify(teamScores), code],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to update game state' });
          }

          // Broadcast update to all connected clients
          io.to(code).emit('gameUpdate', {
            claimedTiles,
            teamScores
          });

          res.json({ claimedTiles, teamScores });
        }
      );
    });
  });
});

// Update grid data (for customization)
app.put('/api/game/:code/grid', (req, res) => {
  const { code } = req.params;
  const { gridData } = req.body;

  db.run(
    'UPDATE games SET grid_data = ? WHERE code = ?',
    [JSON.stringify(gridData), code],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to update grid' });
      }

      // Broadcast update
      io.to(code).emit('gridUpdate', { gridData });

      res.json({ success: true });
    }
  );
});

// Serve the play page
app.get('/play/:code', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'play.html'));
});

app.get('/play', (req, res) => {
  const code = req.query.id;
  if (code) {
    res.redirect(`/play/${code}`);
  } else {
    res.status(400).send('Game code required');
  }
});

// Socket.IO for real-time updates
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('joinGame', (gameCode) => {
    socket.join(gameCode);
    console.log(`User ${socket.id} joined game ${gameCode}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Grid Master server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});