"""
Stellt Figuren aus den Gemini-Sheets frei (heller, einfarbiger Hintergrund → Transparenz).

Nur ein Werkzeug für die Entwicklung – das Spiel selbst braucht es nicht.
Aufruf:  python3 tools/cutout.py <sheet.png> --list            (gefundene Figuren auflisten)
         python3 tools/cutout.py <sheet.png> <x0,y0,x1,y1> <ziel.png> [--max-h 600] [--glass] [--tfg 60] [--frac 0.2] [--erode 1] [--holes 150]

Vorgehen: Hintergrundfarbe aus den Ecken schätzen; alles, was vom Rand aus
zusammenhängend nah an dieser Farbe liegt, wird transparent. An den Kanten wird
die Deckkraft weich ausgeblendet und der helle Hintergrund aus der Farbe
herausgerechnet, damit auf dunklen Räumen kein heller Saum bleibt.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

T_BG = 14    # bis hierhin sicher Hintergrund (RGB-Abstand)
T_FG = 46    # ab hier volle Deckkraft


def load(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    h, w, _ = im.shape
    k = 12
    corners = np.concatenate([im[:k, :k].reshape(-1, 3), im[:k, -k:].reshape(-1, 3),
                              im[-k:, :k].reshape(-1, 3), im[-k:, -k:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    return im, bg


def alpha_mask(im, bg, glass=False, t_fg=T_FG, holes=0):
    dist = np.sqrt(((im - bg) ** 2).sum(axis=2))
    if glass:
        # „Glas“: auch eingeschlossene helle Flächen werden durchscheinend
        # (für den WIMP; entfernt außerdem helle Bodenschatten)
        return np.clip((dist - T_BG) / (t_fg - T_BG), 0, 1).astype(np.float32)
    # Hintergrund = vom Rand aus erreichbare Pixel mit kleinem Abstand
    near = dist < T_FG
    lab, _ = ndimage.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    if holes:
        # eingeschlossene Hintergrundflächen ab `holes` Pixeln (Ringe, Lücken zwischen Ketten) ebenfalls frei
        sizes = ndimage.sum(np.ones_like(dist), lab, range(1, lab.max() + 1))
        border |= {i + 1 for i, sz in enumerate(sizes) if sz >= holes}
    outside = np.isin(lab, list(border))
    a = np.ones(dist.shape, np.float32)
    soft = np.clip((dist - T_BG) / (T_FG - T_BG), 0, 1)
    a[outside] = soft[outside]
    return a


def keep_main(a, frac=0.04):
    """Nur die Hauptfigur behalten (plus größere Teile wie Tempostriche), Reste anderer Figuren weg."""
    solid = ndimage.binary_dilation(a > 0.15, iterations=6)
    lab, n = ndimage.label(solid)
    if n <= 1:
        return a
    sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= frac * sizes.max()])
    return a * keep


def unblend(im, bg, a):
    aa = np.maximum(a, 1e-3)[..., None]
    rgb = (im - (1 - aa) * bg) / aa
    return np.clip(rgb, 0, 255)


def components(a, min_area=1500):
    solid = ndimage.binary_dilation(a > 0.5, iterations=12)
    lab, n = ndimage.label(solid)
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        area = (lab[sl] == i).sum()
        if area >= min_area:
            boxes.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, int(area)))
    return sorted(boxes, key=lambda b: (b[1] // 200, b[0]))


def cut(path, box, out, max_h=None, pad=6, glass=False, t_fg=T_FG, frac=0.04, erode=0, holes=0):
    im, bg = load(path)
    a = alpha_mask(im, bg, glass, t_fg, holes)
    x0, y0, x1, y1 = box
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(im.shape[1], x1 + pad), min(im.shape[0], y1 + pad)
    rgb = unblend(im, bg, a)[y0:y1, x0:x1]
    aa = keep_main(a[y0:y1, x0:x1], frac)
    if erode:
        # Kante minimal zurücknehmen gegen hellen Saum (z. B. an Haaren)
        aa = np.minimum(aa, ndimage.grey_erosion(aa, size=(2 * erode + 1, 2 * erode + 1)) * 0.5 + aa * 0.5)
    # auf den tatsächlich sichtbaren Bereich zuschneiden
    ys, xs = np.where(aa > 0.02)
    rgb, aa = rgb[ys.min():ys.max() + 1, xs.min():xs.max() + 1], aa[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    rgba = np.dstack([rgb, aa * 255]).astype(np.uint8)
    img = Image.fromarray(rgba, "RGBA")
    if max_h and img.height > max_h:
        img = img.resize((round(img.width * max_h / img.height), max_h), Image.LANCZOS)
    img.save(out, optimize=True)
    return img.size


if __name__ == "__main__" and sys.argv[1] != "--strip-shadow":
    src = sys.argv[1]
    if sys.argv[2] == "--list":
        im, bg = load(src)
        print("Hintergrund", bg.round())
        for b in components(alpha_mask(im, bg)):
            print(b)
    else:
        box = tuple(int(v) for v in sys.argv[2].split(","))
        mh = int(sys.argv[sys.argv.index("--max-h") + 1]) if "--max-h" in sys.argv else None
        tfg = int(sys.argv[sys.argv.index("--tfg") + 1]) if "--tfg" in sys.argv else T_FG
        fr = float(sys.argv[sys.argv.index("--frac") + 1]) if "--frac" in sys.argv else 0.04
        er = int(sys.argv[sys.argv.index("--erode") + 1]) if "--erode" in sys.argv else 0
        ho = int(sys.argv[sys.argv.index("--holes") + 1]) if "--holes" in sys.argv else 0
        print(cut(src, box, sys.argv[3], mh, glass="--glass" in sys.argv, t_fg=tfg, frac=fr, erode=er, holes=ho))


def strip_ground_shadow(path, band=0.3, dark=110):
    """Entfernt helle Bodenschatten unter einer Figur: In den unteren `band` der Zeilen bleibt nur,
    was zwischen der linken und rechten dunklen Konturlinie liegt; Zeilen ohne Kontur werden leer."""
    im = np.array(Image.open(path).convert("RGBA")).astype(np.float32)
    h = im.shape[0]
    lum = im[..., :3].mean(axis=2)
    outline = (lum < dark) & (im[..., 3] > 128)
    rows = [y for y in range(h) if outline[y].sum() >= 2]
    last = max(rows) if rows else h  # unterste Zeile mit Kontur = Unterkante der Figur
    y0 = int(h * (1 - band))
    up = np.where(outline[max(0, y0 - 15):y0].any(axis=0))[0]
    bounds = (up.min(), up.max()) if len(up) else None  # Startbreite aus den Zeilen knapp über dem Band
    for y in range(y0, h):
        xs = np.where(outline[y])[0]
        if y > last:
            im[y, :, 3] = 0
            continue
        if len(xs) >= 2:
            nb = (xs.min(), xs.max())
            # nur übernehmen, wenn die Kontur plausibel ist (nicht plötzlich viel schmaler)
            if bounds is None or (nb[1] - nb[0]) >= 0.8 * (bounds[1] - bounds[0]):
                bounds = nb
        if bounds:  # Zeilen mit lückenhafter Kontur nutzen die Grenzen der Zeile darüber
            im[y, :bounds[0], 3] = 0
            im[y, bounds[1] + 1:, 3] = 0
    ys = np.where(im[..., 3].max(axis=1) > 5)[0]
    Image.fromarray(im[: ys.max() + 1].astype(np.uint8), "RGBA").save(path, optimize=True)


if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[1] == "--strip-shadow":
    for f in sys.argv[2:]:
        strip_ground_shadow(f)
        print("ohne Bodenschatten:", f)
