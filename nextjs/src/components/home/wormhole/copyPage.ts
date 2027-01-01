/** Marks the link that has been clicked, so that its copy looks hovered, too. */
const HELD = 'data-held';

const isVisible = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};

const decode = (images: HTMLImageElement[], maxMs: number) =>
  Promise.race([
    Promise.allSettled(images.map((image) => image.decode())),
    new Promise((resolve) => window.setTimeout(resolve, maxMs)),
  ]);

/** Resolves once all images of a page that are on the screen can be shown, or after a while. */
export const decodeImages = (page: HTMLElement, maxMs: number) =>
  decode([...page.querySelectorAll('img')].filter(isVisible), maxMs);

/**
 * Fills a container of the size of the screen with a still copy of the page as it is now, which
 * stays when the page itself changes. Resolves once the copy can be shown.
 */
export async function copyPage(page: HTMLElement, container: HTMLElement, link: HTMLElement | null) {
  link?.setAttribute(HELD, '');
  const copy = page.cloneNode(true) as HTMLElement;
  link?.removeAttribute(HELD);
  copy.removeAttribute('style');

  const originals = [...page.querySelectorAll<HTMLElement>('*')];
  const copies = [...copy.querySelectorAll<HTMLElement>('*')];

  const images: HTMLImageElement[] = [];
  originals.forEach((original, i) => {
    const target = copies[i];
    if (original instanceof HTMLImageElement && isVisible(original)) {
      (target as HTMLImageElement).loading = 'eager';
      images.push(target as HTMLImageElement);
    }
    const isVideo = original instanceof HTMLVideoElement;
    if (!isVideo && !(original instanceof HTMLCanvasElement)) return;
    const picture = isVideo ? document.createElement('canvas') : (target as HTMLCanvasElement);
    if (isVideo) {
      picture.className = original.className;
      picture.style.cssText = original.style.cssText;
      picture.width = original.videoWidth;
      picture.height = original.videoHeight;
      target.replaceWith(picture);
    }
    if (isVisible(original) && picture.width && picture.height) picture.getContext('2d')?.drawImage(original, 0, 0);
  });

  // Scrolling, instead of moving the copy, keeps sticky elements in their place.
  const scroller = document.createElement('div');
  scroller.style.cssText = 'position:absolute;inset:0;overflow:hidden';
  scroller.append(copy);
  container.replaceChildren(scroller);
  scroller.scrollTop = window.scrollY;

  // Animations start again in a copy, so put them where they were.
  const nameOf = (animation: Animation, elements: HTMLElement[]) => {
    const effect = animation.effect as KeyframeEffect | null;
    const name = animation instanceof CSSAnimation ? animation.animationName : '';
    return `${elements.indexOf(effect?.target as HTMLElement)} ${effect?.pseudoElement} ${name}`;
  };
  if (typeof page.getAnimations === 'function') {
    const times = new Map(
      page.getAnimations({ subtree: true }).map((animation) => [nameOf(animation, originals), animation.currentTime])
    );
    for (const animation of copy.getAnimations({ subtree: true })) {
      const time = times.get(nameOf(animation, copies));
      if (time === undefined) animation.finish();
      else animation.currentTime = time;
    }
  }

  await decode(images, 150);
}
