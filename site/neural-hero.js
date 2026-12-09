(() => {
  const canvas = document.querySelector('#neural-network');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = 780;
  const height = 600;
  const red = '#ff4d5e';
  const blue = '#487bff';
  const hero = canvas.closest('.hero');
  const stage = hero.querySelector('.neural-stage');
  const labelGroup = stage.querySelector('.neural-labels');
  const titleLines = hero.querySelectorAll('.hero-line');
  const origin = [54, 306, 0];
  const fibres = [];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const repulsion = { x: 0, y: 0, targetX: 0, targetY: 0, amount: 0, engaged: false };
  const repulsionSpread = 78;
  let seed = 5673;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // A spline through authored knots preserves the shape of the main axons.
  function spline(knots, steps = 12) {
    const points = [];
    for (let segment = 0; segment < knots.length - 1; segment++) {
      const a = knots[Math.max(0, segment - 1)];
      const b = knots[segment];
      const c = knots[segment + 1];
      const d = knots[Math.min(segment + 2, knots.length - 1)];
      for (let step = 0; step < steps; step++) {
        const t = step / steps;
        points.push(b.map((value, axis) => {
          const previous = a[axis];
          const next = c[axis];
          const following = d[axis];
          return value + .5 * t * (next - previous + t * (
            2 * previous - 5 * value + 4 * next - following +
            t * (3 * value - previous - 3 * next + following)
          ));
        }));
      }
    }
    return [...points, knots.at(-1)];
  }

  function trace(points) {
    const distances = [0];
    for (let i = 1; i < points.length; i++) {
      const [x, y, z] = points[i];
      const [lastX, lastY, lastZ] = points[i - 1];
      distances.push(distances[i - 1] + Math.hypot(x - lastX, y - lastY, z - lastZ));
    }
    return { points, distances, length: distances.at(-1) };
  }

  function segmentAt(path, distance) {
    let low = 0;
    let high = path.distances.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (path.distances[middle] < distance) low = middle;
      else high = middle;
    }
    return low;
  }

  function pointOnSegment(path, index, distance) {
    const start = path.distances[index];
    const fraction = (distance - start) / (path.distances[index + 1] - start);
    return path.points[index].map((value, axis) => value + fraction * (path.points[index + 1][axis] - value));
  }

  function along(path, progress) {
    const distance = Math.max(0, Math.min(1, progress)) * path.length;
    return pointOnSegment(path, segmentAt(path, distance), distance);
  }

  function fibre(points, color, weight, opacity) {
    const path = { ...trace(points), color, weight, opacity };
    fibres.push(path);
    return path;
  }

  function grow(path, start, duration) {
    path.growthStart = start;
    path.growthDuration = duration;
  }

  // Each offshoot waits for its parent to reach their junction.
  function reaches(path, position) {
    const phase = Math.acos(1 - 2 * position) / Math.PI;
    return path.growthStart + phase * path.growthDuration;
  }

  const upper = fibre(spline([origin, [153, 285, 6], [257, 309, 28], [358, 273, 22],
    [460, 276, 18], [569, 250, 11], [677, 261, -12], [759, 238, -21]]), red, 2.25, .94);
  const lower = fibre(spline([origin, [147, 327, -9], [248, 319, -10], [346, 343, 14],
    [457, 319, 28], [564, 346, 17], [660, 332, -4], [752, 350, 5]]), blue, 2.25, .95);
  grow(upper, 0, 2150);
  grow(lower, 90, 2200);

  const branches = [
    { label: 'Biomedical imaging', stem: upper, join: .14, position: .77, side: -1, color: blue, knots: [
      [207, 231, -23], [280, 199, -35], [351, 137, -30], [461, 147, -12], [573, 111, 5], [734, 100, -6]
    ] },
    { label: 'Medical AI', stem: upper, join: .36, position: .72, side: -1, color: red, knots: [
      [366, 224, -6], [425, 202, 11], [524, 210, 19], [612, 180, 25], [738, 192, 10]
    ] },
    { label: 'Digital health', path: upper, color: red, position: .79, side: -1 },
    { label: 'Wearables', path: lower, color: blue, position: .79, side: -1 },
    { label: 'Biosensors', stem: lower, join: .40, position: .71, side: -1, color: red, knots: [
      [393, 393, 30], [473, 385, 40], [560, 428, 25], [638, 412, 12], [735, 418, -5]
    ] },
    { label: 'Clinical research', stem: lower, join: .19, position: .81, side: 1, color: blue, knots: [
      [254, 395, -21], [356, 444, -33], [424, 491, -25], [536, 482, -9], [613, 506, 4], [746, 477, 9]
    ] }
  ];

  for (const branch of branches) {
    if (branch.stem) {
      const { stem, join } = branch;
      const fork = along(stem, join);
      branch.path = fibre(spline([fork, ...branch.knots]), branch.color, 1.7, .87);
      grow(branch.path, reaches(stem, join) + 45, 560 + branch.path.length * 1.35);
      const point = stem.distances.findIndex(distance => distance >= join * stem.length);
      const prefix = stem.points.slice(0, point);
      branch.stemPoints = [...prefix, fork];
      branch.route = trace([...prefix, ...branch.path.points]);
    } else {
      branch.route = branch.path;
    }
    branch.glow = 0;

    const button = document.createElement('button');
    button.className = 'neural-label';
    button.type = 'button';
    button.dataset.tone = branch.color === red ? 'red' : 'blue';
    button.dataset.revealed = String(motion.matches);
    button.setAttribute('aria-label', branch.label);
    const labelText = document.createElement('span');
    labelText.className = 'neural-label-text';
    labelText.setAttribute('aria-hidden', 'true');
    labelText.textContent = branch.label;
    button.append(labelText);
    branch.button = button;
    branch.labelText = labelText;
    branch.revealAt = reaches(branch.path, branch.position);
    labelGroup.append(button);
  }

  // Fine strands follow their parent axon, then separate and fork at different depths.
  for (const { path } of branches) {
    for (let i = 0; i < 13; i++) {
      const phase = random() * Math.PI * 2;
      const start = random() * .51;
      const span = Math.min(1 - start, .26 + random() * .61);
      const spread = (random() - .5) * (start < .25 ? 54 : 38);
      const depth = (random() - .5) * 67;
      const points = Array.from({ length: 33 }, (_, step) => {
        const t = step / 32;
        const [x, y, z] = along(path, start + t * span);
        const envelope = Math.sin(t * Math.PI * .88);
        const ripple = Math.sin(t * 15 + phase) * 4 + Math.sin(t * 31 - phase) * 1.5;
        return [x + 6 * envelope * Math.sin(t * 5 + phase), y + envelope * (spread + ripple), z + depth * t];
      });
      const color = i % 4 === 1 ? (path.color === red ? blue : red) : path.color;
      const strand = fibre(points, color, .48 + random() * .68, .24 + random() * .38);
      grow(strand, reaches(path, start) + 25 + (i % 5) * 19, 220 + strand.length * 1.65);
      if (path === upper || path === lower) strand.stem = path;
    }

    for (let i = 0; i < 12; i++) {
      const progress = .18 + i * .064 + random() * .04;
      const start = along(path, progress);
      const [x, y, z] = start;
      const reach = Math.min(57 + random() * 125, 768 - x);
      const hand = i % 2 === 0 ? 1 : -1;
      const lift = hand * (16 + random() * 55);
      const depth = (random() - .5) * 88;
      const curl = (random() - .5) * 25;
      const offshoot = fibre(spline([start, [x + .32 * reach, y + .18 * lift, z + .3 * depth],
        [x + .67 * reach, y + .76 * lift, z + .55 * depth],
        [x + reach, y + lift + curl, z + depth]], 8), path.color, .65 + random() * .55, .25 + random() * .35);
      grow(offshoot, reaches(path, progress) + 35 + (i % 4) * 24, 180 + offshoot.length * 2.2);

      if (i % 3 !== 0) {
        const join = .50 + random() * .21;
        const fork = along(offshoot, join);
        const [fx, fy, fz] = fork;
        const forkReach = Math.min(35 + random() * 40, 773 - fx);
        const twig = fibre(spline([fork, [fx + forkReach * .46, fy + lift * .42, fz - 8],
          [fx + forkReach, fy + lift * .52 + curl, fz - 16]], 8), path.color, .58, .35);
        grow(twig, reaches(offshoot, join) + 30, 150 + twig.length * 2);
      }
    }
  }

  // These offshoots sweep left before returning to the network's down-right flow.
  const clinical = branches.at(-1).path;
  const descending = fibre(spline([
    along(clinical, .23), [307, 466, -21], [303, 506, -17], [288, 551, -13],
    [267, 588, -10], [249, 628, -7], [248, 651, -6], [263, 669, -5]
  ]), blue, 1.18, .68);
  grow(descending, reaches(clinical, .23) + 65, 270 + descending.length * 2);

  const forkPosition = .34;
  const descendingFork = fibre(spline([
    along(descending, forkPosition), [280, 553, -14], [249, 591, -10],
    [231, 623, -6], [228, 642, -4], [236, 650, -4]
  ]), red, .76, .52);
  grow(descendingFork, reaches(descending, forkPosition) + 45, 160 + descendingFork.length * 2);

  const outerOffshoot = fibre(spline([
    along(clinical, .35), [375, 482, -29], [364, 527, -24], [342, 570, -19],
    [328, 604, -17], [322, 630, -15], [333, 649, -12], [360, 657, -10]
  ]), blue, .87, .49);
  grow(outerOffshoot, reaches(clinical, .35) + 100, 210 + outerOffshoot.length * 2);

  const ordered = fibres.sort((a, b) => a.points[Math.floor(a.points.length / 2)][2] -
    b.points[Math.floor(b.points.length / 2)][2]);
  const growthDuration = Math.max(...fibres.map(path => path.growthStart + path.growthDuration));
  let growthElapsed = 0;
  let growthComplete = motion.matches;
  const junction = 126;
  let inlet = [];
  let rootY = 0;
  let verticalScale = .86;
  let leftSweep = 0;

  function sweepWeight(progress) {
    if (progress <= 0 || progress >= 1) return 0;
    return progress * (1 - progress) ** 3 * (1 - .55 * Math.exp(-12 * progress));
  }

  function projectNetwork([x, y, z]) {
    const perspective = 1 + z * (.0012 + pointer.x * .0003);
    const progress = (x - origin[0]) / (width - origin[0]);
    const descent = progress * (785 - 370 * progress) + 12 * Math.sin(progress * Math.PI);
    const horizontal = 30 + x * .922 - leftSweep * sweepWeight(progress);
    return [
      390 + (horizontal - 390) * perspective + pointer.x * z * .48,
      306 + (rootY - 306 + (y - origin[1] + descent) * verticalScale) * perspective + pointer.y * z * .36
    ];
  }

  function project(point, stem) {
    const projected = projectNetwork(point);
    const [x] = point;
    if (x < junction && inlet.length) {
      const t = Math.max(0, (x - origin[0]) / (junction - origin[0]));
      const step = t * (inlet.length - 1);
      const index = Math.min(inlet.length - 2, Math.floor(step));
      const fraction = step - index;
      for (let axis = 0; axis < 2; axis++) {
        projected[axis] += inlet[index][axis] + fraction * (inlet[index + 1][axis] - inlet[index][axis]);
      }
      if (stem) {
        const separation = stem === upper ? -5 : 5;
        projected[1] += separation * (1 - t) ** 2 / scaleY;
      }
    }

    if (repulsion.amount) {
      // Use screen pixels and a gradual falloff so nearby points drift together.
      const dx = projected[0] * scaleX + canvasOffsetX - repulsion.x;
      const dy = projected[1] * scaleY + canvasOffsetY - repulsion.y;
      const falloff = 1 + (dx * dx + dy * dy) / (repulsionSpread * repulsionSpread);
      const strength = .11 * repulsion.amount / (falloff * falloff * falloff);
      projected[0] += dx * strength / scaleX;
      projected[1] += dy * strength / scaleY;
    }
    return projected;
  }

  function fitInlet() {
    const axisPoint = x => projectNetwork([x, origin[1], 0]);
    // Start beyond the full hero canvas, independently of the inset label stage.
    const startX = (-30 - canvasOffsetX) / scaleX;
    const startY = (-4 - canvasOffsetY) / scaleY;
    const [endX, endY] = axisPoint(junction);
    const [beforeX, beforeY] = axisPoint(junction - 6);
    const across = endX - startX;
    const down = endY - startY;
    const shoulderX = startX + across * .81;
    const shoulderY = startY + down * .53;
    const slope = (endY - beforeY) / (endX - beforeX);
    const knots = [
      [startX, startY],
      [startX + across * .25, startY + down * .17],
      [startX + across * .57, startY + down * .28],
      [shoulderX, shoulderY],
      [endX, endY],
      // Extend the spline past the join so its tangent follows the original path.
      [2 * endX - shoulderX, shoulderY + 2 * (endX - shoulderX) * slope]
    ];
    const steps = 16;
    const points = spline(knots, steps).slice(0, -steps);
    inlet = points.map(([x, y], index) => {
      const [baseX, baseY] = axisPoint(origin[0] + index / (points.length - 1) * (junction - origin[0]));
      return [x - baseX, y - baseY];
    });
  }

  function stroke(points, from = 0, to = points.length - 1, stem, front) {
    if (front && front.index < from) return;
    const last = front ? Math.min(to, front.index) : to;
    ctx.beginPath();
    ctx.moveTo(...project(points[from], stem));
    const drawSegment = (start, end) => {
      // Sample the inlet independently of the branch knots.
      if (start[0] < junction || end[0] < junction) {
        const steps = Math.ceil(Math.abs(end[0] - start[0]) / 1.25);
        for (let step = 1; step < steps; step++) {
          const point = start.map((value, axis) => value + step / steps * (end[axis] - value));
          ctx.lineTo(...project(point, stem));
        }
      }
      ctx.lineTo(...project(end, stem));
    };
    for (let i = from + 1; i <= last; i++) drawSegment(points[i - 1], points[i]);
    if (front && last < to) drawSegment(points[last], front.point);
    ctx.stroke();
  }

  let deviceScale = 1;
  let scaleX = 1;
  let scaleY = 1;
  let canvasOffsetX = 0;
  let canvasOffsetY = 0;
  let labelSize = 16;
  const taper = [
    { from: 0, to: .60, weight: 1, opacity: 1 },
    { from: .60, to: .87, weight: .73, opacity: .79 },
    { from: .87, to: 1, weight: .41, opacity: .52 }
  ];

  function drawFibres() {
    for (const path of ordered) {
      let front;
      if (!growthComplete) {
        const phase = (growthElapsed - path.growthStart) / path.growthDuration;
        if (phase <= 0) continue;
        if (phase < 1) {
          const distance = (1 - Math.cos(phase * Math.PI)) * .5 * path.length;
          const index = segmentAt(path, distance);
          front = { index, point: pointOnSegment(path, index, distance) };
        }
      }
      const { points, color, weight, opacity } = path;
      const stem = path === upper || path === lower ? path : path.stem;
      ctx.strokeStyle = color;
      if (weight > 1.5) {
        ctx.lineWidth = weight * 3.1;
        ctx.globalAlpha = opacity * .13;
        stroke(points, 0, points.length - 1, stem, front);
      }
      for (const tip of taper) {
        ctx.lineWidth = weight * tip.weight;
        ctx.globalAlpha = opacity * tip.opacity;
        stroke(points, Math.round(tip.from * (points.length - 1)),
          Math.round(tip.to * (points.length - 1)), stem, front);
      }
    }
  }

  function drawActivation() {
    for (const branch of branches) {
      if (!branch.glow) continue;

      if (branch.stemPoints) {
        ctx.strokeStyle = branch.stem.color;
        ctx.lineWidth = 8;
        ctx.globalAlpha = branch.glow * .10;
        stroke(branch.stemPoints, 0, branch.stemPoints.length - 1, branch.stem);
      }

      ctx.strokeStyle = branch.color;
      for (const [weight, opacity] of [[17, .045], [10, .095], [5, .16], [2.65, .75]]) {
        ctx.lineWidth = weight;
        ctx.globalAlpha = branch.glow * opacity;
        stroke(branch.path.points, 0, branch.path.points.length - 1,
          branch.stem ? undefined : branch.path);
      }
    }
  }

  function layoutLabels() {
    for (const { button, path, position, side, revealAt } of branches) {
      if (button.dataset.revealed === 'false' && (growthComplete || growthElapsed >= revealAt)) {
        button.dataset.revealed = 'true';
        if (!scrambleTimer) scheduleScramble(450 + Math.random() * 400);
      }
      const [x, y] = project(along(path, position));
      const [beforeX, beforeY] = project(along(path, position - .09));
      const [afterX, afterY] = project(along(path, position + .09));
      const angle = Math.atan2((afterY - beforeY) * scaleY, (afterX - beforeX) * scaleX);
      const orientation = Math.abs(angle) > Math.PI / 2 ? angle - Math.sign(angle) * Math.PI : angle;
      const offset = side * (labelSize * .56 + 9 * scaleX);
      const left = x * scaleX - Math.sin(angle) * offset;
      const top = y * scaleY + Math.cos(angle) * offset;
      button.style.transform = `translate3d(${left}px, ${top}px, 0) translate(-50%, -50%) rotate(${orientation}rad)`;
    }
  }

  let visible = false;
  let frame = 0;
  let lastFrame = 0;
  let timer = 0;
  let scrambleTimer = 0;
  let scrambled = null;
  let signal = null;
  let signalIndex = 0;
  let hovered = null;
  let focused = null;
  let active = null;
  const signalOrder = [0, 4, 2, 5, 1, 3];

  function startSignal(branch) {
    signal = {
      start: performance.now(),
      path: branch.route,
      stem: branch.stem ?? branch.path,
      color: branch.color,
      duration: 2700 + branch.route.length * 6
    };
    requestDraw();
  }

  function drawSignal(time) {
    if (!signal) return;
    const phase = (time - signal.start) / signal.duration;
    if (phase >= 1) {
      signal = null;
      return;
    }
    if (phase < 0) return;
    const { path, color, stem } = signal;
    const progress = phase * .8 + phase * phase * (3 - 2 * phase) * .2;
    const brightness = Math.min(1, phase * 10, (1 - phase) * 9) * .68;
    const [x, y] = project(along(path, progress), stem);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 15);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'transparent');
    ctx.globalAlpha = brightness * .57;
    ctx.fillStyle = glow;
    ctx.fillRect(x - 15, y - 15, 30, 30);

    const trail = 21 / path.length;
    ctx.beginPath();
    ctx.moveTo(...project(along(path, Math.max(0, progress - trail)), stem));
    for (let i = 1; i <= 8; i++) {
      ctx.lineTo(...project(along(path, Math.max(0, progress - trail * (1 - i / 8))), stem));
    }
    ctx.lineWidth = 2.25;
    ctx.strokeStyle = color;
    ctx.globalAlpha = brightness * .71;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = brightness;
    ctx.fill();
  }

  function render(time) {
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scaleX * deviceScale, 0, 0, scaleY * deviceScale,
      canvasOffsetX * deviceScale, canvasOffsetY * deviceScale);
    ctx.lineCap = 'round';
    drawFibres();
    if (growthComplete) {
      drawActivation();
      drawSignal(time);
    }
    layoutLabels();
  }

  function animate(time) {
    frame = 0;
    const delta = lastFrame ? Math.min(60, time - lastFrame) : 16;
    lastFrame = time;
    if (!growthComplete) {
      growthElapsed += delta;
      if (growthElapsed >= growthDuration) {
        growthComplete = true;
        scheduleSignal(150);
      }
    }
    const ease = 1 - Math.exp(-delta / 125);
    const pointerEase = 1 - Math.exp(-delta / 290);
    pointer.x += (pointer.targetX - pointer.x) * pointerEase;
    pointer.y += (pointer.targetY - pointer.y) * pointerEase;
    if (Math.abs(pointer.targetX - pointer.x) <= .002) pointer.x = pointer.targetX;
    if (Math.abs(pointer.targetY - pointer.y) <= .002) pointer.y = pointer.targetY;

    const repulsionEase = 1 - Math.exp(-delta / 150);
    const repulsionTarget = repulsion.engaged ? 1 : 0;
    repulsion.x += (repulsion.targetX - repulsion.x) * repulsionEase;
    repulsion.y += (repulsion.targetY - repulsion.y) * repulsionEase;
    repulsion.amount += (repulsionTarget - repulsion.amount) * repulsionEase;
    if (Math.abs(repulsionTarget - repulsion.amount) <= .003) repulsion.amount = repulsionTarget;

    let settling = pointer.x !== pointer.targetX || pointer.y !== pointer.targetY ||
      repulsion.amount !== repulsionTarget || (repulsion.engaged &&
        (Math.abs(repulsion.targetX - repulsion.x) > .25 || Math.abs(repulsion.targetY - repulsion.y) > .25));
    for (const branch of branches) {
      const target = branch === active ? 1 : 0;
      branch.glow += (target - branch.glow) * ease;
      if (Math.abs(target - branch.glow) <= .005) branch.glow = target;
      else settling = true;
    }
    render(time);
    if (!growthComplete || signal || settling) requestDraw();
    else lastFrame = 0;
  }

  function requestDraw() {
    if (!frame && visible && !motion.matches) {
      frame = requestAnimationFrame(animate);
    }
  }

  function scheduleSignal(delay) {
    clearTimeout(timer);
    if (!visible || motion.matches || !growthComplete) return;
    timer = setTimeout(() => {
      const index = signalOrder[signalIndex++ % signalOrder.length];
      startSignal(branches[index]);
      scheduleSignal(signal.duration + 4000 + random() * 3800);
    }, delay);
  }

  function scheduleScramble(delay = 2000 + Math.random() * 2000) {
    clearTimeout(scrambleTimer);
    scrambleTimer = 0;
    if (scrambled) {
      delete scrambled.labelText.dataset.scramble;
      scrambled = null;
    }
    if (!visible || motion.matches || !branches.some(branch => branch.button.dataset.revealed === 'true')) return;

    scrambleTimer = setTimeout(() => {
      const candidates = branches.filter(branch =>
        branch.button.dataset.revealed === 'true' && branch !== hovered && branch !== focused
      );
      if (!candidates.length) {
        scheduleScramble();
        return;
      }
      const branch = candidates[Math.floor(Math.random() * candidates.length)];
      scrambled = branch;
      const letters = Array.from(branch.label.matchAll(/[a-z]/gi), match => match.index);
      const unchangedIndex = letters[Math.floor(Math.random() * letters.length)];

      function scrambleLetters(remaining) {
        branch.labelText.dataset.scramble = scrambleText(branch.label, unchangedIndex);
        scrambleTimer = setTimeout(() => {
          if (remaining > 1) scrambleLetters(remaining - 1);
          else scheduleScramble();
        }, 70);
      }

      scrambleLetters(3);
    }, delay);
  }

  function updateActive() {
    if (scrambled && (scrambled === hovered || scrambled === focused)) scheduleScramble();
    const next = hovered ?? focused;
    if (next === active) return;
    if (active) active.button.dataset.active = 'false';
    active = next;
    if (active) active.button.dataset.active = 'true';

    if (motion.matches) {
      for (const branch of branches) branch.glow = branch === active ? 1 : 0;
      render(performance.now());
    } else {
      requestDraw();
    }
  }

  function syncMotion() {
    if (motion.matches) growthComplete = true;
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    signal = null;
    Object.assign(pointer, { x: 0, y: 0, targetX: 0, targetY: 0 });
    repulsion.engaged = false;
    repulsion.amount = 0;
    for (const branch of branches) branch.glow = branch === active ? 1 : 0;
    scheduleSignal(2500);
    scheduleScramble();
    render(performance.now());
    requestDraw();
  }

  function fitNetwork(rect) {
    verticalScale = .86;
    leftSweep = 0;

    let lowest = rootY;
    for (const { points } of ordered) {
      for (const point of points) lowest = Math.max(lowest, projectNetwork(point)[1]);
    }
    const bottom = height - Math.max(10, labelSize) / scaleY;
    if (lowest > bottom) verticalScale *= (bottom - rootY) / (lowest - rootY);

    const titleBounds = Array.from(titleLines, line => line.getBoundingClientRect())
      .filter(line => line.top < rect.bottom && line.bottom > rect.top);
    if (!titleBounds.length) return;

    // Bend the fibres on the left of the network toward the headline's measured edge.
    // Include space for the stroke glow and the cursor-driven movement.
    let sweep = 590;
    const clearance = Math.max(20, labelSize * 1.65);
    for (const { points } of ordered) {
      for (const point of points) {
        const weight = sweepWeight((point[0] - origin[0]) / (width - origin[0]));
        if (!weight) continue;
        const [x, y] = projectNetwork(point);
        const screenY = rect.top + y * scaleY;
        for (const line of titleBounds) {
          if (screenY < line.top - 10 || screenY > line.bottom + 10) continue;
          const gap = rect.left + x * scaleX - line.right;
          sweep = Math.min(sweep, (gap - clearance) / (weight * scaleX));
        }
      }
    }
    leftSweep = sweep;
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const canvasRect = canvas.getBoundingClientRect();
    scaleX = rect.width / width;
    scaleY = rect.height / height;
    canvasOffsetX = rect.left - canvasRect.left;
    canvasOffsetY = rect.top - canvasRect.top;
    deviceScale = Math.min(window.devicePixelRatio || 1, 2);
    rootY = parseFloat(getComputedStyle(stage).paddingTop) / scaleY;
    labelSize = Math.max(8, Math.min(18, Math.max(10, 16 * scaleX), 32 * scaleY));
    fitNetwork(rect);
    fitInlet();
    labelGroup.style.setProperty('--neural-label-size', `${labelSize}px`);
    canvas.width = Math.round(canvasRect.width * deviceScale);
    canvas.height = Math.round(canvasRect.height * deviceScale);
    render(performance.now());
  }

  function distanceSquared(x, y, [ax, ay], [bx, by]) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const fraction = lengthSquared ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / lengthSquared)) : 0;
    return (x - ax - fraction * dx) ** 2 + (y - ay - fraction * dy) ** 2;
  }

  function branchAt({ target, clientX, clientY }) {
    if (!growthComplete) return null;
    const label = branches.find(branch => branch.button === target);
    if (label || target !== canvas) return label ?? null;
    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let closest = null;
    let threshold = Math.max(20 * scaleX, 16) ** 2;
    const screenPoint = (point, stem) => {
      const [px, py] = project(point, stem);
      return [px * scaleX, py * scaleY];
    };
    for (const branch of branches) {
      const points = branch.path.points;
      const stem = branch.stem ? undefined : branch.path;
      let start = screenPoint(points[0], stem);
      for (let i = 1; i < points.length; i++) {
        const end = screenPoint(points[i], stem);
        const score = distanceSquared(x, y, start, end) * (branch === hovered ? .80 : 1);
        if (score < threshold) {
          closest = branch;
          threshold = score;
        }
        start = end;
      }
    }
    return closest;
  }

  function hover(branch) {
    hovered = branch;
    stage.dataset.active = String(Boolean(branch));
    canvas.dataset.active = stage.dataset.active;
    updateActive();
  }

  hero.addEventListener('pointermove', event => {
    if (!visible || event.pointerType === 'touch') return;
    hover(branchAt(event));
    if (motion.matches) return;
    const rect = hero.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    pointer.targetX = .34 * (x / rect.width * 2 - 1);
    pointer.targetY = .34 * (y / rect.height * 2 - 1);
    if (!repulsion.amount) {
      repulsion.x = x;
      repulsion.y = y;
    }
    repulsion.targetX = x;
    repulsion.targetY = y;
    repulsion.engaged = true;
    requestDraw();
  });
  hero.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return;
    hover(null);
    pointer.targetX = 0;
    pointer.targetY = 0;
    repulsion.engaged = false;
    requestDraw();
  });
  hero.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') hover(branchAt(event));
  });

  for (const branch of branches) {
    branch.button.addEventListener('focus', () => {
      if (!branch.button.matches(':focus-visible')) return;
      hovered = null;
      focused = branch;
      updateActive();
    });
    branch.button.addEventListener('blur', () => {
      if (focused === branch) focused = null;
      updateActive();
    });
  }

  const sizing = new ResizeObserver(resize);
  sizing.observe(canvas);
  sizing.observe(stage);
  sizing.observe(hero.querySelector('.lead'));
  document.fonts.ready.then(resize);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && !document.hidden;
    syncMotion();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    const rect = canvas.getBoundingClientRect();
    visible = !document.hidden && rect.bottom > 0 && rect.top < innerHeight;
    syncMotion();
  });
  motion.addEventListener('change', syncMotion);
  resize();
})();
