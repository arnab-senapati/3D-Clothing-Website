import type { SpriteBox } from './data';

function loadIm(url: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = url;
  });
}

export async function cleanSheet(
  whiteUrl: string,
  cutUrl: string,
  boxes: SpriteBox[],
  doPockets: boolean
): Promise<string> {
  const [wIm, cIm] = await Promise.all([loadIm(whiteUrl), loadIm(cutUrl)]);
  const W = cIm.naturalWidth;
  const H = cIm.naturalHeight;
  const f = W / 3504;

  const wCv = document.createElement('canvas');
  wCv.width = W;
  wCv.height = H;
  const wCtx = wCv.getContext('2d');
  if (!wCtx) return cutUrl;
  wCtx.drawImage(wIm, 0, 0, W, H);
  const wData = wCtx.getImageData(0, 0, W, H).data;

  const cCv = document.createElement('canvas');
  cCv.width = W;
  cCv.height = H;
  const cCtx = cCv.getContext('2d');
  if (!cCtx) return cutUrl;
  cCtx.drawImage(cIm, 0, 0, W, H);
  const cImgData = cCtx.getImageData(0, 0, W, H);
  const cData = cImgData.data;

  const threshArea = 250 * f * f;

  for (const [sx, sy, sw, sh] of boxes) {
    const x0 = Math.max(0, Math.floor((sx - 30) * f));
    const x1 = Math.min(W - 1, Math.ceil((sx + sw + 30) * f));
    const y0 = Math.max(0, Math.floor((sy - 60) * f));
    const y1 = Math.min(H - 1, Math.ceil((sy + sh * 0.34) * f));

    if (doPockets) {
      const zw = x1 - x0 + 1;
      const vis = new Uint8Array(zw * (y1 - y0 + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const vi = (y - y0) * zw + (x - x0);
          if (vis[vi]) continue;
          const p = (y * W + x) * 4;
          if (cData[p + 3] === 0 || wData[p] < 253 || wData[p + 1] < 253 || wData[p + 2] < 253) continue;
          const q = [x, y];
          const comp: number[] = [];
          vis[vi] = 1;
          let head = 0;
          while (head < q.length) {
            const cx = q[head++];
            const cy = q[head++];
            comp.push((cy * W + cx) * 4);
            const nbs: [number, number][] = [
              [cx - 1, cy],
              [cx + 1, cy],
              [cx, cy - 1],
              [cx, cy + 1],
            ];
            for (const [nx, ny] of nbs) {
              if (nx < x0 || nx > x1 || ny < y0 || ny > y1) continue;
              const nvi = (ny - y0) * zw + (nx - x0);
              if (vis[nvi]) continue;
              const np = (ny * W + nx) * 4;
              if (cData[np + 3] > 0 && wData[np] >= 253 && wData[np + 1] >= 253 && wData[np + 2] >= 253) {
                vis[nvi] = 1;
                q.push(nx, ny);
              }
            }
          }
          if (comp.length > threshArea) {
            for (const pIdx of comp) cData[pIdx + 3] = 0;
          }
        }
      }
    }

    for (let pass = 0; pass < 4; pass++) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const p = (y * W + x) * 4;
          if (cData[p + 3] === 0) continue;
          const r = wData[p];
          const g = wData[p + 1];
          const b = wData[p + 2];
          const mn = Math.min(r, g, b);
          const mx = Math.max(r, g, b);
          if (mn >= 232 && mx - mn <= 16) {
            const hasZeroNb =
              (x > x0 && cData[p - 1] === 0) ||
              (x < x1 && cData[p + 7] === 0) ||
              (y > y0 && cData[p - W * 4 + 3] === 0) ||
              (y < y1 && cData[p + W * 4 + 3] === 0);
            if (cData[p + 3] < 225 || hasZeroNb) cData[p + 3] = 0;
          }
        }
      }
    }
  }

  cCtx.putImageData(cImgData, 0, 0);
  return new Promise((res) => {
    cCv.toBlob((blob) => res(blob ? URL.createObjectURL(blob) : cutUrl), 'image/webp', 0.92);
  });
}
