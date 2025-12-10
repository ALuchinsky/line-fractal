import Zoomer from "./zoomer.js";

export default class SegmentsCollection {
    constructor(ctx, color = '#000000', lineWidth = 2) {
        // Array of Segment lines [0=sx, 1=sy, 2=ex, 3=ey, 4=active, 5=numGen]
        this.segments = [];
        this.color = color;
        this.lineWidth = lineWidth;
        this.zoomer = new Zoomer(ctx);
    }

    addSegment(segment) {
        this.segments.push(segment);
    }

    angleOfSegment(index) {
        const seg = this.segments[index];
        return Math.atan2(seg[3] - seg[1], seg[2] - seg[0]);
    }

    printSegment(index) {
        const seg = this.segments[index];
        const x1_ = seg[0].toPrecision(3), y1_ = seg[1].toPrecision(3),
              x2_ = seg[2].toPrecision(3), y2_ = seg[3].toPrecision(3),
              angle = (180*this.angleOfSegment(index)/Math.PI).toFixed(0);
        console.log(
            `Segment ${index}: [${x1_}, ${y1_}]->[${x2_}, ${y2_}], active: ${seg[4]}, numGen: ${seg[5]} angle: ${angle}`
        );
    }

    printAllSegments() {
        this.segments.forEach((seg, index) => {
            this.printSegment(index);
        });
    }

    splitSegment(index, phi0 = Math.PI / 12) {
        const seg = this.segments[index];
        if (seg[4] == 0) {
            return [];
        }
        this.segments[index][4] = 0; // set original segment to inactive
        const x_ = seg[2], y_ = seg[3]; // end point of original segment
        const phi = this.angleOfSegment(index);
        const newSeg1 = [x_, y_, x_ + Math.cos(phi + phi0), y_ + Math.sin(phi + phi0), 1, seg[5] + 1];
        const newSeg2 = [x_, y_, x_ + Math.cos(phi - phi0), y_ + Math.sin(phi - phi0), 1, seg[5] + 1];
        return [newSeg1, newSeg2];
    }

    activeSegmentsIndices() {
        return this.segments
            .map((seg, index) => (seg[4] == 1 ? index : -1))
            .filter(index => index != -1);
    }

    splitAllSegments() {
        console.log("Splitting all active segments...");
        // list of active segments indices
        const activeIndices = this.activeSegmentsIndices();
        console.log("Active segments to split:", activeIndices);
        const newSegments = activeIndices.flatMap((index) => this.splitSegment(index));
        this.segments = newSegments.concat(this.segments);
        console.log("Total segments after split:", this.segments.length);
    }



    plotSegment(index, width, height) {
        const seg = this.segments[index];
        this.zoomer.plotSegment(
            seg[0], seg[1], seg[2], seg[3],
            seg[4],
            width, height
        );
    }

    plotAll(canvas) {
        const width = canvas.width;
        const height = canvas.height;
        this.segments.forEach((seg, index) => {
            this.plotSegment(index, width, height);
        });
    }

    clear() {
        this.segments = [];
    }

    cross_product_2d(Ax, Ay, Bx, By, Cx, Cy) {
        return((By - Ay) * (Cx - Bx) - (Bx - Ax) * (Cy - By));
    }

    segmentsInterect(i, j) {
        const segI = this.segments[i];
        const segJ = this.segments[j];
        const Ax = segI[0], Ay = segI[1], Bx = segI[2], By = segI[3];
        const Cx = segJ[0], Cy = segJ[1], Dx = segJ[2], Dy = segJ[3];

        const d1 = this.cross_product_2d(Ax, Ay, Bx, By, Cx, Cy);
        const d2 = this.cross_product_2d(Ax, Ay, Bx, By, Dx, Dy);
        const d3 = this.cross_product_2d(Cx, Cy, Dx, Dy, Ax, Ay);
        const d4 = this.cross_product_2d(Cx, Cy, Dx, Dy, Bx, By);

        if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
            ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
            return true; // segments intersect
        }
        return false; // segments do not intersect
    }
        

    deleteIntersectingSegments() {
        console.log("Deleting intersecting segments...");
        const toDelete = new Set();
        const n = this.segments.length;
        for (let i = 0; i < n; i++) {
            // Skip inactive segments
            if (this.segments[i][4] == 0) {
                continue;
            }
            for (let j = i + 1; j < n; j++) {
                if (this.segmentsInterect(i, j)) {
                    toDelete.add(i);
                    toDelete.add(j);
                }
            }
        }
        console.log("Segments to delete due to intersections:", Array.from(toDelete));
        // Making the segments inactive instead of deleting to preserve indices
        toDelete.forEach(index => {
            this.segments[index][4] = 0; // set to inactive
        });
    }
}
