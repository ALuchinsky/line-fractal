import SegmentsCollection  from './SegmentsCollection.js';

const scale = 0.02; // scale factor for drawing segments

const canvas = document.getElementById('drawCanvas');
const ctx = canvas.getContext('2d');


function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // map drawing to CSS pixels
    drawSample();
}

const seg_collection = new SegmentsCollection(ctx);
seg_collection.addSegment([0, 0, 1, 0, 1, 0]); // x1, y1, x2, y2, active, numGen


function drawSample() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    seg_collection.plotAll(canvas);
    document.getElementById('active_lbl').innerText = seg_collection.activeSegmentsIndices().length;
    document.getElementById('inactive_lbl').innerText = seg_collection.segments.filter(seg => seg[4] == 0).length;
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', resizeCanvas);

function random_min_max(min, max) {
    return Math.random() * (max - min) + min;
}

document.getElementById('addBtn').addEventListener('click', () => {
    // Placeholder action: draw a random line
    ctx.strokeStyle = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');
    ctx.lineWidth = 2 + Math.random()*4;
    seg_collection.addSegment([random_min_max(-10, 10), random_min_max(-10, 10),
                              random_min_max(-10, 10), random_min_max(-10, 10),
                              1, 0]);

    drawSample();
});

document.getElementById('clearBtn').addEventListener('click', () => {
    seg_collection.clear();
    drawSample();
});

document.getElementById('splitBtn').addEventListener('click', () => {
    if (seg_collection.segments.length > 0) {
        seg_collection.splitAllSegments();
        seg_collection.deleteIntersectingSegments();
        drawSample();
    }
});

document.getElementById('infoBtn').addEventListener('click', () => {
    console.log("Segments:", seg_collection.segments);
    console.log(seg_collection.segments);
    seg_collection.printAllSegments();
    });

document.getElementById('detectIntersectionsBtn').addEventListener('click', () => {
    console.log("Detecting intersections among segments...");
    seg_collection.deleteIntersectingSegments();
    drawSample();
});

