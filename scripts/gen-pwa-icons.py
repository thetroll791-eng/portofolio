"""Generate ikon tab (favicon) + ikon PWA dari foto AD4M.

Sumber : public/spiderman-ad4m.jpg (4096x2304) — foto yang diunggah pengguna.
Crop   : dua kotak crop (koordinat piksel sumber) yang ditentukan dari posisi
         kepala pada foto:
           CROP_PORTRAIT — kepala + bahu, untuk ukuran >= 48px, apple-touch, PWA
           CROP_TIGHT    - kepala saja, untuk 16/32px supaya masih terbaca
Output di public/:
  favicon.ico (16/32/48), icon-16.png, icon-32.png,
  apple-touch-icon.png (180, opaque), icon-192.png, icon-512.png (sudut bulat),
  icon-maskable-192.png, icon-maskable-512.png (foto di dalam safe zone 80%).
Preview: scripts/assets/icon-preview.png (lembar kontak untuk pemeriksaan visual).

Pemakaian: python scripts/gen-pwa-icons.py
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
SRC = PUBLIC / "spiderman-ad4m.jpg"
PREVIEW = ROOT / "scripts" / "assets" / "icon-preview.png"

# Hasil scripts/icon-crop-analyze.py + icon-eyes-analyze.py:
#   kepala    : x ~1640-2340, y 284-~1230 (menunduk: kubah besar di atas mata)
#   pita mata : y 880-1000, pusat x ~2020 (piksel terang memotong area merah)
#   dada      : melebar mulai y ~1050
# CROP_PORTRAIT: kepala+bahu, pusat kepala tepat di tengah (sisi 1300)
# CROP_TIGHT   : wajah — kubah di atas, mata di tengah, dagu di tepi bawah (sisi 760)
# CROP_EYES    : mata lebih dominan untuk 16/32px (sisi 640)
CROP_PORTRAIT = (1370, 110, 2670, 1410)
CROP_TIGHT = (1640, 520, 2400, 1280)
CROP_EYES = (1700, 590, 2340, 1230)

BG_DARK = (7, 7, 11)
BG_DARK_SOFT = (20, 20, 32)


def crop(box: tuple[int, int, int, int], size: int, sharpen: bool = False) -> Image.Image:
    """Ambil crop persegi dari foto, kecilkan dengan LANCZOS, opsional pertajam."""
    img = Image.open(SRC).convert("RGB").crop(box)
    img = img.resize((size, size), Image.LANCZOS)
    if sharpen:
        img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=2))
    return img


def focus_head(img: Image.Image, dark: float = 0.42, blur_ratio: float = 0.03) -> Image.Image:
    """Kepala tajam + kontras, latar digelapkan & diburamkan (untuk ukuran kecil).

    Masker elips lembut di sekitar kepala supaya mata dan warna merah tetap
    terbaca di 16-48px meski latar collage komik ramai dan fotonya gelap
    (luminans kepala p50 = 62).
    """
    size = img.width
    bg = img.filter(ImageFilter.GaussianBlur(size * blur_ratio))
    bg = bg.point(lambda v: int(v * dark))
    fg = ImageEnhance.Contrast(img).enhance(1.35)
    fg = ImageEnhance.Brightness(fg).enhance(1.25)
    mask = Image.new("L", (size * 4, size * 4), 0)
    c = size * 2
    r = size * 4 * 0.40
    ImageDraw.Draw(mask).ellipse((c - r, c - r, c + r, c + r), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(size * 4 * 0.05)).resize((size, size), Image.LANCZOS)
    return Image.composite(fg, bg, mask)


def png_save(img: Image.Image, name: str, colors: int | None = 256) -> None:
    """Simpan PNG; foto besar dikuantisasi 256 warna (ukuran file jauh lebih kecil)."""
    out = PUBLIC / name
    if colors and img.width >= 128:
        img = img.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    img.save(out, optimize=True)
    print(f"OK {name:26s} {img.size[0]}x{img.size[1]}  {out.stat().st_size // 1024} KB")


def rounded_alpha(size: int, radius_ratio: float) -> Image.Image:
    """Masker sudut bulat (L) dengan supersampling 4x untuk tepi halus."""
    scale = 4
    mask = Image.new("L", (size * scale, size * scale), 0)
    r = int(size * radius_ratio * scale)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size * scale - 1, size * scale - 1), radius=r, fill=255
    )
    return mask.resize((size, size), Image.LANCZOS)


def with_rounded_corners(img: Image.Image, radius_ratio: float) -> Image.Image:
    out = img.convert("RGBA")
    out.putalpha(rounded_alpha(img.width, radius_ratio))
    return out


def radial_bg(size: int) -> Image.Image:
    """Tile gelap dengan gradasi radial lembut (latar ikon maskable)."""
    small = Image.new("RGB", (64, 64))
    px = small.load()
    for y in range(64):
        for x in range(64):
            dx = (x - 32) / 40.0
            dy = (y - 24) / 40.0
            t = max(0.0, 1.0 - (dx * dx + dy * dy) ** 0.5)
            px[x, y] = tuple(int(a + (b - a) * t) for a, b in zip(BG_DARK, BG_DARK_SOFT))
    return small.resize((size, size), Image.BICUBIC).convert("RGBA")


def tile_maskable(size: int) -> Image.Image:
    """Foto di dalam safe zone 80%: sisi foto 70% + cahaya merah lembut di belakang."""
    canvas = radial_bg(size)
    side = int(size * 0.70)
    glow_side = int(size * 0.84)
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    g = int(glow_side * 0.24)
    ImageDraw.Draw(glow).rounded_rectangle(
        ((size - glow_side) // 2, (size - glow_side) // 2, (size + glow_side) // 2, (size + glow_side) // 2),
        radius=g, fill=(230, 36, 41, 120),
    )
    canvas.alpha_composite(glow.filter(ImageFilter.GaussianBlur(size * 0.06)))

    photo = with_rounded_corners(crop(CROP_PORTRAIT, side, sharpen=size <= 256), 0.22)
    off = (size - side) // 2
    canvas.alpha_composite(photo, (off, off))
    return canvas


def tile_any(size: int) -> Image.Image:
    """Ikon 'any': foto kepala+bahu penuh bingkai, sudut bulat 21%."""
    return with_rounded_corners(crop(CROP_PORTRAIT, size, sharpen=size <= 256), 0.21)


def save(img: Image.Image, name: str) -> None:
    out = PUBLIC / name
    img.save(out, optimize=True)
    print(f"OK {name:26s} {img.width}x{img.height}  {out.stat().st_size // 1024} KB")


def favicon_frame(size: int) -> Image.Image:
    """Satu frame favicon: 16/32 dari crop mata, 48 dari crop kepala penuh."""
    box = CROP_EYES if size <= 32 else CROP_TIGHT
    # kerjakan di 8x lalu kecilkan: blur latar & tepi masker tetap proporsional
    big = focus_head(crop(box, size * 8, sharpen=True))
    return big.resize((size, size), Image.LANCZOS)


def build_favicon() -> None:
    """ICO 16/32/48 — tiap ukuran punya crop sendiri (append_images)."""
    out = PUBLIC / "favicon.ico"
    f16, f32, f48 = (favicon_frame(s) for s in (16, 32, 48))
    # gambar dasar harus yang terbesar (Pillow melewati ukuran > gambar dasar),
    # sisanya lewat append_images dan dicocokkan ke `sizes`.
    f48.save(out, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=[f32, f16])
    print(f"OK {'favicon.ico':26s} 16/32/48     {out.stat().st_size // 1024} KB")
    return {16: f16, 32: f32, 48: f48}


def build_preview(frames: dict[int, Image.Image]) -> None:
    """Lembar kontak: crop besar + ukuran kecil diperbesar, di latar terang & gelap."""
    pad, cell = 24, 300
    w = pad + cell * 3 + pad * 2 + pad
    h = pad + cell + 40 + 320 + pad
    sheet = Image.new("RGB", (w, h), (42, 42, 48))
    sheet.paste(crop(CROP_PORTRAIT, cell), (pad, pad))
    sheet.paste(focus_head(crop(CROP_EYES, cell)), (pad + cell + pad, pad))
    mask = tile_maskable(cell)
    bg = Image.new("RGBA", mask.size, (42, 42, 48, 255))
    bg.alpha_composite(mask)
    sheet.paste(bg.convert("RGB"), (pad + 2 * (cell + pad), pad))

    y = pad + cell + 40
    for i, strip in enumerate(((240, 240, 240), (31, 31, 31))):
        y_strip = y + i * 150
        sheet.paste(Image.new("RGB", (w - 2 * pad, 140), strip), (pad, y_strip))
        x = pad + 16
        for s in (16, 32, 48):
            big = frames[s].convert("RGB").resize((s * 2, s * 2), Image.NEAREST)
            sheet.paste(big, (x, y_strip + 70 - s))
            x += s * 2 + 48
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(PREVIEW, optimize=True)
    print(f"OK preview -> {PREVIEW.relative_to(ROOT)}")


def verify() -> None:
    """Cek ulang: ukuran, tidak kosong, frame ICO terbaca."""
    expected = {
        "favicon.ico": None,
        "icon-16.png": (16, 16),
        "icon-32.png": (32, 32),
        "apple-touch-icon.png": (180, 180),
        "icon-192.png": (192, 192),
        "icon-512.png": (512, 512),
        "icon-maskable-192.png": (192, 192),
        "icon-maskable-512.png": (512, 512),
    }
    ok = True
    for name, size in expected.items():
        p = PUBLIC / name
        if not p.exists() or p.stat().st_size == 0:
            print(f"GAGAL: {name} tidak ada / kosong")
            ok = False
            continue
        im = Image.open(p)
        if size and im.size != size:
            print(f"GAGAL: {name} ukuran {im.size}, harus {size}")
            ok = False
            continue
        if name.endswith(".ico"):
            got = sorted(s for s in im.ico.sizes())
            print(f"OK  {name:26s} frame {got}")
            continue
        hist = im.convert("L").histogram()
        non_blank = 1 - max(hist[0], hist[255]) / sum(hist)
        print(f"OK  {name:26s} {im.size} mode={im.mode} variasi={non_blank:.3f}")
        if non_blank < 0.05:
            print(f"GAGAL: {name} nyaris polos")
            ok = False
    if not ok:
        sys.exit(1)


def main() -> None:
    if not SRC.exists():
        print(f"GAGAL: sumber foto tidak ditemukan: {SRC}", file=sys.stderr)
        sys.exit(1)
    frames = build_favicon()
    save(frames[16], "icon-16.png")
    save(frames[32], "icon-32.png")
    save(crop(CROP_PORTRAIT, 180, sharpen=True), "apple-touch-icon.png")
    png_save(tile_any(192), "icon-192.png")
    png_save(tile_any(512), "icon-512.png")
    png_save(tile_maskable(192), "icon-maskable-192.png")
    png_save(tile_maskable(512), "icon-maskable-512.png")
    build_preview(frames)
    verify()


if __name__ == "__main__":
    main()
