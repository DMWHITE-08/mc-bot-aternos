import mineflayer from 'mineflayer';
import { pathfinder, Movements, goals } from 'mineflayer-pathfinder';
import { PvpBot } from 'mineflayer-pvp';
import autoEat from 'mineflayer-auto-eat';

// ============= CONFIGURATION =============
const SERVER_HOST = process.env.MC_HOST || 'whynotwhy-ztlr.aternos.me';
const SERVER_PORT = parseInt(process.env.MC_PORT || '20809');
const BOT_USERNAME = process.env.MC_USERNAME || 'Dream';

// Anti-AFK Configuration
const MIN_WALK_DELAY = 15000;  // Min 15 seconds
const MAX_WALK_DELAY = 45000;  // Max 45 seconds
const MIN_ACTION_DELAY = 5000;  // Min 5 seconds
const MAX_ACTION_DELAY = 15000; // Max 15 seconds
const RECONNECT_DELAY = 5000;   // 5 seconds before reconnect
const MAX_RECONNECT_ATTEMPTS = 50;

// Movement ranges
const WALK_RANGE = 30;
const ATTACK_RANGE = 16;

let reconnectAttempts = 0;
let bot = null;
let movements = null;

// ============= UTILITY FUNCTIONS =============

/**
 * Get random delay with high variance to avoid pattern detection
 */
