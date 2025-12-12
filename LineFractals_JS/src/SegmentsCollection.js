import Zoomer from "./zoomer.js";

import nj from "https://esm.sh/numjs";


export default class SegmentsCollection {
    constructor(ctx, color = '#000000', lineWidth = 2) {
        // Array of Segment lines [0=sx, 1=sy, 2=ex, 3=ey]
        this.coords = [];
        this.actives = [];
        this.numGens = [];
        this.color = color;
        this.lineWidth = lineWidth;
        this.zoomer = new Zoomer(ctx);
        this.nSplits = 0;
        this.timeHistory = [];
        this.splittingAngle = Math.PI / 12; // default splitting angle
    }

    setSplittingAngle(angle) {
        this.splittingAngle = angle;
        console.log(`Splitting angle set to ${ (180*angle/Math.PI).toFixed(2) } degrees.`);
    }

    addSegment(segment) {
        this.coords.push([segment[0], segment[1], segment[2], segment[3]]);
        this.actives.push(segment[4]);
        this.numGens.push(segment[5]);
    }

    angleOfSegment(index) {
        const seg = this.coords[index];
        return Math.atan2(seg[3] - seg[1], seg[2] - seg[0]);
    }

    printSegment(index) {
        const seg = this.coords[index];
        const x1_ = seg[0].toPrecision(3), y1_ = seg[1].toPrecision(3),
              x2_ = seg[2].toPrecision(3), y2_ = seg[3].toPrecision(3),
              angle = (180*this.angleOfSegment(index)/Math.PI).toFixed(0);
        console.log(
            `Segment ${index}: [${x1_}, ${y1_}]->[${x2_}, ${y2_}], active: ${this.actives[index]}, numGen: ${this.numGens[index]} angle: ${angle}`
        );
    }

    printAllSegments() {
        this.coords.forEach((seg, index) => {
            this.printSegment(index);
        });
    }

    splitSegment(index) {
        const phi0 = this.splittingAngle;
        if(!this.actives[index]) {
            return [];
        }
        const seg = this.coords[index];
        this.actives[index] = false; // set original segment to inactive
        const x_ = seg[2], y_ = seg[3]; // end point of original segment
        const phi = this.angleOfSegment(index);
        const newSeg1 = [x_, y_, x_ + Math.cos(phi + phi0), y_ + Math.sin(phi + phi0), 1, seg[5] + 1];
        const newSeg2 = [x_, y_, x_ + Math.cos(phi - phi0), y_ + Math.sin(phi - phi0), 1, seg[5] + 1];
        return [newSeg1, newSeg2];
    }

    activeSegmentsIndices() {
        return this.actives
            .map((active, index) => (active == 1 ? index : -1))
            .filter(index => index != -1);
    }


    splitAllSegments() {
        const start_time = performance.now();
        console.log("Splitting all active segments...");
        // list of active segments indices
        const activeIndices = this.activeSegmentsIndices();
        console.log("Active segments to split:", activeIndices);
        const newSegments = activeIndices.flatMap((index) => this.splitSegment(index));
        this.coords = newSegments.concat(this.coords);
        this.actives = newSegments.map(s => 1).concat(this.actives);
        this.numGens = newSegments.map(seg => seg[5]).concat(this.numGens);
        this.nSplits += 1;
        console.log("Total segments after split:", this.coords.length);
        this.timeHistory.push([this.nSplits, performance.now() - start_time]);
    }



    plotSegment(index, width, height) {
        const seg = this.coords[index];
        this.zoomer.plotSegment(
            seg[0], seg[1], seg[2], seg[3],
            this.actives[index],
            width, height
        );
    }

    plotAll(canvas) {
        const width = canvas.width;
        const height = canvas.height;
        this.coords.forEach((seg, index) => {
            this.plotSegment(index, width, height);
        });
    }

    clear() {
        this.coords = [[0, 0, 1, 0]];
        this.actives = [true];
        this.numGens = [0];
        this.nSplits = 0;
    }

    cross_product_2d(Ax, Ay, Bx, By, Cx, Cy) {
        return((By - Ay) * (Cx - Bx) - (Bx - Ax) * (Cy - By));
    }

    segmentsInterect(i, j) {
        const segI = this.coords[i];
        const segJ = this.coords[j];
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
        const n = this.coords.length;
        for (let i = 0; i < n; i++) {
            // Skip inactive segments
            if (!this.actives[i]) {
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
            this.actives[index] = false; // set to inactive
        });
    }
}
