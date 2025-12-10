
export default class SegmentsCollection {
    constructor(color = '#000000', lineWidth = 2) {
        // Array of Segment lines [0=sx, 1=sy, 2=ex, 3=ey, 4=active, 5=numGen]
        this.segments = [];
        this.color = color;
        this.lineWidth = lineWidth;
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
        this.segments.push(...newSegments);
        console.log("Total segments after split:", this.segments.length);
    }



    plotSegment(index, ctx, width, height, scale = 0.02) {
        const seg = this.segments[index];
        ctx.beginPath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.lineWidth;
        if (seg[4] == 0) {
            ctx.setLineDash([5, 5]);
        } else {
            ctx.setLineDash([]);
        }
        ctx.moveTo(scale * width * seg[0], scale * height * seg[1]);
        ctx.lineTo(scale * width * seg[2], scale * height * seg[3]);
        ctx.stroke();

    }

    plotAll(ctx, canvas, scale = 0.02) {
        const width = canvas.width;
        const height = canvas.height;
        this.segments.forEach((seg, index) => {
            this.plotSegment(index, ctx, width, height, scale);
        });
    }

    clear() {
        this.segments = [];
    }

    get_orientation(px1, py1, qx1, qy1, px2, py2) {
        let val = (qy1 - py1) * (px2 - qx1) - (qx1 - px1) * (py2 - qy1);
        if (val == 0) return 0; // Collinear
        return (val > 0) ? 1 : 2; // Clockwise or Counterclockwise
    }
    
    segmentsInterect(index1, index2) {
        const x1a = this.segments[index1][0];
        const y1a = this.segments[index1][1];
        const x1b = this.segments[index1][2];
        const y1b = this.segments[index1][3];

        const x2a = this.segments[index2][0];
        const y2a = this.segments[index2][1];
        const x2b = this.segments[index2][2];
        const y2b = this.segments[index2][3];

        let o1 = this.get_orientation(x1a, y1a, x1b, y1b, x2a, y2a);
        let o2 = this.get_orientation(x1a, y1a, x1b, y1b, x2b, y2b);
        let o3 = this.get_orientation(x2a, y2a, x2b, y2b, x1a, y1a);
        let o4 = this.get_orientation(x2a, y2a, x2b, y2b, x1b, y1b);

        // General case for strict intersection:
        // Both segments must 'straddle' the line of the other segment (orientations differ)
        // AND none of the points can be collinear (orientation != 0)
        if (o1 != 0 && o2 != 0 && o3 != 0 && o4 != 0 && o1 != o2 && o3 != o4) {
            return true;
        }

        // Excludes all boundary cases (endpoints touching or collinear overlap)
        return false;
    }

    deleteIntersectingSegments() {
        const n = this.segments.length;
        const toDelete = new Set();
        for (let i = 0; i < n; i++) {
            if(this.segments[i][4] == 0) continue; // skip inactive segments                
            for (let j = i + 1; j < n; j++) {
                if (this.segmentsInterect(i, j)) {
                    // console.log(`Segments ${i} and ${j} intersect and will be deleted.`);
                    toDelete.add(i);
                    toDelete.add(j);
                    continue;
                }
            }
        }
        // this.segments = this.segments.filter((seg, index) => !toDelete.has(index));
        toDelete.forEach(index => {
            this.segments[index][4] = 0; // mark as inactive
        });
    }
}
