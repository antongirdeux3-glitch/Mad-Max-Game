
class PlayerVehicle {
    constructor(x, y, configuration = {}) {
        this.x = x;
        this.y = y;

        this.name = configuration.name || "Wasteland Interceptor";

        // Engine
        this.maxSpeed = configuration.maxSpeed ?? 7;
        this.acceleration = configuration.acceleration ?? 5;
        this.maxReverseSpeed = configuration.maxReverseSpeed ?? -3;

        // Handling
        this.turnSpeed = configuration.turnSpeed ?? 2.2;

        // Braking
        this.braking = configuration.braking ?? 9;
        this.friction = configuration.friction ?? 2.5;

        // Armour and health
        this.maxHealth = configuration.maxHealth ?? 100;
        this.health = this.maxHealth;
        this.armour = configuration.armour ?? 0;

        // Vehicle state
        this.angle = 0;
        this.speed = 0;
        this.fuel = 100;
        this.isDestroyed = false;
    }

    update(deltaTime, input) {
        if (this.isDestroyed) return;

        if (input.isAccelerating()) {
            this.speed += this.acceleration * deltaTime;
        }

        if (input.isReversing()) {
            this.speed -= this.braking * deltaTime;
        }

        if (input.isHandbraking()) {
            this.speed *= Math.max(0, 1 - 7 * deltaTime);
        } else if (!input.isAccelerating() && !input.isReversing()) {
            this.speed *= Math.max(0, 1 - this.friction * deltaTime);
        }

        this.speed = Math.max(
            this.maxReverseSpeed,
            Math.min(this.maxSpeed, this.speed)
        );

        if (Math.abs(this.speed) > 0.1) {
            const direction = this.speed >= 0 ? 1 : -1;

            if (input.isTurningLeft()) {
                this.angle -= this.turnSpeed * deltaTime * direction;
            }

            if (input.isTurningRight()) {
                this.angle += this.turnSpeed * deltaTime * direction;
            }
        }

        this.x += Math.cos(this.angle) * this.speed * deltaTime;
        this.y += Math.sin(this.angle) * this.speed * deltaTime;

        this.x = Math.max(0.5, Math.min(23.5, this.x));
        this.y = Math.max(0.5, Math.min(23.5, this.y));

        if (this.health <= 0) {
            this.health = 0;
            this.isDestroyed = true;
            this.speed = 0;
        }
    }

    takeDamage(amount) {
        if (this.isDestroyed) return;

        const damage = Math.max(1, amount - this.armour);

        this.health = Math.max(0, this.health - damage);

        if (this.health <= 0) {
            this.isDestroyed = true;
            this.speed = 0;
        }
    }

    repair(amount) {
        if (this.isDestroyed) return;

        this.health = Math.min(
            this.maxHealth,
            this.health + amount
        );
    }

    render(camera) {
        if (this.isDestroyed) return;

        // Isometric camera projection
        const screenX =
            GAME_WIDTH / 2 + ((this.x - camera.x) - (this.y - camera.y)) * 32;

        const screenY =
            GAME_HEIGHT / 2 + ((this.x - camera.x) + (this.y - camera.y)) * 16;

        const directionX =
            Math.cos(this.angle) - Math.sin(this.angle);

        const directionY =
            (Math.cos(this.angle) + Math.sin(this.angle)) * 0.5;

        const screenAngle = Math.atan2(directionY, directionX);

        ctx.save();

        ctx.translate(screenX, screenY);
        ctx.rotate(screenAngle);

        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(-20, -10, 44, 24);

        // Main body
        ctx.fillStyle = "#45513a";
        ctx.fillRect(-20, -10, 40, 20);

        // Armour
        ctx.fillStyle = "#777064";
        ctx.fillRect(-13, -8, 25, 16);

        // Front
        ctx.fillStyle = "#b18a50";
        ctx.fillRect(12, -7, 8, 14);

        // Cabin
        ctx.fillStyle = "#252b2d";
        ctx.fillRect(-8, -6, 14, 12);

        // Windows
        ctx.fillStyle = "#8a9693";
        ctx.fillRect(-5, -5, 8, 10);

        // Wheels
        ctx.fillStyle = "#161616";
        ctx.fillRect(-15, -12, 9, 4);
        ctx.fillRect(7, -12, 9, 4);
        ctx.fillRect(-15, 8, 9, 4);
        ctx.fillRect(7, 8, 9, 4);

        // Front bumper
        ctx.fillStyle = "#252525";
        ctx.fillRect(19, -9, 3, 18);

        ctx.restore();
    }
}
