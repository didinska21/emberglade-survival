export function createInput(canvas) {
  const input = { keys: new Set(), pressed: new Set(), mouse: { x: 0, y: 0, down: false, clicked: false, rightClicked: false } };
  const blocked = new Set([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (blocked.has(key)) event.preventDefault();
    if (!input.keys.has(key)) input.pressed.add(key);
    input.keys.add(key);
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => input.keys.clear());
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * canvas.width / rect.width;
    input.mouse.y = (event.clientY - rect.top) * canvas.height / rect.height;
  }
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerdown', (event) => {
    point(event); canvas.setPointerCapture?.(event.pointerId); input.mouse.down = true;
    if (event.button === 2) input.mouse.rightClicked = true; else input.mouse.clicked = true;
  });
  window.addEventListener('pointerup', () => { input.mouse.down = false; });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}

export function consume(input, key) {
  if (!input.pressed.has(key)) return false;
  input.pressed.delete(key);
  return true;
}

export function finishInputFrame(input) {
  input.pressed.clear(); input.mouse.clicked = false; input.mouse.rightClicked = false;
}
