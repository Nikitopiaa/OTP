(() => {
  const card = document.querySelector('#triggerOffer');
  const showButton = document.querySelector('#showTriggerOffer');
  const screen = card.closest('.screen');
  const progress = card.querySelector('.trigger-offer-progress');
  const sweep = card.querySelector('.trigger-offer-sweep');
  const icon = card.querySelector('.trigger-offer-icon');
  const lightning = card.querySelector('.trigger-offer-lightning img');
  const copy = card.querySelector('.trigger-offer-copy');
  const chevron = card.querySelector('.trigger-offer-chevron');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const easing = {
    rise: 'cubic-bezier(.42,0,.76,.32)',
    reveal: 'cubic-bezier(.16,.85,.3,1)',
    press: 'cubic-bezier(.27,.03,.42,1)',
    release: 'cubic-bezier(.22,.64,.32,1)',
    inOut: 'ease-in-out',
    out: 'ease-out',
    pull: 'cubic-bezier(.33,.16,.66,.53)',
    exit: 'cubic-bezier(.36,.14,.7,.49)',
    shine: 'cubic-bezier(.28,.18,.66,.83)'
  };
  // Sampled spring curves from the Figma motion tracks.
  const settleSpring = 'linear(0,.0152,.0546,.1107,.1771,.2494,.3236,.3973,.4684,.5356,.598,.655,.7066,.7526,.7933,.829,.8599,.8865,.9092,.9283,.9443,.9576,.9685,.9774,.9845,.9901,.9945,.9979,1.0004,1.0022,1.0035,1.0043,1.0048,1.005,1.005,1.0049,1.0046,1.0043,1.004,1.0036,1.0032,1.0029,1.0025,1.0022,1.0019,1.0016,1.0014,1.0011,1.0009,1.0008,1.0006)';
  const iconSpring = 'linear(0,.0163,.0587,.1189,.1902,.2676,.3468,.4251,.5002,.5707,.6356,.6944,.7469,.7931,.8334,.8681,.8975,.9223,.9428,.9596,.9731,.9839,.9922,.9986,1.0033,1.0067,1.0089,1.0103,1.0109,1.0111,1.0109,1.0104,1.0097,1.0089,1.008,1.0071,1.0063,1.0054,1.0047,1.004,1.0033,1.0027,1.0022,1.0018,1.0014,1.0011,1.0008,1.0006,1.0004,1.0002)';
  const spring = curve => CSS.supports('animation-timing-function', curve) ? curve : easing.reveal;
  const translate = (x, y) => x + 'px ' + y + 'px';
  const scale = (x, y = x) => 'scale(' + x + ',' + y + ')';
  const rest = { x: 0, y: 0, sx: 1, sy: 1, opacity: 1 };
  let state = 'hidden';
  let pointer = null;
  let cardMotion = [];
  let visualMotion = [];

  function setState(next) {
    state = next;
    card.dataset.state = next;
    showButton.hidden = next !== 'hidden';
  }

  function pose() {
    const style = getComputedStyle(card);
    const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
    const [x = 0, y = 0] = style.translate === 'none' ? [] : style.translate.split(' ').map(parseFloat);
    return { x, y, sx: matrix.a, sy: matrix.d, opacity: Number(style.opacity) };
  }

  function applyPose(value) {
    card.style.translate = translate(value.x, value.y);
    card.style.transform = scale(value.sx, value.sy);
    card.style.opacity = value.opacity;
  }

  function stopCardMotion() {
    for (const animation of cardMotion) animation.cancel();
    cardMotion = [];
  }

  function frames(property, times, values, curves) {
    const duration = times.at(-1);
    return times.map((time, index) => ({
      [property]: values[index],
      offset: time / duration,
      easing: curves[index] || 'linear'
    }));
  }

  function animate(element, keyframes, duration, delay = 0) {
    return element.animate(keyframes, { duration, delay, fill: 'both' });
  }

  function track(element, property, times, values, curves, delay = 0) {
    return animate(element, frames(property, times, values, curves), times.at(-1), delay);
  }

  function playPhase(animations, endPose, onFinish) {
    cardMotion = animations;
    Promise.all(animations.map(animation => animation.finished)).then(() => {
      if (cardMotion !== animations) return;
      applyPose(endPose);
      stopCardMotion();
      onFinish();
    }).catch(() => {
      // An interrupted animation is replaced by the current gesture or a new show action.
    });
  }

  function animateLightning(times, angles, scales, curves, delay = 0) {
    const transformations = angles.map((angle, i) => 'rotate(' + angle + 'deg) ' + scale(scales[i]));
    visualMotion.push(track(lightning, 'transform', times, transformations, curves, delay));
  }

  function resetVisualMotion() {
    for (const animation of visualMotion) animation.cancel();
    visualMotion = [];
  }

  function startVisualMotion() {
    resetVisualMotion();
    const fill = track(progress, 'width', [0, 9419.782], ['1px', '100%'], ['linear'], 1568);
    visualMotion.push(fill);
    fill.finished.then(() => {
      if (visualMotion.includes(fill)) hide(true);
    }, () => {
      // Showing or dismissing the offer replaces the previous progress animation.
    });
    if (reducedMotion.matches) return;

    visualMotion.push(
      track(icon, 'opacity', [0, 168], [0, 1], [easing.reveal], 246.4),
      track(icon, 'transform', [0, 182], [scale(.83), scale(1)], [spring(iconSpring)], 246.4),
      track(copy, 'opacity', [0, 462], [0, 1], [easing.reveal], 288.35),
      track(chevron, 'opacity', [0, 350], [0, 1], [easing.reveal], 638.35),
      track(sweep, 'translate', [0, 985.6], [translate(0, 0), translate(card.offsetWidth + 195, 0)], [easing.shine], 1204),
      track(sweep, 'opacity', [0, 168, 742, 999.6], [0, 1, 1, 0], [easing.reveal, 'linear', easing.reveal], 1189.95)
    );
    animateLightning([0, 64.4, 127.4, 232.4, 354.2], [0, -4, 9, -2, 0], [1, 1.025, 1.14, 1.038, 1],
      ['ease-out', 'ease-in', 'ease-out', 'ease-in-out'], 1036);
  }

  function endPointer() {
    const previous = pointer;
    pointer = null;
    card.classList.remove('is-held');
    if (previous && card.hasPointerCapture(previous.id)) card.releasePointerCapture(previous.id);
  }

  function keepBottomInView() {
    const bottom = screen.getBoundingClientRect().bottom + 8;
    if (bottom > innerHeight) window.scrollBy({ top: bottom - innerHeight, behavior: 'instant' });
  }

  function show(event) {
    endPointer();
    stopCardMotion();
    keepBottomInView();
    card.hidden = false;
    setState('entering');
    if (event.detail === 0) card.focus({ preventScroll: true });
    startVisualMotion();
    if (reducedMotion.matches) {
      applyPose(rest);
      setState('resting');
      return;
    }

    const times = [0, 148.4, 347.2, 548.8, 792.4, 1036];
    const y = [174, 158, 16, -11, 2, 0];
    const sx = [.65, .68, .86, 1.065, .987, 1];
    const sy = [.72, .75, 1.14, .9, 1.025, 1];
    const settle = spring(settleSpring);
    applyPose({ x: 0, y: y[0], sx: sx[0], sy: sy[0], opacity: 0 });
    playPhase([
      track(card, 'translate', times, y.map(value => translate(0, value)),
        [easing.rise, easing.rise, easing.reveal, easing.inOut, settle]),
      track(card, 'transform', times, sx.map((value, i) => scale(value, sy[i])),
        [easing.rise, easing.reveal, easing.reveal, easing.inOut, settle]),
      track(card, 'opacity', [0, 246.4, 442.4], [0, .48, 1], [easing.rise, easing.reveal])
    ], rest, () => setState('resting'));
  }

  function press() {
    const initialPose = pose();
    stopCardMotion();
    applyPose(initialPose);
    setState('held');
    card.classList.add('is-held');
    card.style.transform = scale(.97);
    if (!reducedMotion.matches) {
      cardMotion = [track(card, 'transform', [0, 160],
        [scale(initialPose.sx, initialPose.sy), scale(.97)], [easing.press])];
    }
    return initialPose;
  }

  function move(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = (event.clientX - pointer.startX) / pointer.screenScale;
    const dy = (event.clientY - pointer.startY) / pointer.screenScale;
    if (!pointer.moved && Math.hypot(dx, dy) < 3) return;
    if (!pointer.moved) {
      stopCardMotion();
      card.style.transform = scale(.97);
    }
    pointer.moved = true;
    pointer.dx = dx;
    pointer.dy = dy;
    const x = pointer.origin.x + dx;
    const y = pointer.origin.y + dy;
    card.style.translate = translate(x, y);

    const down = dy > 0 && dy > Math.abs(dx) * 1.25;
    if (down || pointer.pulling) {
      stopCardMotion();
      const progress = down ? Math.min(1, dy / 16.64) : 0;
      const extra = down ? Math.max(0, Math.min(1, (dy - 16.64) / (146 - 16.64))) : 0;
      card.style.transform = scale(.97 - .005 * progress - .245 * extra);
      card.style.opacity = 1 - .09 * progress - .91 * extra;
    }
    pointer.pulling = down;
  }

  function release(dragged) {
    const current = pose();
    stopCardMotion();
    applyPose(current);
    setState('returning');
    if (reducedMotion.matches) {
      applyPose(rest);
      setState('resting');
      return;
    }
    const curves = [easing.release, easing.inOut, easing.out];
    if (dragged || Math.abs(current.x) > .5 || Math.abs(current.y) > .5) {
      const times = [0, 205, 305, 414];
      const x = Math.max(-4, Math.min(4, -current.x * .75 / 11.655));
      const y = Math.max(-5, Math.min(5, -current.y * 5 / 67));
      animateLightning(times, [0, 9, -3, 0], [1, 1.1, .97, 1], curves);
      playPhase([
        track(card, 'translate', times, [translate(current.x, current.y), translate(x, y), translate(-x / 3, -y * .3), translate(0, 0)], curves),
        track(card, 'transform', times, [scale(current.sx, current.sy), scale(1.018), scale(.996), scale(1)], curves),
        track(card, 'opacity', [0, 205, 414], [current.opacity, 1, 1], [easing.release, easing.out])
      ], rest, () => setState('resting'));
    } else {
      const times = [0, 87, 159, 257];
      playPhase([
        track(card, 'transform', times, [scale(current.sx, current.sy), scale(1.024), scale(.996), scale(1)], curves)
      ], rest, () => setState('resting'));
    }
  }

  function hide(automatic = false) {
    if (state === 'hidden' || state === 'exiting') return;
    const current = pose();
    endPointer();
    stopCardMotion();
    applyPose(current);
    setState('exiting');
    const finalPose = { x: 0, y: Math.max(146, current.y), sx: .72, sy: .72, opacity: 0 };
    const finish = () => {
      const restoreFocus = document.activeElement === card;
      card.hidden = true;
      resetVisualMotion();
      setState('hidden');
      if (restoreFocus) showButton.focus({ preventScroll: true });
    };
    if (reducedMotion.matches) {
      finish();
      return;
    }
    // When the timer ends, reproduce the initial downward pull as well as the exit.
    const times = automatic ? [0, 156, 493.923] : [0, 337.923];
    const positions = [translate(current.x, current.y), translate(finalPose.x, finalPose.y)];
    const scales = [scale(current.sx, current.sy), scale(.72)];
    const opacities = [current.opacity, 0];
    const curves = [easing.exit];
    if (automatic) {
      positions.splice(1, 0, translate(current.x, Math.min(finalPose.y, current.y + 16.64)));
      scales.splice(1, 0, scale(Math.min(.965, current.sx), Math.min(.965, current.sy)));
      opacities.splice(1, 0, Math.min(.91, current.opacity));
      curves.unshift(easing.pull);
    }
    playPhase([
      track(card, 'translate', times, positions, curves),
      track(card, 'transform', times, scales, curves),
      track(card, 'opacity', times, opacities, curves)
    ], finalPose, finish);
  }

  function releasePointer(event, cancelled = false) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (!cancelled) move(event);
    const { dx, dy, moved } = pointer;
    endPointer();
    if (!cancelled && dy >= 16 && dy > Math.abs(dx) * 1.25) hide();
    else release(moved);
  }

  showButton.addEventListener('click', show);
  keepBottomInView();
  card.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer || state === 'exiting') return;
    const origin = press();
    pointer = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      screenScale: screen.getBoundingClientRect().width / screen.offsetWidth,
      origin,
      dx: 0,
      dy: 0,
      moved: false,
      pulling: false
    };
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener('pointermove', move);
  card.addEventListener('pointerup', event => releasePointer(event));
  card.addEventListener('pointercancel', event => releasePointer(event, true));
  card.addEventListener('lostpointercapture', event => releasePointer(event, true));
  card.addEventListener('contextmenu', event => event.preventDefault());
  window.addEventListener('blur', () => {
    if (!pointer) return;
    const moved = pointer.moved;
    endPointer();
    release(moved);
  });
  // Keyboard activation mirrors a tap; the design specifies no navigation on tap.
  card.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state !== 'hidden' && state !== 'exiting') {
      event.preventDefault();
      endPointer();
      hide();
    } else if ((event.key === ' ' || event.key === 'Enter') && !event.repeat && !pointer && state !== 'exiting') {
      event.preventDefault();
      press();
    }
  });
  card.addEventListener('keyup', event => {
    if ((event.key === ' ' || event.key === 'Enter') && state === 'held' && !pointer) {
      event.preventDefault();
      card.classList.remove('is-held');
      release(false);
    }
  });
})();
