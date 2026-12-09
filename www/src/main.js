(() => {
  "use strict";

  const canvas = document.getElementById("world");
  const ctx = canvas.getContext("2d", { alpha: false });
  const dayLabel = document.getElementById("day-count");
  const TILE = 32;
  const input = { keys: new Set(), touch: new Set() };
  const player = { x: 0, y: 0, speed: 142, facing: "down" };
  let width = innerWidth;
  let height = innerHeight;
  let lastFrame = 0;
  let elapsed = 0;

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  // Stable hash: the same world coordinates always produce the same terrain.
  function noise(x, y) {
    const value = Math.sin(x * 127.1 + y * 311.7 + 74.7) * 43758.5453123;
    return value - Math.floor(value);
  }

  function hasTree(x, y) {
    // Keep the spawn area clear.
    if (Math.abs(x) < 2 && Math.abs(y) < 2) return false;
    return noise(x, y) > 0.925;
  }

  function drawGround(tx, ty, sx, sy) {
    const n = noise(tx, ty);
    ctx.fillStyle = n > 0.52 ? "#344a35" : "#304631";
    ctx.fillRect(sx, sy, TILE, TILE);

    if (n > 0.36 && !hasTree(tx, ty)) {
      ctx.fillStyle = n > 0.75 ? "#60734a" : "#4b6340";
      ctx.fillRect(sx + 7 + Math.floor(n * 7), sy + 9, 2, 3);
      ctx.fillRect(sx + 20, sy + 21 + Math.floor(n * 4), 2, 2);
    }

    // Occasional small stones are decorative for now.
    if (n < 0.045 && !hasTree(tx, ty)) {
      ctx.fillStyle = "#687064";
      ctx.fillRect(sx + 13, sy + 16, 6, 4);
      ctx.fillStyle = "#899084";
      ctx.fillRect(sx + 14, sy + 15, 3, 2);
    }
  }

  function drawTree(sx, sy) {
    // Temporary geometric visuals; replace with owner-created sprites later.
    ctx.fillStyle = "rgba(13, 24, 15, .35)";
    ctx.fillRect(sx + 5, sy + 20, 25, 9);
    ctx.fillStyle = "#493b2a";
    ctx.fillRect(sx + 13, sy + 17, 8, 13);
    ctx.fillStyle = "#1d3b29";
    ctx.fillRect(sx + 3, sy + 7, 27, 19);
    ctx.fillStyle = "#285437";
    ctx.fillRect(sx + 7, sy + 3, 20, 18);
    ctx.fillStyle = "#386342";
    ctx.fillRect(sx + 12, sy + 1, 11, 12);
    ctx.fillStyle = "rgba(116, 148, 83, .35)";
    ctx.fillRect(sx + 9, sy + 8, 5, 3);
  }

  function drawPlayer() {
    const cx = width / 2;
    const cy = height / 2;
    // Shadow, backpack, body, and head are temporary geometry, not final art.
    ctx.fillStyle = "rgba(12, 20, 13, .45)";
    ctx.fillRect(cx - 9, cy + 10, 19, 5);
    ctx.fillStyle = "#8d6846";
    ctx.fillRect(cx - 11, cy + 1, 5, 10);
    ctx.fillStyle = "#76563d";
    ctx.fillRect(cx - 7, cy, 14, 14);
    ctx.fillStyle = "#d8bd8c";
    ctx.fillRect(cx - 6, cy - 10, 12, 11);
    ctx.fillStyle = "#49372a";
    ctx.fillRect(cx - 6, cy - 11, 12, 4);
    ctx.fillStyle = "#242b20";
    if (player.facing === "left") ctx.fillRect(cx - 5, cy - 5, 2, 2);
    else if (player.facing === "right") ctx.fillRect(cx + 3, cy - 5, 2, 2);
    else ctx.fillRect(cx + 2, cy - 5, 2, 2);
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    const cameraX = player.x - width / 2;
    const cameraY = player.y - height / 2;
    const startX = Math.floor(cameraX / TILE);
    const startY = Math.floor(cameraY / TILE);
    const endX = startX + Math.ceil(width / TILE) + 1;
    const endY = startY + Math.ceil(height / TILE) + 1;

    for (let ty = startY; ty <= endY; ty++) {
      for (let tx = startX; tx <= endX; tx++) {
        const sx = tx * TILE - cameraX;
        const sy = ty * TILE - cameraY;
        drawGround(tx, ty, sx, sy);
        if (hasTree(tx, ty)) drawTree(sx, sy);
      }
    }
    drawPlayer();
  }

  function isDown(set, ...values) {
    return values.some(value => set.has(value));
  }

  function update(dt) {
    let dx = 0;
    let dy = 0;
    if (isDown(input.keys, "ArrowUp", "w", "W") || input.touch.has("up")) dy -= 1;
    if (isDown(input.keys, "ArrowDown", "s", "S") || input.touch.has("down")) dy += 1;
    if (isDown(input.keys, "ArrowLeft", "a", "A") || input.touch.has("left")) dx -= 1;
    if (isDown(input.keys, "ArrowRight", "d", "D") || input.touch.has("right")) dx += 1;

    if (dx && dy) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }
    if (dx < 0) player.facing = "left";
    else if (dx > 0) player.facing = "right";
    else if (dy < 0) player.facing = "up";
    else if (dy > 0) player.facing = "down";

    player.x += dx * player.speed * dt;
    player.y += dy * player.speed * dt;

    elapsed += dt;
    dayLabel.textContent = String(1 + Math.floor(elapsed / 300)).padStart(2, "0");
  }

  function frame(timestamp) {
    const dt = Math.min((timestamp - lastFrame) / 1000 || 0, 0.05);
    lastFrame = timestamp;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  addEventListener("keydown", event => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
      event.preventDefault();
    }
    input.keys.add(event.key);
  }, { passive: false });
  addEventListener("keyup", event => input.keys.delete(event.key));
  addEventListener("blur", () => {
    input.keys.clear();
    input.touch.clear();
    document.querySelectorAll(".direction").forEach(button => button.classList.remove("pressed"));
  });
  addEventListener("resize", resize);

  document.querySelectorAll("[data-dir]").forEach(button => {
    const direction = button.dataset.dir;
    const release = () => {
      input.touch.delete(direction);
      button.classList.remove("pressed");
    };
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      input.touch.add(direction);
      button.classList.add("pressed");
      try { button.setPointerCapture(event.pointerId); } catch (_) {}
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", event => event.preventDefault());
  });

  resize();
  requestAnimationFrame(frame);
})();
