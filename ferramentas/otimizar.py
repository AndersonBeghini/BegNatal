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


def fim_de_ano():
    """Fotos do tema Fim de Ano: slides/fim_de_ano/SLIDEn.jpeg -> img/anoNN.jpg."""
    for n in range(1, 11):
        orig = os.path.join(RAIZ, 'slides', 'fim_de_ano', 'SLIDE%d.jpeg' % n)
        nova = orig.replace('.jpeg', '-nova.jpeg')  # foto trocada depois (ex.: SLIDE3-nova.jpeg)
        orig = nova if os.path.exists(nova) else orig
        dest = os.path.join(DEST, 'ano%02d.jpg' % n)
        cobrir(Image.open(orig).convert('RGB'), 1920, 1080).save(dest, quality=84, optimize=True, progressive=True)
        print(os.path.basename(dest), os.path.getsize(dest) // 1024, 'KB')


def raios_e_nevoa():
    """Texturas do tema Fim de Ano: img/raios.png (feixes de luz) e img/nevoa.png (faixa de névoa)."""
    import numpy as np
    rng = np.random.default_rng(7)
    n = 560
    y, x = np.mgrid[0:n, 0:n] - (n - 1) / 2
    r, ang = np.hypot(x, y) / (n / 2), np.arctan2(y, x)
    feixes = sum(np.cos(ang * f + rng.uniform(0, 6.28)) / f ** .35 for f in (7, 11, 16, 23, 31))
    feixes = np.clip((feixes - feixes.min()) / (feixes.max() - feixes.min()) * 1.7 - .6, 0, 1)
    a = feixes * np.clip(1 - r, 0, 1) ** 1.3 * np.clip(r / .12, 0, 1)
    salvar_alfa(a, (255, 232, 180), 'raios.png')

    w, h = 1000, 260
    soma, peso = np.zeros((h, w)), 1.0
    for cel in (170, 85, 42, 21):  # ruído suave em várias escalas, esticado na horizontal
        g = rng.random((h // (cel // 2) + 3, w // cel + 3))
        soma += peso * np.asarray(Image.fromarray((g * 255).astype('uint8')).resize((w, h), Image.BICUBIC), float) / 255
        peso *= .55
    soma = (soma - soma.min()) / (soma.max() - soma.min())
    yy, xx = np.mgrid[0:h, 0:w]
    borda = np.sin(np.pi * yy / (h - 1)) ** 1.6 * np.clip(np.sin(np.pi * xx / (w - 1)) * 1.6, 0, 1) ** 1.5
    a = np.clip(soma * 1.5 - .3, 0, 1) * borda
    salvar_alfa(a, (255, 255, 255), 'nevoa.png')
    salvar_alfa(a, (255, 218, 178), 'nevoa-quente.png')  # iluminada pelo sol (slide 10)


def salvar_alfa(a, cor, nome):
    im = Image.new('RGBA', (a.shape[1], a.shape[0]), cor + (0,))
    im.putalpha(Image.fromarray((a * 255).astype('uint8')))
    im.save(os.path.join(DEST, nome), optimize=True)
    print(nome, os.path.getsize(os.path.join(DEST, nome)) // 1024, 'KB')


def mascara_fogo(crop):
    """Máscara (L) dos pixels de fogo: muito claros, ou quentes e saturados."""
    import colorsys
    from PIL import ImageFilter
    w, h = crop.size
    a = Image.new('L', (w, h), 0)
    pc, pa = crop.load(), a.load()
    for y in range(h):
        for x in range(w):
            r, g, b = pc[x, y]
            hh, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            lum = 0.3 * r + 0.59 * g + 0.11 * b
            v = 0
            if lum > 205:
                v = 255
            elif hh < 0.17 and ss > 0.3 and lum > 110:
                v = min(255, (lum - 110) * 2.7)
            pa[x, y] = int(v)
    return a.filter(ImageFilter.GaussianBlur(2))


def slide05_sem_fogo():
    """Apaga as chamas estáticas da foto da lareira (o fogo é desenhado em canvas por js/fogo.js)."""
    from PIL import ImageFilter, ImageChops
    caixa = (770, 440, 1140, 800)
    im = Image.open(os.path.join(DEST, 'slide05.jpg')).convert('RGB')
    crop = im.crop(caixa)
    m = mascara_fogo(crop).point(lambda v: 255 if v > 25 else 0)
    m = m.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(5))
    # protege as toras: abaixo da linha das toras, o que não é fogo volta a ser o original
    bruto = mascara_fogo(crop)
    toras = Image.new('L', crop.size, 0)
    pb, pt = bruto.load(), toras.load()
    for y in range(240, crop.height):
        for x in range(crop.width):
            if pb[x, y] < 20:
                pt[x, y] = 255
    toras = toras.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.5))
    m = ImageChops.multiply(m, ImageChops.invert(toras))
    fora = ImageChops.invert(m)
    # fundo estimado por "convolução normalizada": média dos pixels sem fogo ao redor
    num = Image.composite(crop, Image.new('RGB', crop.size, 0), fora).filter(ImageFilter.GaussianBlur(28))
    den = fora.filter(ImageFilter.GaussianBlur(28))
    pn, pd = num.load(), den.load()
    fundo = Image.new('RGB', crop.size)
    pf = fundo.load()
    for y in range(crop.height):
        for x in range(crop.width):
            d = max(pd[x, y], 1) / 255
            r, g, b = pn[x, y]
            pf[x, y] = (min(255, int(r / d)), min(255, int(g / d)), min(255, int(b / d)))
    patch = Image.composite(fundo, crop, m)
    im.paste(patch, caixa[:2])
    im.save(os.path.join(DEST, 'slide05-semfogo.jpg'), quality=86, optimize=True, progressive=True)
    print('slide05-semfogo.jpg')


def slide06_vidro():
    """Máscara dos vidros da janela do slide 6: azulado = vidro/paisagem (mostra a neve)."""
    from PIL import ImageFilter
    im = Image.open(os.path.join(DEST, 'slide06.jpg')).convert('RGB')
    w, h = im.size
    m = Image.new('L', (w, h), 0)
    pi, pm = im.load(), m.load()
    for y in range(h):
        for x in range(w):
            if x > 1060 or y > 872:
                continue
            r, g, b = pi[x, y]
            if b > r + 8:
                pm[x, y] = 255
    m = m.filter(ImageFilter.MedianFilter(5))
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(7))  # fecha furinhos sem cobrir as divisórias
    m = m.filter(ImageFilter.GaussianBlur(1.2))
    rgba = Image.new('RGBA', (w, h), (255, 255, 255, 0))
    rgba.putalpha(m)
    rgba.save(os.path.join(DEST, 'slide06-vidro.png'), optimize=True)
    print('slide06-vidro.png')


