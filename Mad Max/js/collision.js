
/* =========================================
   WASTELAND - COLLISION SYSTEM
   Phase 1 / Step 5
========================================= */

class CollisionSystem {

    constructor() {

        this.vehicleRadius = 0.45;

        this.impactCooldown = 0;
        this.impactInterval = 0.65;

    }


    // =====================================
    // UPDATE COLLISION TIMER
    // =====================================

    update(deltaTime) {

        this.impactCooldown = Math.max(
        0,
            this.impactCooldown - deltaTime
        );

        this.vehicleImpactCooldown = Math.max(
        0,
            this.vehicleImpactCooldown - deltaTime
        );
    }


    // =====================================
    // OBSTACLE COLLISION
    // =====================================

    resolveObstacle(vehicle, object) {

        const obstacleRadii = {
            rock: 0.45,
            wreck: 0.65,
            ruin: 0.85
        };

        const obstacleRadius =
            obstacleRadii[object.type] || 0.5;

        const dx = vehicle.x - object.x;
        const dy = vehicle.y - object.y;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        const minimumDistance =
            this.vehicleRadius + obstacleRadius;

        if (distance >= minimumDistance) {
            return false;
        }

        // Prevent division by zero
        const safeDistance = Math.max(distance, 0.001);

        // Calculate collision direction
        const normalX = dx / safeDistance;
        const normalY = dy / safeDistance;

        // Push vehicle outside obstacle
        const overlap = minimumDistance - distance;

        vehicle.x += normalX * overlap;
        vehicle.y += normalY * overlap;

        // Stop vehicle on impact
        vehicle.speed = 0;

        return true;
    }


    // =====================================
    // WORLD BOUNDARY COLLISION
    // =====================================

    resolveBoundaries(vehicle, world) {

        const radius = 0.5;

        let collided = false;

        if (vehicle.x < radius) {
            vehicle.x = radius;
            collided = true;
        }

        if (vehicle.y < radius) {
            vehicle.y = radius;
            collided = true;
        }

        if (vehicle.x > world.width - radius) {
            vehicle.x = world.width - radius;
            collided = true;
        }

        if (vehicle.y > world.height - radius) {
            vehicle.y = world.height - radius;
            collided = true;
        }

        if (collided) {
            vehicle.speed = 0;
        }

        return collided;
    }


    // =====================================
    // VEHICLE COLLISION HANDLER
    // =====================================

    checkVehicle(vehicle, world, deltaTime) {

        this.update(deltaTime);

        let hit = false;

        // Check map boundaries
        if (this.resolveBoundaries(vehicle, world)) {
            hit = true;
        }

        // Check environmental objects
        for (const object of world.objects) {

            const collision = this.resolveObstacle(
                vehicle,
                object
            );

            if (collision) {
                hit = true;
            }
        }

        // Apply impact damage once per cooldown
        if (hit && this.impactCooldown <= 0) {

            vehicle.health = Math.max(
                0,
                vehicle.health - 5
            );

            this.impactCooldown = this.impactInterval;

            console.log(
                "Vehicle impact! Health:",
                vehicle.health
            );
        }

        return hit;
    }



resolveVehicleCollision(player, enemy) {
    if (enemy.isDestroyed || player.isDestroyed) return false;

    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const minimumDistance = 1.1;

    if (distance >= minimumDistance) return false;

    // Collision direction
    let normalX;
    let normalY;

    if (distance > 0.001) {
        normalX = dx / distance;
        normalY = dy / distance;
    } else {
        normalX = Math.cos(player.angle);
        normalY = Math.sin(player.angle);
    }

    // Calculate both vehicles' movement velocities
    const playerVX = Math.cos(player.angle) * player.speed;
    const playerVY = Math.sin(player.angle) * player.speed;

    const enemyVX = Math.cos(enemy.angle) * enemy.speed;
    const enemyVY = Math.sin(enemy.angle) * enemy.speed;

    // Calculate collision force
    const relativeVX = playerVX - enemyVX;
    const relativeVY = playerVY - enemyVY;

    const closingSpeed = Math.max(
        0,
        -(relativeVX * normalX + relativeVY * normalY)
    );

    // Push vehicles apart
    const overlap = minimumDistance - distance;

    const knockback = Math.min(closingSpeed * 0.08, 0.35);
    const separation = overlap + knockback;

    player.x += normalX * separation * 0.5;
    player.y += normalY * separation * 0.5;

    enemy.x -= normalX * separation * 0.5;
    enemy.y -= normalY * separation * 0.5;

    // Reduce speed and apply rebound
    const impulse = Math.min(closingSpeed * 0.75, 4);

    const playerHeadingX = Math.cos(player.angle);
    const playerHeadingY = Math.sin(player.angle);

    const enemyHeadingX = Math.cos(enemy.angle);
    const enemyHeadingY = Math.sin(enemy.angle);

    player.speed = player.speed * 0.35 +
        impulse * (normalX * playerHeadingX + normalY * playerHeadingY);

    enemy.speed = enemy.speed * 0.35 -
        impulse * (normalX * enemyHeadingX + normalY * enemyHeadingY);

    // Damage only once per impact cooldown
    if (this.vehicleImpactCooldown <= 0) {
        const damage = Math.min(
            20,
            3 + closingSpeed * 2
        );

        player.takeDamage(damage);
        enemy.takeDamage(damage);

        this.vehicleImpactCooldown = this.vehicleImpactInterval;

        console.log("Vehicle collision!", {
            impactSpeed: closingSpeed.toFixed(2),
            damage: damage.toFixed(1),
            playerHealth: player.health,
            enemyHealth: enemy.health
        });
    }

    return true;
}



}
