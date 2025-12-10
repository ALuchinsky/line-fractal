export default class Segment {
    constructor(x1, y1, x2, y2, color, lineWidth) {
        this.x1 = x1;
        this.y1 = y1;
        this.x2 = x2;
        this.y2 = y2;
        this.color = color;
        this.lineWidth = lineWidth;
        this.active = true;
    }

    set_active(active) {
        this.active = active;
    }

    angle() {
        return Math.atan2(this.y2 - this.y1, this.x2 - this.x1);
    }

    plot(ctx, width, height) {
        const scale =0.1;
        ctx.beginPath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.lineWidth;
        if (!this.active) {
            ctx.setLineDash([5, 5]);
        } else {
            ctx.setLineDash([]);
        }
        ctx.moveTo(scale * width * this.x1, scale * height * this.y1);
        ctx.lineTo(scale * width * this.x2, scale * height * this.y2);
        ctx.stroke();
    }

    print() {
        const x1_ = this.x1.toPrecision(3), y1_ = this.y1.toPrecision(3),
                x2_ = this.x2.toPrecision(3), y2_ = this.y2.toPrecision(3);
        console.log(`Segment: (${x1_}, ${y1_}) -> (${x2_}, ${y2_}),  active: ${this.active}`);
    }
}
