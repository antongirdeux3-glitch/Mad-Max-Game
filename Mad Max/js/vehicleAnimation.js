/*
 * Player vehicle sprite animation controller.
 * Sprite sheets: 8 direction rows; frames run left-to-right.
 * Row order: back, back-right, right, front-right, front,
 * front-left, left, back-left.
 */
class VehicleAnimation {
    constructor(configuration = {}) {
        this.frameSize = 128;
        this.drawWidth = configuration.drawWidth ?? 112;
        this.drawHeight = configuration.drawHeight ?? 112;
        this.sheets = {
            idle: this.loadSheet(configuration.idleSrc || "Assets/Auto_IDLE.webp"),
            driving: this.loadSheet(configuration.drivingSrc || "Assets/Auto_Driving.webp")
        };
        this.state = "idle";
        this.frame = 0;
        this.frameTimer = 0;
        this.directionRow = 2;
        this.fps = { idle: 4, driving: 10 };
    }

    loadSheet(source) {
        const image = new Image();
        image.src = source;
        image.onerror = () => console.error("Unable to load vehicle sprite sheet:", source);
        return image;
    }

    getDirectionRow(screenAngle) {
        const sector = Math.PI / 4;
        const normalized = ((screenAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        // Row 0 faces screen-up; row 2 right; row 4 down; row 6 left.
        return (Math.round(normalized / sector) + 2) % 8;
    }

    update(deltaTime, speed, screenAngle) {
        const nextState = Math.abs(speed) > 0.12 ? "driving" : "idle";
        if (nextState !== this.state) {
            this.state = nextState;
            this.frame = 0;
            this.frameTimer = 0;
        }

        this.directionRow = this.getDirectionRow(screenAngle);
        const frameCount = this.state === "idle" ? 4 : 8;
        const frameDuration = 1 / this.fps[this.state];
        this.frameTimer += Math.min(deltaTime, 0.05);
        while (this.frameTimer >= frameDuration) {
            this.frameTimer -= frameDuration;
            this.frame = (this.frame + 1) % frameCount;
        }
    }

    draw(context, screenX, screenY) {
        const sheet = this.sheets[this.state];
        if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return false;
        context.drawImage(
            sheet,
            this.frame * this.frameSize,
            this.directionRow * this.frameSize,
            this.frameSize,
            this.frameSize,
            screenX - this.drawWidth / 2,
            screenY - this.drawHeight / 2,
            this.drawWidth,
            this.drawHeight
        );
        return true;
    }
}
