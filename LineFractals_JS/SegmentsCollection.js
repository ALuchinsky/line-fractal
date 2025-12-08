import Segment from './segment.js';

export default class SegmentsCollection {
    constructor() {
        this.segments = [];
    }

    addSegment(segment) {
        this.segments.push(segment);
    }

    plotAll(ctx) {
        this.segments.forEach(segment => {
            segment.plot(ctx);
        });
    }

    clear() {
        this.segments = [];
    }
}
