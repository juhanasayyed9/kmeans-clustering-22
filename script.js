
const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");
const slider = document.getElementById("k");
const label = document.getElementById("kLabel");
let points = [];
let centres = [];
let k = 3;
const colours = ["#e76f51", "#457b9d", "#2a9d8f", "#e9c46a", "#8d6abf"];

slider.addEventListener("input", () => {
  k = Number(slider.value);
  label.textContent = k;
});

function makePoints() {
  points = [];
  const groups = [[130,90],[400,230],[300,100],[170,240],[500,80]];
  for (let i = 0; i < 100; i++) {
    const g = groups[i % groups.length];
    points.push({
      x: g[0] + (Math.random() - 0.5) * 100,
      y: g[1] + (Math.random() - 0.5) * 80,
      group: -1
    });
  }
  centres = [];
  draw();
  document.getElementById("message").textContent = "New points generated. Click Run Clustering.";
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  points.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = p.group >= 0 ? colours[p.group] : "#9aa8ba";
    ctx.fill();
  });
  centres.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = colours[i];
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
  });
}

function distance(a, b) {
  return Math.sqrt((a.x-b.x)**2 + (a.y-b.y)**2);
}

function runKMeans() {
  if (!points.length) makePoints();
  k = Number(slider.value);
  centres = points.slice().sort(() => Math.random() - 0.5).slice(0, k)
    .map(p => ({x:p.x, y:p.y}));
  let changed = true, rounds = 0;
  while (changed && rounds < 100) {
    changed = false; rounds++;
    points.forEach(p => {
      let best = 0, smallest = Infinity;
      centres.forEach((c, i) => {
        const d = distance(p, c);
        if (d < smallest) { smallest = d; best = i; }
      });
      if (p.group !== best) { p.group = best; changed = true; }
    });
    const totals = centres.map(() => ({x:0,y:0,count:0}));
    points.forEach(p => {
      const t = totals[p.group]; t.x += p.x; t.y += p.y; t.count++;
    });
    totals.forEach((t, i) => {
      if (t.count) centres[i] = {x:t.x/t.count, y:t.y/t.count};
    });
  }
  draw();
  document.getElementById("message").textContent =
    "Clustering complete! " + k + " groups were created in " + rounds + " iterations.";
}
document.getElementById("generate").addEventListener("click", makePoints);
document.getElementById("cluster").addEventListener("click", runKMeans);
makePoints();
