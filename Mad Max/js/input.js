
/* =========================================
   WASTELAND - INPUT MANAGER
   Phase 1 / Step 4
========================================= */

class InputManager {

    constructor() {

        this.keys = {};

        window.addEventListener("keydown", (event) => {

            const key = event.key.toLowerCase();

            if (
                ["arrowup", "arrowdown",
                 "arrowleft", "arrowright", " "].includes(key)
            ) {
                event.preventDefault();
            }

            this.keys[key] = true;
        });

        window.addEventListener("keyup", (event) => {

            const key = event.key.toLowerCase();

            this.keys[key] = false;
        });

    }


    isDown(key) {

        return this.keys[key.toLowerCase()] === true;
    }


    isAccelerating() {

        return this.isDown("w") || this.isDown("arrowup");
    }


    isReversing() {

        return this.isDown("s") || this.isDown("arrowdown");
    }


    isTurningLeft() {

        return this.isDown("a") || this.isDown("arrowleft");
    }


    isTurningRight() {

        return this.isDown("d") || this.isDown("arrowright");
    }


    isHandbraking() {

        return this.isDown(" ");
    }

}
