const images = new Map();

export function decodeImage(src) {
  if (images.has(src)) return images.get(src).ready;
  const image = new Image();
  const entry = { image, decoded: false };
  images.set(src, entry);
  entry.ready = new Promise(resolve => {
    const finish = ok => {
      clearTimeout(deadline);
      if (ok) entry.decoded = true;
      else images.delete(src);
      resolve(ok);
    };
    const deadline = setTimeout(() => {
      image.removeAttribute('src');
      finish(false);
    }, 15000);
    image.src = src;
    image.decode().then(() => finish(true), () => {
      if (images.get(src) === entry) finish(false);
    });
  });
  return entry.ready;
}

export function imagesReady(sources) {
  return sources.every(src => images.get(src)?.decoded);
}

export function imageSources(root) {
  return [...root.querySelectorAll('img[src], image[href]')].map(image =>
    image.getAttribute('href') || image.src
  );
}

export function waitForImages(sources, onProgress) {
  return Promise.all(sources.map(src => decodeImage(src).then(ok => {
    onProgress?.();
    return ok;
  }))).then(results => results.every(Boolean));
}
