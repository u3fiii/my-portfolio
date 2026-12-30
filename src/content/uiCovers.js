// Article headers share the small renditions used in the work grid.
export function uiThumbnail(name) {
  const base = `/images/work/ui/${name}`;
  return {
    illustration: name,
    image: `${base}-960.webp`,
    imageSrcSet: `${base}-480.webp 480w, ${base}-960.webp 960w`,
  };
}

export function uiCover(name, alt) {
  const src = `/images/work/ui/${name}-1600.webp`;
  return {
    illustration: name,
    src,
    srcSet: `${uiThumbnail(name).imageSrcSet}, ${src} 1600w`,
    alt,
    width: 1600,
    height: 900,
  };
}
