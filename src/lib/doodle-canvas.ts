import { Subscription } from 'rxjs';
import { getResize$ } from '@unsonet/rxjs-utils';

export class DoodleCanvas {
  public resizeSubscription!: Subscription;
  constructor() {
  }

  /*css-doodle*/
  // doodleCSS(icons) {
  //   const urls = icons.map(i => `url("${this.normalizeSvgStr(i)}")`).join(',\n    ');
  //   return `
  //           :doodle {
  //               @grid: 40 / 100% 100%;
  //               overflow: hidden;
  //               cell{
  //                   height: @rand(2.0em, 3.0em);
  //                   width: @rand(2.0em, 3.0em);
  //                   align-self: @pick(flex-start, flex-end, center);
  //                   justify-self: @pick(flex-start, flex-end, center);
  //               }
  //           }
  //           overflow: hidden;
  //           background-image: @pick(${urls});
  //           background-size: @rand(30%, 60%);
  //           background-repeat: no-repeat;
  //           background-position: @rand(20%, 100%) @rand(20%, 100%);
  //           opacity: @rand(0.5, 0.9);
  //           transform: translate( @rand(-25%, 25%), @rand(-25%, 25%)) rotate(@rand(-45deg, 45deg));
  //           transition: all 0.2s ease;
  //       `;
  // }
  /*end css-doodle*/

  normalizeSvgStr(str: string) {
    if (str.startsWith('data:image/svg+xml,')) {
      if (str.includes('<')) {
        return 'data:image/svg+xml,' + encodeURIComponent(str.split(',')[1]);
      }
      return str;
    }
    return `data:image/svg+xml,${encodeURIComponent(str)}`;
  }

  async init(options?: {
    canvas: HTMLCanvasElement,
    icons: Array<string>,
    disableResizeRedraw?: boolean;
    useViewportSize?: boolean;
    worldScale?: number;
    count?: number;
  }) {
    const {
      canvas,
      icons,
      count = 500,
      disableResizeRedraw = true,
      useViewportSize = true,
      worldScale = 2
    } = options || {};

    const ctx = canvas.getContext('2d')!;

    const images = await Promise.all(
      icons.map(src => this.loadImage(this.normalizeSvgStr(src)))
    );

    // =========================
    // WORLD STATE
    // =========================

    let world = {
      width: 0,
      height: 0,
      offsetX: 0,
      offsetY: 0
    };

    const placed: {
      x: number;
      y: number;
      r: number;
      img: HTMLImageElement;
      angle: number;
      alpha: number;
    }[] = [];

    function isOverlapping(x: number, y: number, r: number) {
      return placed.some(p => {
        const dx = p.x - x;
        const dy = p.y - y;
        return Math.sqrt(dx * dx + dy * dy) < p.r + r;
      });
    }

    const getSize = () => {
      if (useViewportSize) {
        return {
          width: window.innerWidth,
          height: window.innerHeight
        };
      }

      const rect = canvas.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height
      };
    };

    // =========================
    // GENERATE ONCE
    // =========================
    const generate = () => {
      placed.length = 0;

      for (let i = 0; i < count; i++) {
        let tries = 0;

        while (tries < 50) {
          const size = 18 + Math.random() * 22;

          const x = Math.random() * world.width;
          const y = Math.random() * world.height;

          if (!isOverlapping(x, y, size)) {
            placed.push({
              x,
              y,
              r: size,
              img: images[Math.floor(Math.random() * images.length)],
              angle: (Math.random() - 0.5) * Math.PI,
              alpha: 0.15 + Math.random() * 0.35
            });
            break;
          }

          tries++;
        }
      }
    };

    // =========================
    // DRAW ONLY
    // =========================
    const draw = () => {
      const { width, height } = getSize();

      canvas.width = width;
      canvas.height = height;

      ctx.clearRect(0, 0, width, height);

      ctx.save();
      ctx.translate(-world.offsetX, -world.offsetY);

      for (const p of placed) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;

        ctx.drawImage(p.img, -p.r / 2, -p.r / 2, p.r, p.r);

        ctx.restore();
      }

      ctx.restore();
    };

    // =========================
    // WORLD UPDATE
    // =========================
    const updateWorld = () => {
      const { width, height } = getSize();

      const worldW = width * worldScale;
      const worldH = height * worldScale;

      world.width = worldW;
      world.height = worldH;

      // world.offsetX = (worldW - width) / 2;
      // world.offsetY = (worldH - height) / 2;

      if (
        placed.length === 0 ||
        ((worldW / placed['worldW'] > worldScale) || (worldH / placed['worldH'] > worldScale)) ||
        ((placed['worldW'] / worldW > worldScale) || (placed['worldH'] / worldH > worldScale))
      ) {

        generate();
        placed['worldW'] = worldW;
        placed['worldH'] = worldH;
      }

      draw();
    };

    // =========================
    // START
    // =========================

    requestAnimationFrame(updateWorld);

    const observer = new ResizeObserver(() => {
      updateWorld();
    });

    observer.observe(canvas);

    if (useViewportSize) {

      this.resizeSubscription = getResize$().subscribe(() => {
        updateWorld();
      });

    }
  }

  loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((res, rej) => {
      const img = new Image();
      img.src = src;
      img.onload = () => res(img);
      img.onerror = (e) => {
        console.error('Image load error:', src);
        rej(e);
      };
    });
  }
}
