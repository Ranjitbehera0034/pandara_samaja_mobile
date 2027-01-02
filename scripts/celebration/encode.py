"""Encode supersampled RGBA frames from the 3D renderer into one 6x6 texture."""
import sys
from PIL import Image

target = sys.argv[1]
size = 336
atlas = Image.new('RGBA', (6*size, 6*size))
for index in range(36):
    raw = sys.stdin.buffer.read((size*2)**2*4)
    frame = Image.frombytes('RGBA', (size*2, size*2), raw)
    tile = frame.resize((size, size), Image.Resampling.LANCZOS)
    atlas.paste(tile, ((index % 6)*size, (index // 6)*size))
    if index == 26:
        tile.save(target+'.png')
atlas.save(target+'-turn.webp', quality=91, method=4)
