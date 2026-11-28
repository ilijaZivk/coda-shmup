import type {SineMovementData} from "../gameData/SineMovementData.ts";
import Entity from "../entities/Entity.ts";
import IComponent from "./IComponent.ts";

// Oscillates the entity horizontally around the X it started from, to be combined with a vertical Movement
export default class SinusoidalMovement implements IComponent {
    public enabled: boolean = true;

    private readonly _amplitude: number;
    private readonly _frequency: number;
    private _originX: number = 0;
    private _elapsedTime: number = 0;

    public get amplitude(): number {
        return this._amplitude;
    }

    public constructor(data: SineMovementData) {
        this._amplitude = data.amplitude;
        this._frequency = data.frequency;
    }

    // Restart the wave from the given X, needed when pooled entities are reused
    public reset(originX: number) {
        this._originX = originX;
        this._elapsedTime = 0;
    }

    // deltaTime is in milliseconds
    public moveHorizontally(entity: Entity, deltaTime: number) {
        if (!this.enabled)
            return;

        this._elapsedTime += deltaTime;
        entity.x = this._originX + this._amplitude * Math.sin(2 * Math.PI * this._frequency * this._elapsedTime / 1000);
    }
}
