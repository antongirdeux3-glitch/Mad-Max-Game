/*
 * Bighorn idle sprite sheet.
 * Source artwork: 2048x1152, 4 columns x 2 rows.
 * Each cell is 512x576; one view per direction.
 */
class VehicleAnimation {
    constructor(configuration = {}) {
        this.frameWidth = 512;
        this.frameHeight = 576;
        this.drawWidth = configuration.drawWidth ?? 116;
        this.drawHeight = configuration.drawHeight ?? 130;
        this.image = new Image();
        this.image.src = configuration.idleSrc || "Assets/Bighorn_Idle.webp";
        this.image.onerror = () => console.error("Unable to load Bighorn idle sheet:", this.image.src);
        this.directionIndex = 0;
    }

    getDirectionIndex(screenAngle) {
        const sector = Math.PI / 4;
        const normalized = ((screenAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        return (8 - Math.round(normalized / sector)) % 8;
    }

    update(_deltaTime, _speed, screenAngle) {
        this.directionIndex = this.getDirectionIndex(screenAngle);
    }

    draw(context, screenX, screenY) {
        if (!this.image.complete || this.image.naturalWidth === 0) return false;
        const col = this.directionIndex % 4;
        const row = Math.floor(this.directionIndex / 4);
        context.drawImage(
            this.image,
            col * this.frameWidth, row * this.frameHeight,
            this.frameWidth, this.frameHeight,
            screenX - this.drawWidth / 2, screenY - this.drawHeight / 2,
            this.drawWidth, this.drawHeight
        );
        return true;
    }
}
