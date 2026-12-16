PLAYER CAR SPRITE ASSETS

The vehicle animation controller expects these two files in this folder:

- Auto_IDLE.webp
- Auto_Driving.webp

Both are 128-pixel frame-cell sprite sheets with transparent backgrounds.

Auto_IDLE.webp:
- 512 x 1024 pixels
- 4 animation frames per direction
- 8 direction rows

Auto_Driving.webp:
- 1024 x 1024 pixels
- 8 animation frames per direction
- 8 direction rows

Direction rows, top to bottom:
1. Rear
2. Rear-right
3. Right side
4. Front-right
5. Front
6. Front-left
7. Left side
8. Rear-left

The player vehicle controller selects IDLE when absolute speed is at or below 0.12,
and DRIVING when absolute speed is above 0.12.