function getRandomDelay(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Get random coordinates within walking range
 */
function getRandomWalkTarget() {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.random() * WALK_RANGE + 5;
  return {
    x: bot.entity.position.x + Math.cos(angle) * distance,
    z: bot.entity.position.z + Math.sin(angle) * distance
  };
}

/**
 * Log with timestamp
 */
function log(message) {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] ${message}`);
}

/**
 * Get nearby entities of a specific type
 */
function getNearbyMobs(type) {
  return bot.nearbyEntities.filter(entity => {
    const distance = bot.entity.position.distanceTo(entity.position);
    return entity.type === type && distance <= ATTACK_RANGE && !entity.isPlayer;
  });
}

/**
 * Check if position is dangerous (water/lava)
 */
function isSafeBlock(block) {
  if (!block) return false;
  const name = block.name;
  return !name.includes('water') && !name.includes('lava') && !name.includes('air');
}

/**
 * Find nearest bed
 */
function findNearestBed() {
  const beds = [];
  for (let x = -20; x <= 20; x++) {
    for (let y = -5; y <= 5; y++) {
      for (let z = -20; z <= 20; z++) {
        const block = bot.blockAt(
          bot.entity.position.x + x,
          bot.entity.position.y + y,
          bot.entity.position.z + z
        );
        if (block && block.name.includes('bed')) {
          const distance = bot.entity.position.distanceTo(block.position);
          beds.push({ block, distance });
        }
      }
    }
  }
  return beds.sort((a, b) => a.distance - b.distance)[0];
}

/**
 * Find nearest weapon
 */
function getNearestWeapon() {
  const inventory = bot.inventory.items();
  let bestWeapon = null;
  let bestDamage = 0;

  for (const item of inventory) {
    if (!item) continue;
    const damage = item.attackDamageBonus || 0;
    if (damage > bestDamage) {
      bestDamage = damage;
      bestWeapon = item;
    }
  }
  return bestWeapon;
}

// ============= BEHAVIOR FUNCTIONS =============

/**
 * Random walk behavior
 */
async function performRandomWalk() {
  try {
    const target = getRandomWalkTarget();
    const goal = new goals.XZ(target.x, target.z);
    bot.pathfinder.setMovementOptions({ canDig: false, canPlaceOn: false });
    bot.pathfinder.setGoal(goal);
    
    log(`🚶 Walking to (${target.x.toFixed(0)}, ${target.z.toFixed(0)})`);
    
    await bot.pathfinder.goto(goal);
    log('✓ Reached walk target');
  } catch (err) {
    log(`⚠ Walk error: ${err.message}`);
  }
}

/**
 * Random jump
 */
function performJump() {
  if (Math.random() > 0.3) return; // 30% chance to jump
  bot.setControlState('jump', true);
  setTimeout(() => bot.setControlState('jump', false), 100);
  log('↗ Jumped');
}

/**
 * Random sneak
 */
function performSneak() {
  if (Math.random() > 0.15) return; // 15% chance to sneak
  bot.setControlState('sneak', true);
  setTimeout(() => {
    bot.setControlState('sneak', false);
  }, getRandomDelay(1000, 3000));
  log('🤐 Sneaking');
}

/**
 * Random head movement
 */
function performHeadMovement() {
  const yaw = (Math.random() - 0.5) * Math.PI;
  const pitch = (Math.random() - 0.5) * Math.PI / 2;
  
  const newYaw = bot.entity.yaw + yaw;
  const newPitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, bot.entity.pitch + pitch));
  
  bot.look(newYaw, newPitch);
  log('👀 Looking around');
}

/**
 * Attack nearby hostile mobs
 */
async function attackHostileMobs() {
  const hostiles = [
    ...getNearbyMobs('Zombie'),
    ...getNearbyMobs('Skeleton'),
    ...getNearbyMobs('Spider'),
    ...getNearbyMobs('Creeper'),
    ...getNearbyMobs('Enderman'),
    ...getNearbyMobs('Witch')
  ];

  if (hostiles.length === 0) return;

  const target = hostiles[0];
  const distance = bot.entity.position.distanceTo(target.position);

  if (distance > ATTACK_RANGE) return;

  // Equip best weapon
  const weapon = getNearestWeapon();
  if (weapon && bot.inventory.slot(bot.inventory.findInventorySlot(weapon.type)) !== weapon) {
    await bot.equip(weapon, 'hand');
  }

  log(`⚔ Attacking ${target.displayName || 'hostile'} at ${distance.toFixed(1)} blocks`);

  // Simple attack pattern
  for (let i = 0; i < 5; i++) {
    bot.attack(target);
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  // Follow if target is moving away
  if (distance > 5) {
    const goal = new goals.GoalNear(target.position.x, target.position.y, target.position.z, 4);
    bot.pathfinder.setGoal(goal);
  }
}

/**
 * Handle hunger and eat food
 */
async function handleHunger() {
  if (bot.food < 8) {
    log('🍖 Hunger low, eating...');
    try {
      await autoEat.eat();
      log('✓ Ate food');
    } catch (err) {
      log(`⚠ Eating failed: ${err.message}`);
    }
  }
}

/**
 * Sleep in bed if night
 */
async function handleSleep() {
  const time = bot.time.timeOfDay;
  // Night is between 12500 and 23999
  if (time < 12500 || time > 23999) return;

  const bed = findNearestBed();
  if (!bed) return;

  try {
    log('🛏 Night detected, finding bed...');
    const goal = new goals.GoalNear(bed.block.position.x, bed.block.position.y, bed.block.position.z, 3);
    bot.pathfinder.setGoal(goal);
    await bot.pathfinder.goto(goal);
    
    log('🛌 Sleeping...');
    await bot.sleep(bed.block);
    log('✓ Woke up');
  } catch (err) {
    log(`⚠ Sleep failed: ${err.message}`);
  }
}

/**
 * Random chat
 */
function performRandomChat() {
  if (Math.random() > 0.05) return; // 5% chance to chat
  
  const messages = [
    'Hello!',
    'How is everyone?',
    'This server is nice',
    'Anyone here?',
    'AFK for now',
    'Back soon',
    'Great day!',
    'Server is running smooth',
    'Nice builds around here'
  ];
  
  const message = messages[Math.floor(Math.random() * messages.length)];
  bot.chat(message);
  log(`💬 Chatted: "${message}"`);
}

/**
 * Open doors if blocked
 */
function handleDoors() {
  const blockInFront = bot.blockInDirection({ x: 0, y: 0, z: 1 });
  if (!blockInFront) return;

  if (blockInFront.name.includes('door') && !blockInFront.getProperties().open) {
    bot.activateBlock(blockInFront);
    log('🚪 Opened door');
  }
}

/**
 * Main activity loop
 */
async function performActivities() {
  try {
    const actions = [
      { fn: performRandomWalk, chance: 0.6, delay: getRandomDelay(MIN_WALK_DELAY, MAX_WALK_DELAY) },
      { fn: performJump, chance: 0.4, delay: getRandomDelay(MIN_ACTION_DELAY, MAX_ACTION_DELAY) },
      { fn: performSneak, chance: 0.3, delay: getRandomDelay(MIN_ACTION_DELAY, MAX_ACTION_DELAY) },
      { fn: performHeadMovement, chance: 0.8, delay: getRandomDelay(3000, 8000) },
      { fn: attackHostileMobs, chance: 1.0, delay: getRandomDelay(MIN_ACTION_DELAY, MAX_ACTION_DELAY) },
      { fn: handleHunger, chance: 1.0, delay: getRandomDelay(10000, 30000) },
      { fn: handleSleep, chance: 1.0, delay: getRandomDelay(60000, 120000) },
      { fn: performRandomChat, chance: 1.0, delay: getRandomDelay(30000, 120000) },
      { fn: handleDoors, chance: 0.5, delay: getRandomDelay(5000, 10000) }
    ];

    for (const action of actions) {
      if (Math.random() < action.chance) {
        try {
          await action.fn();
        } catch (err) {
          log(`⚠ Action error: ${err.message}`);
        }
        await new Promise(resolve => setTimeout(resolve, action.delay));
      }
    }
  } catch (err) {
    log(`⚠ Activity loop error: ${err.message}`);
  }
}

/**
 * Main activity loop manager
 */
async function mainLoop() {
  while (bot && bot.entity) {
    try {
      await performActivities();
    } catch (err) {
      log(`⚠ Main loop error: ${err.message}`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

// ============= BOT CREATION =============

function createBot() {
  log(`🤖 Creating bot "${BOT_USERNAME}" on ${SERVER_HOST}:${SERVER_PORT}`);

  bot = mineflayer.createBot({
    host: SERVER_HOST,
    port: SERVER_PORT,
    username: BOT_USERNAME,
    version: '1.20.1',
    hideErrors: false,
    checkTimeoutInterval: 30000,
    connect: (client) => {
      // Use proxy if needed
      if (process.env.PROXY_HOST) {
        log('⚠ Proxy configuration not fully implemented in basic version');
      }
    }
  });

  // Load plugins
  bot.loadPlugin(pathfinder);
  bot.loadPlugin(autoEat);

  // ============= BOT EVENTS =============

  bot.on('login', () => {
    log('✓ Successfully logged in');
    reconnectAttempts = 0;
    
    movements = new Movements(bot);
    movements.canDig = false;
    movements.canPlaceOn = false;
    movements.allowSprinting = true;
    bot.pathfinder.setMovements(movements);

    // Initialize auto-eat
    autoEat.options.priority = 'saturation';
    autoEat.options.startAt = 8;
    autoEat.options.foodBlacklist = ['rotten_flesh', 'spider_eye'];

    // Start main activity loop
    mainLoop().catch(err => log(`⚠ Main loop crashed: ${err.message}`));
  });

  bot.on('spawn', () => {
    log('✓ Bot spawned in world');
  });

  bot.on('death', () => {
    log('💀 Bot died, respawning...');
    bot.respawn();
  });

  bot.on('health', () => {
    if (bot.health && bot.health < 5) {
      log(`⚠ Low health: ${bot.health.toFixed(1)}/20`);
    }
  });

  bot.on('chat', (username, message) => {
    if (username === bot.username) return;
    log(`[Chat] ${username}: ${message}`);
  });

  bot.on('error', (err) => {
    log(`❌ Error: ${err.message}`);
  });

  bot.on('end', () => {
    log('📴 Disconnected from server');
    attemptReconnect();
  });

  bot.on('kicked', (reason) => {
    log(`⛔ Kicked: ${reason}`);
    attemptReconnect();
  });

  bot.on('whitelistMessage', () => {
    log('⚠ You are not whitelisted');
  });

  bot.on('message', (message) => {
    const text = message.toString();
    if (text.toLowerCase().includes('afk')) {
      log(`⚠ AFK warning detected: ${text}`);
    }
  });

  // Prevent timeout
  setInterval(() => {
    if (bot && bot.entity) {
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 50);
    }
  }, 30000);
}

// ============= RECONNECTION LOGIC =============

function attemptReconnect() {
  reconnectAttempts++;
  
  if (reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
    log('❌ Max reconnect attempts reached. Stopping bot.');
    process.exit(1);
  }

  log(`🔄 Reconnecting... (Attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);
  setTimeout(() => {
    createBot();
  }, RECONNECT_DELAY);
}

// ============= PROCESS HANDLERS =============

process.on('SIGINT', () => {
  log('⏹ Stopping bot...');
  if (bot) {
    bot.quit();
  }
  process.exit(0);
});

process.on('SIGTERM', () => {
  log('⏹ Stopping bot...');
  if (bot) {
    bot.quit();
  }
  process.exit(0);
});

process.on('uncaughtException', (err) => {
  log(`❌ Uncaught Exception: ${err.message}`);
  log(err.stack);
  setTimeout(() => process.exit(1), 5000);
});

process.on('unhandledRejection', (err) => {
  log(`❌ Unhandled Rejection: ${err.message}`);
  log(err.stack);
});

// ============= START BOT =============

log('═══════════════════════════════════');
log('   MINECRAFT AFK BOT v1.0');
log('═══════════════════════════════════');
log(`Server: ${SERVER_HOST}:${SERVER_PORT}`);
log(`Username: ${BOT_USERNAME}`);
log('═══════════════════════════════════');

createBbot();
