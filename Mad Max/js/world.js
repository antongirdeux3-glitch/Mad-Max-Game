
/* =========================================
   WASTELAND - WORLD GENERATOR
   Phase 1 / Step 3
========================================= */

class WastelandWorld {

    constructor() {

        this.width = 24;
        this.height = 24;

        this.tileWidth = 64;
        this.tileHeight = 32;

        this.camera = {
            x: 12,
            y: 12
        };

        this.terrainColors = [
            "#987344",
            "#a27c4b",
            "#8e6b40",
            "#a58350",
            "#947044"
        ];

        // Environmental objects
        this.objects = [
            { x: 4, y: 4, type: "rock" },
            { x: 7, y: 3, type: "rock" },
            { x: 19, y: 5, type: "rock" },
            { x: 3, y: 15, type: "rock" },
            { x: 20, y: 17, type: "rock" },

            { x: 6, y: 8, type: "wreck" },
            { x: 17, y: 11, type: "wreck" },
            { x: 8, y: 19, type: "wreck" },

            { x: 19, y: 20, type: "ruin" },
            { x: 3, y: 20, type: "ruin" }
        ];
    }


    // =====================================
    // COORDINATE CONVERSION
    // =====================================

    worldToScreen(x, y) {

        return {
            x: (x - y) * (this.tileWidth / 2),
            y: (x + y) * (this.tileHeight / 2)
        };
    }


    // =====================================
    // DETERMINISTIC TERRAIN COLOR
    // =====================================

    getTerrainColor(x, y) {

        const index = Math.abs(
            (x * 17 + y * 31) % this.terrainColors.length
        );

        return this.terrainColors[index];
    }


    // =====================================
    // ROAD GENERATION
    // =====================================

    getRoadPosition(y) {

        return 11.5 + Math.sin(y * 0.35) * 2.2;
    }


    isRoad(x, y) {

        return Math.abs(
            x - this.getRoadPosition(y)
        ) < 1.2;
    }


    // =====================================
    // DRAW TERRAIN TILE
    // =====================================

    drawTile(x, y) {

        const position = this.worldToScreen(
            x - this.camera.x,
            y - this.camera.y
        );

        const screenX = GAME_WIDTH / 2 + position.x;
        const screenY = GAME_HEIGHT / 2 + position.y;

        const road = this.isRoad(x, y);

        ctx.fillStyle = road
            ? "#665441"
            : this.getTerrainColor(x, y);

        ctx.beginPath();

        ctx.moveTo(
            screenX,
            screenY - this.tileHeight / 2
        );

        ctx.lineTo(
            screenX + this.tileWidth / 2,
            screenY
        );

        ctx.lineTo(
            screenX,
            screenY + this.tileHeight / 2
        );

        ctx.lineTo(
            screenX - this.tileWidth / 2,
            screenY
        );

        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = road
            ? "#79664f"
            : "#84653f";

        ctx.lineWidth = 1;
        ctx.stroke();

        // Road markings
        if (road && (x + y) % 3 === 0) {

            ctx.fillStyle = "#b69a65";

            ctx.fillRect(
                screenX - 2,
                screenY - 1,
                4,
                2
            );
        }

        // Small desert stones
        if (!road && (x * 7 + y * 13) % 9 === 0) {

            ctx.fillStyle = "#c09a62";

            ctx.fillRect(
                screenX + 8,
                screenY - 3,
                3,
                2
            );
        }
    }


    // =====================================
    // OBJECT SHADOW
    // =====================================

