export function loadFont(url) {
  return new Promise((resolve, reject) => {
    window.opentype.load(url, (error, font) => error ? reject(error) : resolve(font));
  });
}
