
/* =========================================
   WASTELAND - CAMERA SYSTEM
   Phase 1 / Step 4
========================================= */

class Camera {

    constructor() {

        this.x = 12;
        this.y = 12;

        // Camera follow smoothness
        this.smoothing = 5;
    }


    follow(target, deltaTime) {

        const factor = 1 - Math.exp(
            -this.smoothing * deltaTime
        );

        this.x += (target.x - this.x) * factor;
        this.y += (target.y - this.y) * factor;
    }

}
