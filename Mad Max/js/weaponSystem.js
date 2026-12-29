/*
 * BM 2 turret + projectile test system.
 * Turret sheet: 2048x2048, 4x4 cells (512x512 each).
 * Frame order is provisionally treated as clockwise row-major.
 * Left mouse button fires. Projectiles damage enemy vehicles on contact.
 */
class PlayerWeaponSystem {
    constructor() {
        this.turretImage = new Image();
        this.turretImage.src = "Assets/BM2_Turret.png";
        this.turretImage.onerror = () => console.error("Unable to load BM2 turret sheet:", this.turretImage.src);
        this.cellSize = 512;
        this.drawSize = 78;
        this.angle = -Math.PI / 2;
        this.frame = 0;
        this.projectiles = [];
        this.fireCooldown = 0;
        this.fireInterval = 0.24;
        this.mouse = { x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 };
        this.mouseDown = false;

        window.addEventListener("mousemove", event => {
            const rect = canvas.getBoundingClientRect();
            this.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
            this.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
        });
        window.addEventListener("mousedown", event => { if (event.button === 0) this.mouseDown = true; });
        window.addEventListener("mouseup", event => { if (event.button === 0) this.mouseDown = false; });
        window.addEventListener("blur", () => { this.mouseDown = false; });
    }

    getScreenPosition(target, camera) {
        return {
            x: GAME_WIDTH / 2 + ((target.x - camera.x) - (target.y - camera.y)) * 32,
            y: GAME_HEIGHT / 2 + ((target.x - camera.x) + (target.y - camera.y)) * 16
        };
    }

    update(deltaTime, player, camera, enemies) {
        if (player.isDestroyed) return;
        const origin = this.getScreenPosition(player, camera);
        this.angle = Math.atan2(this.mouse.y - origin.y, this.mouse.x - origin.x);

        const step = (Math.PI * 2) / 16;
        const normalized = ((this.angle + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        this.frame = Math.round(normalized / step) % 16;

        this.fireCooldown = Math.max(0, this.fireCooldown - deltaTime);
        if (this.mouseDown && this.fireCooldown === 0) {
            this.fire(origin);
            this.fireCooldown = this.fireInterval;
        }

        for (const shot of this.projectiles) {
            shot.x += Math.cos(shot.angle) * 430 * deltaTime;
            shot.y += Math.sin(shot.angle) * 430 * deltaTime;
            shot.life -= deltaTime;
            for (const enemy of enemies) {
                if (enemy.isDestroyed) continue;
                const p = this.getScreenPosition(enemy, camera);
                if (Math.hypot(shot.x - p.x, shot.y - p.y) < 19) {
                    enemy.takeDamage(25);
                    shot.life = 0;
                    break;
                }
            }
        }
        this.projectiles = this.projectiles.filter(shot => shot.life > 0);
    }

    fire(origin) {
        this.projectiles.push({
            x: origin.x + Math.cos(this.angle) * 43,
            y: origin.y + Math.sin(this.angle) * 43,
            angle: this.angle,
            life: 1.8
        });
    }

    render(player, camera) {
        if (player.isDestroyed) return;
        const origin = this.getScreenPosition(player, camera);
        if (this.turretImage.complete && this.turretImage.naturalWidth > 0) {
            const col = this.frame % 4;
            const row = Math.floor(this.frame / 4);
            ctx.drawImage(this.turretImage, col * this.cellSize, row * this.cellSize,
                this.cellSize, this.cellSize, origin.x - this.drawSize / 2,
                origin.y - this.drawSize / 2, this.drawSize, this.drawSize);
        } else {
            ctx.save();
            ctx.translate(origin.x, origin.y);
            ctx.rotate(this.angle);
            ctx.fillStyle = "#777653";
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#35372e";
            ctx.fillRect(0, -4, 42, 8);
            ctx.restore();
        }

        // Temporary tracer until the projectile and muzzle sprites are extracted.
        for (const shot of this.projectiles) {
            ctx.save();
            ctx.translate(shot.x, shot.y);
            ctx.rotate(shot.angle);
            ctx.fillStyle = "#ffd36b";
            ctx.fillRect(-8, -2, 18, 4);
            ctx.fillStyle = "#fff3bd";
            ctx.fillRect(5, -1, 7, 2);
            ctx.restore();
        }
    }
}
