# Monis Workspace Builder

A 3D rental configurator for the Desent Solutions developer challenge. Start with a single desk or choose a furnished preset, then click a product in the scene to change it. The setup stays visible during checkout, so you can compare the itemized cost with what you built and return to editing without losing your choices.

## Approach

I used Next.js App Router, TypeScript and Tailwind CSS for the interface. React Three Fiber and Drei let me build the desk and accessories as reusable Three.js objects, with the desktop and everything on it moving together in standing mode. The scene renders on demand to avoid continuous rendering while idle.

One Zustand store drives the controls, scene and checkout. The product cards and rental summary use the same pricing function, so switching desk widths or billing periods updates both consistently.

## Run locally

Use Node.js 22 and npm. The demo needs no API keys or backend.

~~~sh
npm ci
npm run dev
~~~

Open [localhost:3000](http://localhost:3000) in a WebGL-capable browser. Run `npm run typecheck` and `npm run build` to verify the project. Use `npm start` to serve the production build after stopping the development server.

## Try it

- Choose **The Founder** to see a complete setup. Drag to orbit and scroll or pinch to zoom.
- Switch between **Sit** and **Stand**. On mobile, drag the panel handle down to expand the preview.
- Select an optional item and press Delete or Backspace, or tap its active card again to remove it. The desk always stays.
- Choose **Rent my setup** to review the price. **Confirm rental** simulates the final step. It does not create a booking or take payment.

## Demo pricing

Rates are in USD. Monthly prices equal four weekly payments. Finishes are included.

| Desk | 120 cm | 140 cm | 160 cm |
| --- | ---: | ---: | ---: |
| Electric | $6/week | $7/week | $8/week |
| Manual | $5/week | $6/week | $7/week |

Custom Setup starts at $7/week. The Essentials, The Founder and The Studio cost $22, $39 and $36 per week respectively. The laptop illustrates the stand.

## With more time

I'd support dual monitors with placement checks for smaller desks, save shareable setups, and test rendering performance on more physical phones. A production version would also check availability and prices against a rental service before confirmation.

## Assets

The ergonomic and task chair models and corresponding local thumbnail renders use CC0 models from [Innerscene ergonomic](https://www.innerscene.com/tools/library/3d-parts/ergonomic-mesh-task-chair-with-lumbar-adjustable-arms-and-he-c0ae4e6d) and [Innerscene task](https://www.innerscene.com/tools/library/3d-parts/office-task-chair-with-mesh-back-and-armrests-73dc5abe).
