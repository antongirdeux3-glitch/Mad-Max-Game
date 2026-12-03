
class EnemyVehicle {
    constructor(x, y) {
        this.x = x;
        this.y = y;

        this.angle = 0;
        this.speed = 0;

        this.maxSpeed = 3.2;
        this.acceleration = 2.5;
        this.turnSpeed = 2.5;

        this.health = 50;

        this.detectionRange = 7;
        this.loseTargetRange = 10;

        this.isChasing = false;
        this.isDestroyed = false;
    }

    update(deltaTime, player, world) {
        if (this.isDestroyed || player.health <= 0) {
            this.speed = 0;
            return;
        }

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Detect or lose the player
        if (!this.isChasing && distance <= this.detectionRange) {
            this.isChasing = true;
        }

        if (this.isChasing && distance > this.loseTargetRange) {
            this.isChasing = false;
            this.speed = 0;
        }

        if (!this.isChasing || distance < 0.8) {
            this.speed = Math.max(0, this.speed - this.acceleration * deltaTime);
            return;
        }

        // Calculate the direction towards the player
        const targetAngle = Math.atan2(dy, dx);

        let angleDifference = targetAngle - this.angle;

        // Keep the angle difference between -PI and PI
        while (angleDifference > Math.PI) {
            angleDifference -= Math.PI * 2;
        }

        while (angleDifference < -Math.PI) {
            angleDifference += Math.PI * 2;
        }

        // Turn towards the player
        const turnAmount = this.turnSpeed * deltaTime;

        if (Math.abs(angleDifference) < turnAmount) {
            this.angle = targetAngle;
        } else {
            this.angle += Math.sign(angleDifference) * turnAmount;
        }

        // Accelerate
        this.speed = Math.min(
            this.maxSpeed,
            this.speed + this.acceleration * deltaTime
        );

        // Move
        const oldX = this.x;
        const oldY = this.y;

        this.x += Math.cos(this.angle) * this.speed * deltaTime;
        this.y += Math.sin(this.angle) * this.speed * deltaTime;

        // Keep enemy inside the map
        this.x = Math.max(0.5, Math.min(world.width - 0.5, this.x));
        this.y = Math.max(0.5, Math.min(world.height - 0.5, this.y));

        // Stop if movement reaches the map boundary
        if (
            this.x === 0.5 ||
            this.y === 0.5 ||
            this.x === world.width - 0.5 ||
            this.y === world.height - 0.5
        ) {
            this.speed = 0;
        }
    }

    takeDamage(amount) {
        if (this.isDestroyed) return;

        this.health = Math.max(0, this.health - amount);

        if (this.health === 0) {
            this.isDestroyed = true;
            this.speed = 0;
        }
    }

    render(camera) {
        if (this.isDestroyed) return;

        const screenX =
            GAME_WIDTH / 2 + ((this.x - camera.x) - (this.y - camera.y)) * 32;

        const screenY =
            GAME_HEIGHT / 2 + ((this.x - camera.x) + (this.y - camera.y)) * 16;

        // Convert the world direction into a screen direction
        const screenDirectionX =
            Math.cos(this.angle) - Math.sin(this.angle);

        const screenDirectionY =
            (Math.cos(this.angle) + Math.sin(this.angle)) * 0.5;

        const screenAngle = Math.atan2(
            screenDirectionY,
            screenDirectionX
        );

        ctx.save();

        ctx.translate(screenX, screenY);
        ctx.rotate(screenAngle);

        // Shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.fillRect(-19, -9, 42, 22);

        // Enemy vehicle body
        ctx.fillStyle = "#542d24";
        ctx.fillRect(-20, -10, 40, 20);

        // Armor
        ctx.fillStyle = "#873d2b";
        ctx.fillRect(-13, -8, 23, 16);

        // Front section
        ctx.fillStyle = "#c16a35";
        ctx.fillRect(11, -7, 8, 14);

        // Cabin
        ctx.fillStyle = "#292b2b";
        ctx.fillRect(-8, -6, 13, 12);

        // Windows
        ctx.fillStyle = "#a6a18a";
        ctx.fillRect(-5, -5, 7, 10);

        // Wheels
        ctx.fillStyle = "#171717";
        ctx.fillRect(-15, -12, 9, 4);
        ctx.fillRect(7, -12, 9, 4);
        ctx.fillRect(-15, 8, 9, 4);
        ctx.fillRect(7, 8, 9, 4);

        // Red identification marking
        ctx.fillStyle = "#d43d2e";
        ctx.fillRect(-18, -2, 5, 4);

        ctx.restore();

        // Enemy health bar
        const barWidth = 32;
        const healthWidth = barWidth * (this.health / 50);

        ctx.fillStyle = "#29221c";
        ctx.fillRect(screenX - 16, screenY - 22, barWidth, 4);

        ctx.fillStyle = "#c83b2b";
        ctx.fillRect(screenX - 16, screenY - 22, healthWidth, 4);
    }
}
