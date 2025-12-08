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

function drawSample() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Simple sample content so you see the canvas works
    ctx.strokeStyle = '#2b8cff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(canvas.clientWidth - 10, canvas.clientHeight - 10);
    ctx.stroke();
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', resizeCanvas);

document.getElementById('actionBtn').addEventListener('click', () => {
    // Placeholder action: draw a random line
    ctx.strokeStyle = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');
    ctx.lineWidth = 2 + Math.random()*4;
    ctx.beginPath();
    ctx.moveTo(Math.random() * canvas.clientWidth, Math.random() * canvas.clientHeight);
    ctx.lineTo(Math.random() * canvas.clientWidth, Math.random() * canvas.clientHeight);
    ctx.stroke();
});
