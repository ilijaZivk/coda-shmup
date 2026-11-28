import type {BulletData} from "./BulletData.ts";
import type {SineMovementData} from "./SineMovementData.ts";
import type {SpreadShotData} from "./SpreadShotData.ts";

export type EnemiesData = {
    [key: string]: EnemyData
}

export type EnemyData = {
    // Frame of the 'sprites' atlas. The shoot animation uses the frames '<texture>-shoot0' and '<texture>-shoot1'
    texture: string;
    health: number;
    spawn: EnemySpawnData;
    movement: EnemyMovementData;
    weapon: EnemyWeaponData;
}

export type EnemySpawnData = {
    // Time between two spawns, in milliseconds
    delay: number;
    // No spawn while this many enemies of this type are alive
    maxActive: number;
}

export type EnemyMovementData = {
    // Vertical speed, in pixels per millisecond
    speed: number;
    // Optional: makes the enemy oscillate horizontally while moving down
    sine?: SineMovementData;
}

export type EnemyWeaponData = {
    // Each enemy waits a random delay between these two values, in milliseconds, between its shots
    minShootDelay: number;
    maxShootDelay: number;
    // Optional: a single bullet by default
    spread?: SpreadShotData;
    bullet: EnemyBulletData;
}

// JSON can't hold hexadecimal numbers: the color is a CSS string such as '#f25f5c'
export type EnemyBulletData = Omit<BulletData, 'color'> & {
    color: string;
}
