"""Gera as imagens do site em img/ a partir dos originais em imagens/ (que nunca são alterados).
Fundos: JPEG 1920x1080, qualidade 84. Recortes (com transparência): PNG com altura máxima de 1000 px."""
import os
from PIL import Image

RAIZ = os.path.join(os.path.dirname(__file__), '..')
ORIG = os.path.join(RAIZ, 'imagens')
DEST = os.path.join(RAIZ, 'img')

FUNDOS = {
    'slide01.jpg': 'Slide1.png', 'slide02.jpg': 'Slide2.png', 'slide03.jpg': 'Slide3.png',
    'slide04.jpg': 'Slide4.jpeg', 'slide05.jpg': 'Slide5.jpeg', 'slide06.jpg': 'Slide6.jpeg',
    'slide07-fundo.jpg': 'Slide7-1.jpeg', 'slide08.jpg': 'Slide8.jpeg', 'slide09.jpg': 'Slide9.jpeg',
    'slide10.jpg': 'Slide10.jpeg',
}
RECORTES = {'slide07-noel.png': 'Slide7-2.png'}


def cobrir(im, w, h):
    """Redimensiona cobrindo w x h e corta o excesso no centro."""
    e = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def main():
    os.makedirs(DEST, exist_ok=True)
    for dest, orig in FUNDOS.items():
        caminho = os.path.join(ORIG, orig)
        if not os.path.exists(caminho):
            print('faltando', orig); continue
        im = cobrir(Image.open(caminho).convert('RGB'), 1920, 1080)
        im.save(os.path.join(DEST, dest), quality=84, optimize=True, progressive=True)
        print(dest, os.path.getsize(os.path.join(DEST, dest)) // 1024, 'KB')
    for dest, orig in RECORTES.items():
        im = Image.open(os.path.join(ORIG, orig)).convert('RGBA')
        im = im.crop(im.getchannel('A').getbbox())
        if im.height > 1000:
            im = im.resize((round(im.width * 1000 / im.height), 1000), Image.LANCZOS)
        im.save(os.path.join(DEST, dest), optimize=True)
        print(dest, im.size, os.path.getsize(os.path.join(DEST, dest)) // 1024, 'KB')


if __name__ == '__main__':
    main()
