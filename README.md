# Doodle Canvas

Lightweight canvas-based background generator for rendering hundreds of randomly placed SVG icons without overlaps.

<img src="src/img/doodle-canvas.webp" width="100%" alt="Usage example">

Perfect for:

* Landing pages
* Hero sections
* Empty states
* Decorative backgrounds
* Dashboards
* Marketing websites

The library renders SVG icons onto an HTML canvas and automatically redraws on resize.

## Features

* 🎨 SVG icon support
* ⚡ Fast canvas rendering
* 📦 Zero framework dependency
* 🔄 Automatic resize handling
* 🚫 Prevents icon overlap
* 📱 Responsive
* 🌍 Configurable virtual world size
* 🖼 Supports SVG strings and SVG data URLs

---

## Installation

```bash
npm install @unsonet/doodle-canvas
```

---

## Basic Usage

### HTML

```html
<canvas id="background"></canvas>
```

### TypeScript

```ts
import { DoodleCanvas } from '@unsonet/doodle-canvas';

const canvas = document.getElementById('background') as HTMLCanvasElement;

const doodle = new DoodleCanvas();

await doodle.init({
  canvas,
  icons: [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" fill="#ff9800"/>
    </svg>`
  ]
});
```

---

## Angular Example

```ts
import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild
} from '@angular/core';

import { DoodleCanvas } from '@unsonet/doodle-canvas';

@Component({
  selector: 'app-root',
  template: `<canvas #canvas></canvas>`
})
export class AppComponent implements AfterViewInit {

  @ViewChild('canvas', { static: true })
  canvas!: ElementRef<HTMLCanvasElement>;

  async ngAfterViewInit() {

    const doodle = new DoodleCanvas();

    await doodle.init({
      canvas: this.canvas.nativeElement,
      icons: [
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
          <rect width="24" height="24" fill="#2196f3"/>
        </svg>`
      ]
    });
  }
}
```

---

## API

### `init(options)`

Initializes rendering.

```ts
await doodle.init(options);
```

### Options

| Option                | Type                | Default  | Description                                    |
| --------------------- | ------------------- | -------- | ---------------------------------------------- |
| `canvas`              | `HTMLCanvasElement` | required | Target canvas element                          |
| `icons`               | `string[]`          | required | SVG strings or SVG data URLs                   |
| `count`               | `number`            | `500`    | Number of icons to generate                    |
| `useViewportSize`     | `boolean`           | `true`   | Use viewport dimensions instead of canvas size |
| `worldScale`          | `number`            | `2`      | Virtual world scale used for icon placement    |
| `disableResizeRedraw` | `boolean`           | `true`   | Reserved for future use                        |

### Example

```ts
await doodle.init({
  canvas,
  icons,
  count: 1000,
  worldScale: 3,
  useViewportSize: true
});
```

---

## SVG Formats

### Raw SVG

```ts
const icons = [
  `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 24 24">
    <circle
      cx="12"
      cy="12"
      r="10"
      fill="red"/>
  </svg>
  `
];
```

### SVG Data URL

```ts
const icons = [
  'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg">...</svg>'
];
```

Both formats are automatically normalized internally.

---

## Responsive Behavior

When the viewport or canvas size changes:

1. The visible area is recalculated.
2. The world dimensions are updated.
3. Existing icons are reused when possible.
4. Icons are regenerated only when the world size changes significantly.

---

## Performance

Typical values:

| Icon Count | Performance       |
| ---------- | ----------------- |
| 100        | Excellent         |
| 500        | Excellent         |
| 1000       | Very Good         |
| 2000+      | Depends on device |

Recommended:

```ts
count: 300-1000
```

for most applications.

---

## Example

```ts
import { DoodleCanvas } from '@unsonet/doodle-canvas';

const canvas = document.querySelector('canvas')!;

const icons = [
  githubSvg,
  starSvg,
  heartSvg,
  rocketSvg
];

const doodle = new DoodleCanvas();

await doodle.init({
  canvas,
  icons,
  count: 800,
  worldScale: 2
});
```

---

## Browser Support

Modern browsers supporting:

* Canvas API
* ResizeObserver
* ES2020+

Including:

* Chrome
* Edge
* Firefox
* Safari

---

## License

MIT License.
