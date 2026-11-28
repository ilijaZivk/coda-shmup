import type {SpreadShotData} from "../gameData/SpreadShotData.ts";

export default class SpreadUtils {
    // Angle offsets (in degrees, relative to the forward direction) of each bullet of a spread shot.
    // - 1 bullet: straight ahead
    // - angle < 360: bullets evenly spaced across the arc, the first and last ones on its edges
    // - angle >= 360: full circle, evenly spaced (the last bullet must not overlap the first one)
    static getOffsets(spread: SpreadShotData): number[] {
        const count: number = Math.max(1, Math.floor(spread.count));
        if (count === 1) {
            return [0];
        }

        const angle: number = Math.min(Math.max(spread.angle, 0), 360);
        const step: number = angle >= 360 ? 360 / count : angle / (count - 1);
        const start: number = angle >= 360 ? 0 : -angle / 2;

        return Array.from({length: count}, (_, i: number) => start + i * step);
    }
}
