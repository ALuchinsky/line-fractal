import SegmentsCollection  from './SegmentsCollection.js';
import Zoomer from './zoomer.js';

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
    document.getElementById('inactive_lbl').innerText = seg_collection.actives.filter(active => !active).length;
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', resizeCanvas);

function random_min_max(min, max) {
    return Math.random() * (max - min) + min;
}

// document.getElementById('addBtn').addEventListener('click', () => {
//     // Placeholder action: draw a random line
//     ctx.strokeStyle = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');
//     ctx.lineWidth = 2 + Math.random()*4;
//     seg_collection.addSegment([random_min_max(-10, 10), random_min_max(-10, 10),
//                               random_min_max(-10, 10), random_min_max(-10, 10),
//                               1, 0]);

//     drawSample();
// });

var splitting_stopped = false


document.getElementById('clearBtn').addEventListener('click', () => {
    seg_collection.clear();
    seg_collection.addSegment([0, 0, 1, 0, 1, 0]); // reset with initial segment
    document.getElementById('n_splits_lbl').innerText = seg_collection.nSplits;
    // Reset split button
    splitting_stopped = false
    document.getElementById("warning_lbl").textContent = ""
    drawSample();
});


function splitAction() {
    if(splitting_stopped) {
        console.log("Splitting took too long, stopped")
        return;
    }
    const start_time = performance.now();
    if (seg_collection.coords.length > 0) {
        seg_collection.splitAllSegments();
        seg_collection.deleteIntersectingSegments();
        document.getElementById('n_splits_lbl').innerText = seg_collection.nSplits;
        drawSample();
    }
    const duration = performance.now() - start_time;
    // diable split button if duration > 5 second
    if (duration > 1000) {
        splitting_stopped = true;
        document.getElementById("warning_lbl").textContent = "stopped"
        console.log("Splitting took too long (" + duration.toFixed(2) + " ms). Disabling further splits.");
    }
}


document.getElementById('infoBtn').addEventListener('click', () => {
    console.log("seg_collection:", seg_collection);
    });

// document.getElementById('detectIntersectionsBtn').addEventListener('click', () => {
//     // console.log("Detecting intersections among segments...");
//     seg_collection.deleteIntersectingSegments();
//     drawSample();
// });

document.getElementById('zoom_left_btn').addEventListener('click', () => {
    seg_collection.zoomer.moveViewport(-5, 0);
    drawSample();
});

document.getElementById('zoom_right_btn').addEventListener('click', () => {
    seg_collection.zoomer.moveViewport(5, 0);
    drawSample();
});

document.getElementById('zoom_up_btn').addEventListener('click', () => {
    seg_collection.zoomer.moveViewport(0, 5);
    drawSample();
});

document.getElementById('zoom_down_btn').addEventListener('click', () => {
    seg_collection.zoomer.moveViewport(0, -5);
    drawSample();
});

document.getElementById('zoom_in_btn').addEventListener('click', () => {
    seg_collection.zoomer.zoom(1.2);
    drawSample();
});

document.getElementById('zoom_out_btn').addEventListener('click', () => {
    seg_collection.zoomer.zoom(0.8);
    drawSample();
});

document.getElementById('reset_view_btn').addEventListener('click', () => {
    seg_collection.zoomer.min_Ux = -20;
    seg_collection.zoomer.max_Ux = 20;
    seg_collection.zoomer.min_Uy = -20;
    seg_collection.zoomer.max_Uy = 20;
    drawSample();
});

document.getElementById('angleInput').addEventListener('change', (event) => {
    const angleDivisor = parseFloat(event.target.value);
    if (!isNaN(angleDivisor) && angleDivisor >= 2) {
        seg_collection.setSplittingAngle(Math.PI / angleDivisor);
    }
});

var dragging = false, start_offsetX, start_offsetY;


document.getElementById("drawCanvas").addEventListener("mouseup", (event) => {
    dragging = false
})

document.getElementById("drawCanvas").addEventListener("mousedown", (event) => {
    dragging = true;
    start_offsetX = event.offsetX; start_offsetY = event.offsetY;
})


document.getElementById("drawCanvas").addEventListener("mousemove", (event) => {
    const threshold = 0.1;
    const fact =210;
    if(dragging) {
        const dx = fact*(event.offsetX - start_offsetX)/canvas.width
        const dy = fact*(event.offsetY - start_offsetY)/canvas.height
        if(dx > -threshold || dx>threshold || dy<-threshold || dy>threshold) {
            seg_collection.zoomer.moveViewport(-dx, dy)
            drawSample()
            start_offsetX = event.offsetX
            start_offsetY = event.offsetY
        }
    }
})

document.getElementById("drawCanvas").addEventListener("click", splitAction)

document.getElementById("drawCanvas").addEventListener("wheel", (event) => {
    const threshold = 3
    const delta = event.deltaY
    if(delta < -threshold) {
        seg_collection.zoomer.zoom(1.1)
        drawSample()
    }
    if(delta > threshold) {
        seg_collection.zoomer.zoom(0.9)
        drawSample()
    }
})