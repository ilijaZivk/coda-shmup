import {GameObjects, Plugins, Physics, Scene} from "phaser";
import type {EnemiesData, EnemyData} from "../gameData/EnemiesData.ts";
import Health from "../components/Health.ts";
import Bullet from "../entities/Bullet.ts";
import Enemy from "../entities/Enemy.ts";
import Player from "../entities/Player.ts";
import GroupUtils from "../utils/GroupUtils.ts";
import GameConstants from "../GameConstants.ts";
import RegistryConstants from "../RegistryConstants.ts";

type EnemyPool = {
    data: EnemyData;
    group: Physics.Arcade.Group;
}

export default class EntityManager extends Plugins.ScenePlugin {
    public static readonly PLUGIN_KEY: string = 'EntityManager';
    public static readonly MAPPING_NAME: string = 'entityManager';

    // noinspection JSUnusedGlobalSymbols
    private readonly bulletGroupConfig = {
        classType: Bullet,
        maxSize: 256,
        runChildUpdate: true,
        createCallback: (bullet: GameObjects.GameObject) => {
            (bullet as Bullet).init();
        }
    }

    private _player: Player;
    private _playerBullets: Physics.Arcade.Group;
    // One pool per enemy type, as defined in the 'enemies' JSON
    private _enemyPools: EnemyPool[] = [];
    private _enemyBullets: Physics.Arcade.Group;

    constructor(scene: Scene, pluginManager: Plugins.PluginManager) {
        super(scene, pluginManager, EntityManager.PLUGIN_KEY);

        console.log("[EntityManager] Initialized");
    }

    destroy() {
        super.destroy();

        console.log("[EntityManager] Destroyed");
    }

    public initAndSpawnPlayer(): Player {
        this._playerBullets = this.scene!.physics.add.group(this.bulletGroupConfig);
        GroupUtils.populate(64, this._playerBullets);

        this._player = new Player(this.scene!, this.scene!.cameras.main.centerX, this.scene!.cameras.main.height - 128);
        this._player.init(this._playerBullets);

        console.log("[EntityManager] Player spawned");

        this.game!.events.emit(GameConstants.Events.PLAYER_SPAWNED_EVENT, this._player);

        return this._player;
    }

    public initEnemies() {
        this._enemyBullets = this.scene!.physics.add.group(this.bulletGroupConfig);
        GroupUtils.populate(256, this._enemyBullets);

        this._enemyPools = [];
        const enemiesData = this.scene!.cache.json.get('enemies') as EnemiesData;
        for (const data of Object.values(enemiesData)) {
            const group = this.scene!.physics.add.group({
                classType: Enemy,
                defaultKey: 'sprites',
                defaultFrame: data.texture,
                createCallback: (enemy) => {
                    (enemy as Enemy).init(this._enemyBullets, data);
                }
            });
            const pool: EnemyPool = {data, group};
            this._enemyPools.push(pool);

            // Spawn enemies of this type indefinitely
            this.scene!.time.addEvent({
                delay: data.spawn.delay,
                callback: this.spawnEnemy,
                args: [pool],
                callbackScope: this,
                loop: true
            });
        }

        console.log("[EntityManager] Enemies initialized");
    }

    public initGroupCollisions() {
        for (const {group} of this._enemyPools) {
            this.scene!.physics.add.overlap(this._playerBullets, group, (bullet, enemy) => {
                this.scene!.registry.inc(RegistryConstants.Keys.PLAYER_SCORE);

                (bullet as Bullet).disable();
                (enemy as Enemy).getComponent(Health)?.damage((bullet as Bullet).damage);
            });

            this.scene!.physics.add.overlap(this._player, group, (player, enemy) => {
                this.scene!.registry.inc(RegistryConstants.Keys.PLAYER_SCORE);

                const enemyHealth = (enemy as Enemy).getComponent(Health);
                enemyHealth?.damage(enemyHealth?.max);

                const playerHealth = (player as Player).getComponent(Health);
                playerHealth?.damage(1);

                this.scene?.cameras.main.shake(100, 0.03);
            });
        }

        this.scene!.physics.add.overlap(this._player, this._enemyBullets, (player, bullet) => {
            (bullet as Bullet).disable();
            (player as Player).getComponent(Health)?.damage((bullet as Bullet).damage);

            this.scene?.cameras.main.shake(100, 0.01);
        });

        console.log("[EntityManager] Group collisions initialized");
    }

    private spawnEnemy(pool: EnemyPool) {
        if (pool.group.countActive(true) >= pool.data.spawn.maxActive) {
            return;
        }

        const enemy = pool.group.get() as Enemy;
        if (!enemy) {
            return;
        }

        // Keep the whole oscillation of the enemy inside the screen
        const margin: number = 64 + (pool.data.movement.sine?.amplitude ?? 0);
        enemy.enable(Phaser.Math.Between(margin, this.scene!.cameras.main.width - margin), 0);

        this.game!.events.emit(GameConstants.Events.ENEMY_SPAWNED_EVENT, enemy);

        console.log("[EntityManager] Enemy spawned");
    }
}
