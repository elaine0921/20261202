const parkSketch = (p) => {
  p.setup = () => {
    const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
    canvas.elt.style.position = "fixed";
    canvas.elt.style.inset = "0";
    canvas.elt.style.zIndex = "5";
    canvas.elt.style.pointerEvents = "none";
    canvas.elt.style.background = "transparent";
    canvas.elt.setAttribute("aria-hidden", "true");
    initializeThreeScene();
  };

  p.draw = () => {
    p.clear();
    updateScene(Math.min(p.deltaTime / 1000, 0.05), p);
    drawStampOverlay(p);
  };

  p.keyPressed = () => {
    if ([p.UP_ARROW, p.DOWN_ARROW, p.LEFT_ARROW, p.RIGHT_ARROW].includes(p.keyCode)) return false;
  };

  p.keyReleased = () => {
    if ([p.UP_ARROW, p.DOWN_ARROW, p.LEFT_ARROW, p.RIGHT_ARROW].includes(p.keyCode)) return false;
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    resizeThreeScene();
  };
};

new p5(parkSketch);
