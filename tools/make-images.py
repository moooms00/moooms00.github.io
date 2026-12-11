# Разовая подготовка: кадрирование и единая цветокоррекция ТОЛЬКО загруженных фото.
from PIL import Image, ImageEnhance
U='/mnt/user-data/uploads/'
def g(im):
    im=ImageEnhance.Color(im.convert('RGB')).enhance(.5)
    im=ImageEnhance.Contrast(im).enhance(1.12)
    im=ImageEnhance.Brightness(im).enhance(.72)
    return Image.blend(im,Image.new('RGB',im.size,(16,18,22)),.14)
b=Image.open(U+'banner_logo.webp');r=Image.open(U+'reception_photo.webp');m=Image.open(U+'Two_mechanics_inspect_a_lifted_black_car.webp')
for n,im,box in [('hero',b,(640,0,1344,756)),('body',b,(760,200,1344,640)),('oil',r,(200,340,520,580)),('parts',r,(0,290,350,660)),
 ('chassis',m,(120,60,760,640)),('repair',m,(0,300,864,1152)),('about',r,None),('workshop',m,None)]:
    im=im.crop(box) if box else im
    g(im).save(f'src/img/{n}.webp',quality=82)
Image.open(U+'logo.webp').save('src/img/logo.webp',quality=85)
