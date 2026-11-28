import type {BulletData} from '../gameData/BulletData.ts';
import type {EnemyData} from '../gameData/EnemiesData.ts';
import Entity from './Entity.ts';
import Health from "../components/Health.ts";
import Movement from "../components/Movement.ts";
import SinusoidalMovement from "../components/SinusoidalMovement.ts";
import Weapon from "../components/Weapon.ts";

export default class Enemy extends Entity {
    private _shootAnimationKey: string;
    private _textureFrame: string;
    private _shootTimerConfig: Phaser.Types.Time.TimerEventConfig;
    private _shootTimer: Phaser.Time.TimerEvent;

    public init(bulletsGroup: Phaser.Physics.Arcade.Group, data: EnemyData) {
        this._textureFrame = data.texture;
        this._shootAnimationKey = `${data.texture}Shoot`;

        const bulletData: BulletData = {
            ...data.weapon.bullet,
            color: Phaser.Display.Color.HexStringToColor(data.weapon.bullet.color).color
        };

        this.addComponent(new Health(data.health, this));
        this.addComponent(new Movement(data.movement.speed));
        this.addComponent(new Weapon(bulletsGroup, bulletData, data.weapon.spread));
        if (data.movement.sine) {
            this.addComponent(new SinusoidalMovement(data.movement.sine));
        }

        // Listen once per enemy, not on every enable(): pooled enemies are reused many times
        const health = this.getComponent(Health);
        health?.on(Health.CHANGE_EVENT, () => {
            this.setTintFill(0xffffff);

            if (health?.current == 0)
            {
                this.disableBody();
            }

            this.scene.time.delayedCall(50, () => {
                this.clearTint();

                if (health?.current == 0)
                {
                    this.disable();
                }
            });
        });

        this.angle = 90;

        this._shootTimerConfig = {
            delay: Phaser.Math.Between(data.weapon.minShootDelay, data.weapon.maxShootDelay),
            callback: this.shoot,
            callbackScope: this,
            loop: true
        };
        this._shootTimer = this.scene.time.addEvent(this._shootTimerConfig);

        // Create animation when enemy is about to shoot in the global animation manager
        if (!this.scene.anims.exists(this._shootAnimationKey)) {
            this.scene.anims.create({
                key: this._shootAnimationKey,
                frames: [
                    {key: 'sprites', frame: data.texture},
                    {key: 'sprites', frame: `${data.texture}-shoot0`},
                    {key: 'sprites', frame: `${data.texture}-shoot1`}
                ],
                frameRate: 4,
            });
        }

        this.arcadeBody.setCircle(this.displayWidth / 2);
    }

    public enable(x: number, y: number) {
        this.enableBody(true, x, y - this.displayHeight, true, true);
        this._shootTimer.reset(this._shootTimerConfig);
        this.getComponent(SinusoidalMovement)?.reset(x);

        // Restore health, in case the enemy is reused from the pool, without emitting events
        const health = this.getComponent(Health);
        health?.heal(health!.max, false);
    }

    public disable() {
        this.stop();
        this.removeAllListeners(Phaser.Animations.Events.ANIMATION_COMPLETE);

        this.disableBody(true, true);
        this._shootTimer.paused = true;
    }

    private shoot() {
        this.play(this._shootAnimationKey);
        this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
            this.setTexture('sprites', this._textureFrame);

            this.getComponent(Weapon)?.shoot(this);
            this.scene.sound.play('sfx_laser2');
        });
    }

    preUpdate(timeSinceLaunch: number, deltaTime: number) {
        super.preUpdate(timeSinceLaunch, deltaTime)

        // Destroy entities when out of screen
        if (this.y > this.scene.cameras.main.height + this.displayHeight) {
            this.disable();
        }

        // Enemies are slowed down while flashing after a hit
        const movementDeltaTime: number = this.isTinted ? deltaTime * 0.5 : deltaTime;
        this.getComponent(Movement)?.moveVertically(this, movementDeltaTime);
        this.getComponent(SinusoidalMovement)?.moveHorizontally(this, movementDeltaTime);
    }
}