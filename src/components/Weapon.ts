import {Physics} from 'phaser';
import {BulletData} from "../gameData/BulletData.ts";
import type {SpreadShotData} from "../gameData/SpreadShotData.ts";
import SpreadUtils from "../utils/SpreadUtils.ts";
import Bullet from "../entities/Bullet.ts";
import Entity from "../entities/Entity.ts";
import IComponent from "./IComponent.ts";

export default class Weapon implements IComponent {
    public enabled: boolean = true;

    private readonly _bullets: Physics.Arcade.Group;
    private readonly _bulletData: BulletData;
    private readonly _spreadOffsets: number[];

    // By default the weapon fires a single bullet straight ahead
    constructor(bullets: Physics.Arcade.Group, bulletData: BulletData, spread: SpreadShotData = {count: 1, angle: 0}) {
        if (!bullets) {
            console.error("Weapon 'bullets' group cannot be null or undefined");
        }

        this._bullets = bullets;
        this._bulletData = bulletData;
        this._spreadOffsets = SpreadUtils.getOffsets(spread);
    }

    public shoot(source: Entity) {
        if (!this.enabled)
            return;

        if (!this._bullets)
            return;

        for (const offset of this._spreadOffsets) {
            const bullet: Bullet = this._bullets.get() as Bullet;
            // The bullets pool is exhausted
            if (!bullet) {
                return;
            }

            // Get the direction of this bullet: the forward vector of the source entity, rotated by its offset
            const direction: Phaser.Math.Vector2 = new Phaser.Math.Vector2(1, 0)
                .rotate(source.rotation + Phaser.Math.DegToRad(offset));
            bullet.enable(source.x + direction.x * source.arcadeBody.radius, source.y + direction.y * source.arcadeBody.radius,
                direction.x * this._bulletData.speed, direction.y * this._bulletData.speed, this._bulletData);
        }
    }
}