def preencher(crop, m, raio=18):
    """Preenche a área da máscara m com a média dos pixels ao redor (convolução normalizada)."""
    from PIL import ImageFilter, ImageChops
    fora = ImageChops.invert(m)
    num = Image.composite(crop, Image.new('RGB', crop.size, 0), fora).filter(ImageFilter.GaussianBlur(raio))
    den = fora.filter(ImageFilter.GaussianBlur(raio))
    pn, pd = num.load(), den.load()
    fundo = Image.new('RGB', crop.size)
    pf = fundo.load()
    for y in range(crop.height):
        for x in range(crop.width):
            d = max(pd[x, y], 1) / 255
            r, g, b = pn[x, y]
            pf[x, y] = (min(255, int(r / d)), min(255, int(g / d)), min(255, int(b / d)))
    return Image.composite(fundo, crop, m)


def preencher_linhas(crop, m):
    """Preenche a máscara linha a linha, interpolando entre os pixels livres à esquerda e à direita
    (bom para céu, que varia na vertical)."""
    out = crop.copy()
    po, pm = out.load(), m.load()
    w, h = crop.size
    for y in range(h):
        x = 0
        while x < w:
            if pm[x, y] < 128:
                x += 1
                continue
            ini = x
            while x < w and pm[x, y] >= 128:
                x += 1
            fim = x  # [ini, fim) mascarado
            esq = po[ini - 1, y] if ini > 0 else (po[fim, y] if fim < w else (200, 190, 200))
            dir_ = po[fim, y] if fim < w else esq
            n = fim - ini + 1
            for i in range(ini, fim):
                t = (i - ini + 1) / n
                po[i, y] = tuple(int(esq[c] * (1 - t) + dir_[c] * t) for c in range(3))
    return out


def slide09_braco():
    """Separa a parte de cima do braço que acena (graveto + luva) e apaga-a da foto."""
    from PIL import ImageFilter
    caixa = (900, 280, 1090, 446)
    im = Image.open(os.path.join(DEST, 'slide09.jpg')).convert('RGB')
    crop = im.crop(caixa)
    w, h = crop.size
    m = Image.new('L', (w, h), 0)
    pc, pm = crop.load(), m.load()
    for y in range(h):
        for x in range(w):
            r, g, b = pc[x, y]
            lum = 0.3 * r + 0.59 * g + 0.11 * b
            if lum < 178 or r - g > 60:
                pm[x, y] = 255
    m = m.filter(ImageFilter.MedianFilter(3))
    recorte = crop.copy()
    recorte.putalpha(m.filter(ImageFilter.GaussianBlur(0.8)))
    recorte.save(os.path.join(DEST, 'slide09-braco.png'), optimize=True)
    apagar = m.filter(ImageFilter.MaxFilter(9))
    im.paste(preencher_linhas(crop, apagar), caixa[:2])
    im.save(os.path.join(DEST, 'slide09-base.jpg'), quality=86, optimize=True, progressive=True)
    print('slide09-braco.png, slide09-base.jpg')


if __name__ == '__main__':
    main()
    slide05_sem_fogo()
    slide06_vidro()
    slide09_braco()
    fim_de_ano()
    raios_e_nevoa()