    drawShadow(x, y, width, height) {

        ctx.fillStyle = "rgba(35, 25, 15, 0.35)";

        ctx.beginPath();

        ctx.ellipse(
            x,
            y,
            width,
            height,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }


    // =====================================
    // ROCKS
    // =====================================

    drawRock(x, y) {

        const p = this.worldToScreen(
            x - this.camera.x,
            y - this.camera.y
        );

        const sx = GAME_WIDTH / 2 + p.x;
        const sy = GAME_HEIGHT / 2 + p.y;

        this.drawShadow(sx, sy + 7, 15, 6);

        ctx.fillStyle = "#514438";

        ctx.beginPath();
        ctx.moveTo(sx - 15, sy + 3);
        ctx.lineTo(sx - 12, sy - 10);
        ctx.lineTo(sx - 4, sy - 20);
        ctx.lineTo(sx + 8, sy - 17);
        ctx.lineTo(sx + 16, sy - 5);
        ctx.lineTo(sx + 13, sy + 4);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#806b54";

        ctx.beginPath();
        ctx.moveTo(sx - 12, sy - 10);
        ctx.lineTo(sx - 4, sy - 20);
        ctx.lineTo(sx + 8, sy - 17);
        ctx.lineTo(sx + 3, sy - 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#a18a6b";

        ctx.fillRect(sx - 5, sy - 17, 4, 3);
    }


    // =====================================
    // ABANDONED VEHICLES
    // =====================================

    drawWreck(x, y) {

        const p = this.worldToScreen(
            x - this.camera.x,
            y - this.camera.y
        );

        const sx = GAME_WIDTH / 2 + p.x;
        const sy = GAME_HEIGHT / 2 + p.y;

        this.drawShadow(sx, sy + 7, 21, 10);

        // Car body
        ctx.fillStyle = "#633c2b";

        ctx.beginPath();
        ctx.moveTo(sx - 22, sy);
        ctx.lineTo(sx - 8, sy - 13);
        ctx.lineTo(sx + 17, sy - 7);
        ctx.lineTo(sx + 22, sy + 2);
        ctx.lineTo(sx + 5, sy + 12);
        ctx.lineTo(sx - 19, sy + 7);
        ctx.closePath();
        ctx.fill();

        // Roof
        ctx.fillStyle = "#94734d";

        ctx.beginPath();
        ctx.moveTo(sx - 10, sy - 8);
        ctx.lineTo(sx - 3, sy - 16);
        ctx.lineTo(sx + 11, sy - 11);
        ctx.lineTo(sx + 5, sy - 3);
        ctx.closePath();
        ctx.fill();

        // Broken windshield
        ctx.strokeStyle = "#282b2b";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(sx - 5, sy - 13);
        ctx.lineTo(sx + 3, sy - 5);
        ctx.stroke();

        // Wheels
        ctx.fillStyle = "#211e1b";

        ctx.fillRect(sx - 15, sy + 3, 7, 5);
        ctx.fillRect(sx + 10, sy - 4, 7, 5);
    }


    // =====================================
    // RUINED BUILDINGS
    // =====================================

    drawRuin(x, y) {

        const p = this.worldToScreen(
            x - this.camera.x,
            y - this.camera.y
        );

        const sx = GAME_WIDTH / 2 + p.x;
        const sy = GAME_HEIGHT / 2 + p.y;

        this.drawShadow(sx, sy + 10, 25, 12);

        // Front wall
        ctx.fillStyle = "#695344";

        ctx.beginPath();
        ctx.moveTo(sx - 20, sy - 5);
        ctx.lineTo(sx, sy + 6);
        ctx.lineTo(sx, sy - 23);
        ctx.lineTo(sx - 20, sy - 34);
        ctx.closePath();
        ctx.fill();

        // Side wall
        ctx.fillStyle = "#493b31";

        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.lineTo(sx + 22, sy - 5);
        ctx.lineTo(sx + 22, sy - 32);
        ctx.lineTo(sx, sy - 23);
        ctx.closePath();
        ctx.fill();

        // Roof
        ctx.fillStyle = "#897052";

        ctx.beginPath();
        ctx.moveTo(sx - 20, sy - 34);
        ctx.lineTo(sx + 2, sy - 45);
        ctx.lineTo(sx + 22, sy - 32);
        ctx.lineTo(sx, sy - 23);
        ctx.closePath();
        ctx.fill();

        // Dark entrance
        ctx.fillStyle = "#211d19";
        ctx.fillRect(sx - 14, sy - 21, 8, 16);
    }


    // =====================================
    // DRAW ENVIRONMENT OBJECT
    // =====================================

    drawObject(object) {

        switch (object.type) {

            case "rock":
                this.drawRock(object.x, object.y);
                break;

            case "wreck":
                this.drawWreck(object.x, object.y);
                break;

            case "ruin":
                this.drawRuin(object.x, object.y);
                break;
        }
    }


    // =====================================
    // RENDER COMPLETE WORLD
    // =====================================

    render() {

        ctx.fillStyle = "#493b2d";

        ctx.fillRect(
            0,
            0,
            GAME_WIDTH,
            GAME_HEIGHT
        );

        // Draw terrain and objects in depth order
        for (
            let sum = 0;
            sum < this.width + this.height - 1;
            sum++
        ) {

            for (let x = 0; x < this.width; x++) {

                const y = sum - x;

                if (y < 0 || y >= this.height) {
                    continue;
                }

                this.drawTile(x, y);

                // Objects are drawn at their world position
                for (const object of this.objects) {

                    if (object.x === x && object.y === y) {
                        this.drawObject(object);
                    }
                }
            }
        }
    }
}
