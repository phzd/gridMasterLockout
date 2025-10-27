# Grid Master - OSRS Bingo Server Setup

## Project Structure

```
grid-master/
├── server.js              # Main server file
├── package.json           # Dependencies
├── gridmaster.db          # SQLite database (auto-created)
└── public/
    ├── index.html         # Create game page
    ├── play.html          # Game play page
    ├── sounds/            # Folder to hold sounds
    └── icons/             # Folder to hold all icons for the grid
        └── favicon.png    # Favicon

```

## Installation Steps

### 1. Install dependencies

```bash
npm install
```

### 2. Start the server

```bash
npm start
```

The server will start on port 3000 (or the PORT environment variable)

## Usage

### Creating a Game

1. Navigate to `http://localhost:3000`
2. Click "Create New Game"
3. Share the generated game code with players

### Playing

Players can access the game via:
- `http://localhost:3000/play/XXXXX` (where XXXXX is the game code)
- `http://localhost:3000/play?id=XXXXX`

## API Endpoints

### POST /api/game/create
Creates a new game and returns the game code

### GET /api/game/:code
Retrieves game data including grid, claimed tiles, and scores

### POST /api/game/:code/claim
Claims a tile for a team
- Body: `{ tileId: number, team: string }`

### PUT /api/game/:code/grid
Updates the grid data (for customization)
- Body: `{ gridData: Array }`

## Database

The SQLite database (`gridmaster.db`) is automatically created on first run. It contains:

- **games** table: Stores game codes and grid configurations
- **game_states** table: Stores claimed tiles and team scores

## Real-time Updates

The server uses Socket.IO for real-time updates. When a tile is claimed, all connected players in that game room will see the update immediately.

## Production Deployment

For production, consider:

1. Setting the PORT environment variable
2. Using a process manager like PM2
3. Setting up a reverse proxy (nginx)

Example with PM2:
```bash
npm install -g pm2
pm2 start server.js --name grid-master
pm2 save
pm2 startup
```

## Environment Variables

- `PORT` - Server port (default: 3000)
