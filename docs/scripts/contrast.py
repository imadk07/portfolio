"""WCAG 2.x contrast ratios for the palette. Usage: python3 docs/scripts/contrast.py"""
import sys

def lum(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

PAIRS = [line.split() for line in sys.stdin.read().strip().splitlines()] if not sys.stdin.isatty() else []
for fg, bg, *label in PAIRS:
    r = ratio(fg, bg)
    grade = 'AAA' if r >= 7 else 'AA' if r >= 4.5 else 'AA large/UI' if r >= 3 else 'FAIL'
    print(f"{fg} on {bg}  {r:5.2f}:1  {grade:12} {' '.join(label)}")
