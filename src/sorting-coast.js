const vertexSource = `
  attribute vec2 aPosition;
  varying vec2 vUV;
  void main() {
    vUV = vec2(aPosition.x * .5 + .5, .5 - aPosition.y * .5);
    gl_Position = vec4(aPosition, 0., 1.);
  }
`;

const fragmentSource = `
  precision mediump float;
  uniform sampler2D uPlate;
  uniform float uTime;
  uniform float uHarbor;
  varying vec2 vUV;

  // Perspective compresses the painted crests toward the horizon.
  float seaDepth(float y) {
    return clamp((y - .346) / .2, 0., 1.);
  }

  void main() {
    vec2 uv = vUV;
    if (uHarbor > .5) {
      float wave = sin(uv.y * 125. + uv.x * 11. - uTime * 2.15);
      float ripple = sin(uv.x * 39. + uv.y * 240. + uTime * 1.7);
      float isCove = 1. - step(1.5, uHarbor);
      float shoreLine = .535 - .12 * uv.x;
      float nearFoam = isCove * (1. - smoothstep(.008, .041, abs(uv.y - shoreLine)));
      float surge = sin(uTime * 1.48 + uv.x * 8.) * .0047;
      vec3 plain = texture2D(uPlate, uv).rgb;
      vec3 water = texture2D(uPlate, uv + vec2(ripple * .0016, wave * .0033 + nearFoam * surge)).rgb;
      float blue = smoothstep(.023, .1, max(plain.b, plain.g) - plain.r);
      float shimmer = smoothstep(.67, 1., wave) * smoothstep(.05, .92, sin(uv.x * 89. - uv.y * 13. + uTime * .48));
      water += vec3(.81, .93, .87) * shimmer * .065 * blue;
      gl_FragColor = vec4(water, clamp(blue * .84 + nearFoam * .36, 0., .98));
      return;
    }
    float depth = seaDepth(uv.y);
    float swell = sin(sqrt(depth + .06) * 49. + sin(uv.x * 9.) * .9 - uTime * 1.45);
    float ripples = sin(uv.y * 198. + uv.x * 19. + uTime * 1.2);
    float amplitude = smoothstep(0., .19, depth) * mix(.00045, .0034, depth);
    vec2 drift = vec2(.33 * ripples + .24 * swell, .75 * swell + .22 * ripples) * amplitude;
    vec3 base = texture2D(uPlate, uv + drift).rgb;

    // Break each light crest into short patches, like reflections on rippled water.
    float light = sin(uv.x * 43. + uv.y * 19. + uTime * .54);
    float glint = smoothstep(.63, .98, swell) * smoothstep(.19, 1., light);
    base += vec3(.52, .69, .73) * glint * mix(.023, .074, depth);
    base -= vec3(.13, .25, .31) * smoothstep(.53, 1., -swell) * .075 * depth;

    // Pull the existing painted foam forward and let it draw back into the sea.
    // Keep the dry sand and its color underneath the very thin moving edge.
    float shore = .526 + .004 * sin(uv.x * 10.) + .0025 * sin(uv.x * 27.);
    float tide = sin(uTime * 1.13 + sin(uv.x * 7.) * .75);
    float runup = .002 + .0038 * tide;
    float foamZone = smoothstep(.475, .508, uv.y) * (1. - smoothstep(.543, .55, uv.y));
    vec3 wash = texture2D(uPlate, uv + vec2(drift.x, drift.y - runup)).rgb;
    base = mix(base, wash, foamZone * .62);
    float edge = abs(uv.y - shore - runup - .0014 * sin(uv.x * 62. + uTime * .9));
    float foam = (1. - smoothstep(.0005, .0021, edge)) * smoothstep(-.56, .76, light);
    base = mix(base, vec3(.92, .92, .81), foam * foamZone * (.18 + .12 * tide));

    float horizon = smoothstep(.349, .376, uv.y);
    float beach = 1. - smoothstep(.539, .549, uv.y);
    gl_FragColor = vec4(base, horizon * beach);
  }
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export async function animateCoast(canvas, plate, reduced, signal, view) {
  await plate.decode().catch(() => {});
  if (signal.aborted || !plate.naturalWidth) return;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return;
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (vertex && fragment) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  if (vertex) gl.deleteShader(vertex);
  if (fragment) gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(program, 'uPlate'), 0);
  gl.uniform1f(gl.getUniformLocation(program, 'uHarbor'), view === 'cove' ? 1 : view ? 2 : 0);
  const time = gl.getUniformLocation(program, 'uTime');

  let frame = 0;
  let lastDraw = -Infinity;
  function draw(now) {
    if (reduced.matches || document.hidden || gl.isContextLost()) return;
    frame = requestAnimationFrame(draw);
    if (now - lastDraw < 30) return;
    lastDraw = now;
    const width = Math.min(1500, Math.max(1, canvas.clientWidth));
    const height = Math.max(1, Math.round(width * canvas.clientHeight / Math.max(1, canvas.clientWidth)));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform1f(time, (now % 600000) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.dataset.live = 'true';
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches || document.hidden) delete canvas.dataset.live;
    else frame = requestAnimationFrame(draw);
  }
  reduced.addEventListener('change', sync, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    delete canvas.dataset.live;
  }, { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }, { once: true });
  sync();
}
