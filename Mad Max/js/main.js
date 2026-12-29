
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 640;
const GAME_HEIGHT = 360;

// =====================================
// GAME SYSTEMS
// =====================================

const input = new InputManager();
const gameWorld = new WastelandWorld();
const camera = new Camera();

gameWorld.camera = camera;

const collisionSystem = new CollisionSystem();
const playerWeapons = new PlayerWeaponSystem();

// =====================================
// PLAYER VEHICLE
// =====================================

const player = new PlayerVehicle(9.5, 12, {
    name: "Wasteland Interceptor",
    maxSpeed: 7,
    acceleration: 5,
    maxReverseSpeed: -3,
    turnSpeed: 2.2,
    braking: 9,
    friction: 2.5,
    maxHealth: 100,
    armour: 2
});

// =====================================
// ENEMY VEHICLES
// =====================================

const enemies = [
    new EnemyVehicle(16, 12),
    new EnemyVehicle(17, 17)
];

// =====================================
// GAME STATE
// =====================================

let lastTime = 0;
let gameOver = false;

// =====================================
// UPDATE
// =====================================

function update(deltaTime) {

    if (gameOver) return;

    // Update player
    player.update(deltaTime, input);

    // Check player collisions with the environment
    collisionSystem.checkVehicle(
        player,
        gameWorld,
        deltaTime
    );

    // Update all enemy vehicles
    for (const enemy of enemies) {

        if (enemy.isDestroyed) continue;

        enemy.update(
            deltaTime,
            player,
            gameWorld
        );

        // Check collision between player and enemy
        collisionSystem.resolveVehicleCollision(
            player,
            enemy
        );
    }

    // Camera follows player
    camera.follow(player, deltaTime);

    // Check player health
    if (player.health <= 0) {
        player.health = 0;
        gameOver = true;
    }
}

// =====================================
// HUD
// =====================================

function drawHUD() {

    ctx.save();

    // HUD background
    ctx.fillStyle = "rgba(15, 15, 15, 0.88)";
    ctx.fillRect(15, 15, 260, 140);

    ctx.font = "14px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    // Health
    ctx.fillStyle = "#ffffff";
    ctx.fillText("HEALTH", 25, 40);

    ctx.fillStyle = "#3d3d3d";
    ctx.fillRect(95, 28, 150, 12);

    ctx.fillStyle = "#bd3930";
    ctx.fillRect(
        95,
        28,
        150 * Math.max(0, player.health / 100),
        12
    );

    // Speed
    ctx.fillStyle = "#ffffff";
    ctx.fillText(
        "SPEED: " +
        Math.abs(Math.round(player.speed * 20)) +
        " km/h",
        25,
        65
    );

    // Fuel
    ctx.fillText(
        "FUEL: " + Math.round(player.fuel) + "%",
        25,
        90
    );

    // Enemy statistics
    const activeEnemies = enemies.filter(
        enemy => !enemy.isDestroyed
    ).length;

    const chasingEnemies = enemies.filter(
        enemy => enemy.isChasing && !enemy.isDestroyed
    ).length;

    ctx.fillStyle = "#ff735c";

    ctx.fillText(
        "RAIDERS: " + activeEnemies + " ACTIVE",
        25,
        118
    );

    ctx.fillText(
        "PURSUING: " + chasingEnemies,
        25,
        140
    );

    ctx.restore();
}

// =====================================
// GAME OVER SCREEN
// =====================================

function drawGameOver() {

    ctx.save();

    // Dark overlay
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Game Over title
    ctx.fillStyle = "#d94a3a";
    ctx.font = "bold 52px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "VEHICLE DESTROYED",
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 - 15
    );

    // Restart instructions
    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(
        "Refresh the page to restart",
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 + 35
    );

    ctx.restore();
}

// =====================================
// RENDER
// =====================================

function render() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Draw world
    gameWorld.render();

    // Draw all enemy vehicles
    for (const enemy of enemies) {
        enemy.render(camera);
    }

    // Draw player
    player.render(camera);

    // Draw HUD
    drawHUD();

    // Draw Game Over screen
    if (gameOver) {
        drawGameOver();
    }
}

// =====================================
// GAME LOOP
// =====================================

function gameLoop(timestamp) {

    if (lastTime === 0) {
        lastTime = timestamp;
    }

    let deltaTime = (timestamp - lastTime) / 1000;

    // Prevent large time jumps
    deltaTime = Math.min(deltaTime, 0.05);

    lastTime = timestamp;

    update(deltaTime);
    render();

    requestAnimationFrame(gameLoop);
}

// =====================================
// START GAME
// =====================================

requestAnimationFrame(gameLoop);
