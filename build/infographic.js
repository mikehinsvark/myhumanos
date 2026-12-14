// Keep the image link usable on its own if a browser lacks native dialogs.
const trigger = document.querySelector('.altitude-preview');
const viewer = document.querySelector('#altitude-viewer');
if (typeof viewer.showModal === 'function') {
  const get = id => viewer.querySelector('#altitude-' + id);
  const stage = get('stage'), image = stage.querySelector('button'), poster = image.querySelector('img');
  const transcript = get('text'), mode = get('mode'), controls = get('zoom');
  const minus = get('minus'), plus = get('plus'), fit = get('fit');
  const scales = [1, 1.5, 2, 3, 4];
  const ratio = Number(poster.getAttribute('width')) / Number(poster.getAttribute('height'));
  let step = 0;

  // Center on the tapped detail, or retain the reading position for the toolbar.
  function scale(next, event) {
    if (!viewer.open || stage.hidden) return;
    const bounds = image.getBoundingClientRect();
    const view = stage.getBoundingClientRect();
    const tap = event?.detail > 0;
    const x = ((tap ? event.clientX : view.left + stage.clientWidth/2) - bounds.left) / bounds.width;
    const y = ((tap ? event.clientY : view.top + stage.clientHeight/2) - bounds.top) / bounds.height;
    step = Math.max(0, Math.min(next, scales.length - 1));
    const width = Math.floor(Math.min(view.width, view.height * ratio) * scales[step]);
    image.style.width = width + 'px';
    image.classList.toggle('enlarged', step !== 0);
    image.setAttribute('aria-label', step ? 'Fit entire image' : 'Enlarge infographic');
    minus.disabled = !step;
    plus.disabled = step === scales.length - 1;
    stage.scrollLeft = x * width - stage.clientWidth/2;
    stage.scrollTop = y * image.offsetHeight - stage.clientHeight/2;
  }
  minus.onclick = () => scale(step - 1);
  plus.onclick = () => scale(step + 1);
  fit.onclick = () => scale(0);
  // Touch uses the browser's scrolling. A mouse can also drag the enlarged poster.
  let drag, moved = false;
  image.onpointerdown = event => {
    moved = false;
    if (!step || event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = {x:event.clientX, y:event.clientY, left:stage.scrollLeft, top:stage.scrollTop};
    image.setPointerCapture(event.pointerId);
  };
  image.onpointermove = event => {
    if (!drag || !image.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx,dy) < 5) return;
    moved = true;
    image.classList.add('panning');
    stage.scrollLeft = drag.left - dx;
    stage.scrollTop = drag.top - dy;
  };
  image.onlostpointercapture = () => {
    drag = null;
    image.classList.remove('panning');
  };
  image.onclick = event => {
    if (!moved || !event.detail) scale(step ? 0 : 2, event);
  };
  poster.draggable = false;
  stage.addEventListener('click', event => {
    if (event.target === stage) viewer.close();
  });
  function textMode(on) {
    transcript.hidden = !on;
    stage.hidden = controls.hidden = on;
    mode.textContent = on ? 'View image' : 'Read text';
    if (on) {
      transcript.scrollTop = 0;
      transcript.focus({preventScroll:true});
    } else if (viewer.open) scale(step);
  }
  mode.onclick = () => textMode(transcript.hidden);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', viewer.id);
  trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    textMode(false);
    viewer.showModal();
    scale(0);
  });
  viewer.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || stage.hidden) return;
    if (event.key === '+' || event.key === '=') scale(step + 1);
    if (event.key === '-') scale(step - 1);
    if (event.key === '0') scale(0);
    const pan = {ArrowLeft:[-80,0],ArrowRight:[80,0],ArrowUp:[0,-80],ArrowDown:[0,80]};
    if (step && Object.hasOwn(pan,event.key)) {
      event.preventDefault();
      stage.scrollBy(...pan[event.key]);
    }
  });
  // Observe the dialog instead of the scroll pane to avoid resize loops with scrollbars.
  new ResizeObserver(() => scale(step)).observe(viewer);
}
