# Unduck

DuckDuckGo's bang redirects are too slow. Add the following URL as a custom search engine to your browser. Enables all of DuckDuckGo's bangs to work, but much faster.

```
https://unduck.schandlserver.de?q=%s
```

Hosted at:

```
https://unduck.schandlserver.de/
```

## Development

```bash
bun install
bun run dev
```

Build for production:

```bash
bun run build
```

## Changes from the Original

- Added support for custom bangs (by `dev-bhaskar8`) and removed tracking.
- Refactored styles for improved layout and mobile responsiveness.
- Merged updates from `T3-Content/main` into `main`.
- Added custom hosting at `https://unduck.schandlserver.de/` with search URL `https://unduck.schandlserver.de?q=%s`.
- Typing an IPv6 address (e.g. `fd00::e228:6dff:fe01:1e14`) redirects directly to `http://[<address>]/`.

## How is it that much faster?

DuckDuckGo does their redirects server side. Their DNS is...not always great. Result is that it often takes ages.

I solved this by doing all of the work client side. Once you've visited https://unduck.schandlserver.de/ once, the JS is cached and will never need to be downloaded again. Your device does the redirects, not me.
