import  Segment  from './segment.js';
import SegmentsCollection  from './SegmentsCollection.js';

const canvas = document.getElementById('drawCanvas');
const ctx = canvas.getContext('2d');


function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // map drawing to CSS pixels
    drawSample();
}

const seg_collection = new SegmentsCollection();
seg_collection.addSegment(new Segment(50, 50, canvas.clientWidth - 10, canvas.clientHeight - 10, '#0000ff', 3));
seg_collection.addSegment(new Segment(50, canvas.clientHeight - 10, canvas.clientWidth - 10, 50, '#ff0000', 3));


function drawSample() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    seg_collection.plotAll(ctx);
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', resizeCanvas);

document.getElementById('addBtn').addEventListener('click', () => {
    // Placeholder action: draw a random line
    ctx.strokeStyle = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');
    ctx.lineWidth = 2 + Math.random()*4;
    seg_collection.addSegment(new Segment(Math.random() * canvas.clientWidth, Math.random() * canvas.clientHeight,
                                         Math.random() * canvas.clientWidth, Math.random() * canvas.clientHeight,
                                         ctx.strokeStyle, ctx.lineWidth));
    drawSample();
});

document.getElementById('clearBtn').addEventListener('click', () => {
    seg_collection.clear();
    drawSample();
});
