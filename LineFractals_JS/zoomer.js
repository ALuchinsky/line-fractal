export default class Zoomer {

    constructor(ctx) {
        // Viewport in user coordinates
        this.min_Ux = -20, this.max_Ux = 20;
        this.min_Uy = -20, this.max_Uy = 20;
        this.ctx = ctx;
    }

    plotSegment(x1, y1, x2, y2, activeQ, width, height) {
        console.log(`Zoomer viewport Ux:[${this.min_Ux}, ${this.max_Ux}] Uy:[${this.min_Uy}, ${this.max_Uy}]`);
        console.log(`Segment in user coords: [${x1}, ${y1}] -> [${x2}, ${y2}]`);
        console.log(`Canvas size: width=${width}, height=${height}`);
        if (
            Math.min(x1, x2) > this.max_Ux || Math.max(x1, x2) < this.min_Ux ||
           Math.min(y1, y2) > this.max_Uy || Math.max(y1, y2) < this.min_Uy
        )
        {
            return; // segment is outside the viewport
        }
        const cx1 = Math.min( Math.max( (x1 - this.min_Ux) / (this.max_Ux - this.min_Ux) * width, 0), width);
        const cy1 = height - Math.min( Math.max( (y1 - this.min_Uy) / (this.max_Uy - this.min_Uy) * height, 0), height);
        const cx2 = Math.min( Math.max( (x2 - this.min_Ux) / (this.max_Ux - this.min_Ux) * width, 0), width);
        const cy2 = height - Math.min( Math.max( (y2 - this.min_Uy) / (this.max_Uy - this.min_Uy) * height, 0), height);

        console.log(`Plotting segment in canvas coords: [${cx1.toFixed(2)}, ${cy1.toFixed(2)}] -> [${cx2.toFixed(2)}, ${cy2.toFixed(2)}]`);
 
        this.ctx.beginPath();
        this.ctx.moveTo(cx1, cy1);
        this.ctx.lineTo(cx2, cy2);
        this.ctx.strokeStyle = activeQ ? 'blue' : 'gray';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    moveViewport(dx, dy) {
        this.min_Ux += dx;
        this.max_Ux += dx;
        this.min_Uy += dy;
        this.max_Uy += dy;
    }

    zoom(factor) {
        const centerX = (this.min_Ux + this.max_Ux) / 2;
        const centerY = (this.min_Uy + this.max_Uy) / 2;
        const newWidth = (this.max_Ux - this.min_Ux) / factor;
        const newHeight = (this.max_Uy - this.min_Uy) / factor;

        this.min_Ux = centerX - newWidth / 2;
        this.max_Ux = centerX + newWidth / 2;
        this.min_Uy = centerY - newHeight / 2;
        this.max_Uy = centerY + newHeight / 2;
    }
}