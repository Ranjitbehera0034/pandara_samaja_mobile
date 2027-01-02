"""Check the bundled 3D welcome artwork without launching a device."""
from pathlib import Path
import unittest
from PIL import Image


class Turntables(unittest.TestCase):
    def test_camera_views(self):
        art = Path(__file__).resolve().parents[2] / 'assets' / 'celebration'
        for scene in ('lotus', 'chariot', 'lamp', 'heart', 'gift', 'moon', 'book', 'tree',
                      'flag', 'star', 'globe', 'harvest', 'memory'):
            with self.subTest(scene=scene):
                poster = Image.open(art / (scene + '.png')).convert('RGBA')
                atlas = Image.open(art / (scene + '-turn.webp')).convert('RGBA')
                self.assertEqual(poster.size, (336, 336))
                self.assertEqual(atlas.size, (2016, 2016))
                silhouettes = set()
                for index in range(36):
                    x, y = (index % 6) * 336, (index // 6) * 336
                    alpha = atlas.crop((x, y, x + 336, y + 336)).getchannel('A')
                    left, top, right, bottom = alpha.getbbox()
                    self.assertGreater(min(left, top, 336 - right, 336 - bottom), 0)
                    self.assertGreater(bottom - top, 220)
                    if index == 26:
                        self.assertEqual(alpha.tobytes(), poster.getchannel('A').tobytes())
                    silhouettes.add(alpha.tobytes())
                self.assertEqual(len(silhouettes), 36)


if __name__ == '__main__':
    unittest.main()
