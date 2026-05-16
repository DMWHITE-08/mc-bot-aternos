# Minecraft AFK Bot for Aternos

An advanced Node.js bot for Minecraft Java Edition that keeps your account online 24/7 on Aternos servers while avoiding AFK kick detection.

## 🎯 Features

✅ **Auto-Reconnect** - Automatically reconnects up to 50 times if disconnected  
✅ **Random Walking** - Walks within a 30-block radius with variable delays  
✅ **Random Actions** - Jumping, sneaking, and looking around  
✅ **Combat System** - Attacks zombies, skeletons, spiders, creepers, endermen, and witches  
✅ **Auto-Eat** - Automatically eats food when hunger is low  
✅ **Sleep System** - Sleeps in nearby beds during nighttime  
✅ **Door Handling** - Opens doors when blocking movement  
✅ **Random Chat** - Sends occasional messages to appear human-like  
✅ **Anti-AFK Detection** - High variance action delays (5-45 seconds) prevent pattern detection  
✅ **Auto-Respawn** - Respawns automatically when killed  
✅ **Memory Efficient** - Low CPU and RAM usage  
✅ **Detailed Logging** - Timestamped console logs with emoji indicators  

## 📋 Requirements

- **Node.js** 16.0.0 or higher
- **Minecraft Java Edition** server access
- **Bot account** on the server (optional but recommended)

## 🚀 Quick Start

### 1. Install Node.js
Download from [nodejs.org](https://nodejs.org)

### 2. Clone the Repository
```bash
git clone https://github.com/DMWHITE-08/mc-bot-aternos.git
cd mc-bot-aternos
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure (Optional)
Create a `.env` file in the project root:
```env
MC_HOST=whynotwhy-ztlr.aternos.me
MC_PORT=20809
MC_USERNAME=Dream
```

If no `.env` file is created, the bot uses defaults from the code.

### 5. Run the Bot
```bash
npm start
```

## ⚙️ Configuration

Edit these values in `index.js` to customize behavior:

```javascript
const MIN_WALK_DELAY = 15000;   // Minimum delay before walking (ms)
const MAX_WALK_DELAY = 45000;   // Maximum delay before walking (ms)
const MIN_ACTION_DELAY = 5000;   // Minimum delay between actions (ms)
const MAX_ACTION_DELAY = 15000;  // Maximum delay between actions (ms)
const WALK_RANGE = 30;           // Walking range in blocks
const ATTACK_RANGE = 16;         // Mob attack range in blocks
```

## 📊 Console Output

The bot provides detailed logging:

```
[HH:MM:SS] 🤖 Creating bot "Dream" on whynotwhy-ztlr.aternos.me:20809
[HH:MM:SS] ✓ Successfully logged in
[HH:MM:SS] ✓ Bot spawned in world
[HH:MM:SS] 🚶 Walking to (145, 234)
[HH:MM:SS] ✓ Reached walk target
[HH:MM:SS] 👀 Looking around
[HH:MM:SS] ↗ Jumped
[HH:MM:SS] ⚔ Attacking Zombie at 5.3 blocks
[HH:MM:SS] 🍖 Hunger low, eating...
[HH:MM:SS] 💬 Chatted: "Hello!"
```

## 🔧 Environment Variables

Optionally use `.env` file:

```env
# Server connection settings
MC_HOST=whynotwhy-ztlr.aternos.me    # Server hostname/IP
MC_PORT=20809                        # Server port
MC_USERNAME=Dream                    # Bot username
```

## 📝 Bot Behavior

### Default Action Cycle
1. **Walk randomly** (60% chance) - Moves within 30 blocks
2. **Jump** (40% chance) - Random jumping
3. **Sneak** (30% chance) - Temporary sneaking
4. **Look around** (80% chance) - Changes looking direction
5. **Attack mobs** (always active) - Fights hostile mobs
6. **Eat food** (automatically) - When hunger < 8
7. **Sleep** (at night) - If bed is found nearby
8. **Chat** (5% chance) - Sends random messages
9. **Open doors** (50% chance) - Opens doors when blocked

All actions have randomized delays to prevent AFK detection patterns.

## ⚠️ Troubleshooting

### Connection Refused
- Check that the host and port are correct
- Verify the server is online
- Ensure firewall allows the connection

### "Not Whitelisted" Error
- Add the bot username to the server whitelist
- Restart the bot

### Bot Gets Kicked for AFK
- The delays are randomized to prevent this
- Check server AFK timeout settings
- Ensure the bot is walking/jumping as logged

### Module Not Found
```bash
rm -rf node_modules package-lock.json
npm install
```

### High CPU/Memory Usage
- Increase `MIN_WALK_DELAY` and `MAX_WALK_DELAY`
- Reduce nearby entity tracking
- The bot typically uses 200-300MB RAM

## 🎮 Compatible Servers

- ✅ Aternos (Free Minecraft hosting)
- ✅ CubeCraft
- ✅ Mineplex
- ✅ Any Minecraft Java server

## 📦 Dependencies

- **mineflayer** - Minecraft bot library
- **mineflayer-pathfinder** - Autonomous pathfinding
- **mineflayer-pvp** - Combat support
- **mineflayer-auto-eat** - Automatic eating

## 🛑 Stopping the Bot

Press `Ctrl + C` in the terminal to gracefully stop the bot.

## 📄 License

MIT License - Feel free to use and modify

## ⚡ Performance Tips

1. **For Aternos**: Keep walking/jumping active to prevent server auto-pause
2. **CPU Usage**: Increase action delays if CPU usage is high
3. **Memory**: Bot uses ~200-300MB RAM on average
4. **Long-term**: Safe for 24/7 operation with reconnection handling

## 🐛 Reporting Issues

If you encounter bugs, please open an issue on GitHub with:
- Error message and stack trace
- Server details (if possible)
- Steps to reproduce
- Console output

---

**Made with ❤️ for Minecraft players**
