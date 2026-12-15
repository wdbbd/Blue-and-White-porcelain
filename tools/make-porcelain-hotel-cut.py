"""Make the hotel paper cut from Zcm171918's 2019 photograph (CC BY-SA 4.0).
See web/assets/img/hall/folio/jiangxi-hotel-credits.md. Input: the full-frame
Wikimedia Commons JPEG (any resolution). Output: an offline, alpha-cut WebP.
"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageOps, ImageFilter
import numpy as np


def cut(src, dest):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB').resize((1230, 922), Image.Resampling.LANCZOS)
    # Roofline and a little of the tree beside the right wing, in 820-wide proof coordinates.
    outline = [(49,555),(60,438),(55,437),(55,432),(61,431),(63,415),(74,414),(81,354),(74,352),(74,345),(77,343),(78,326),(89,325),(97,275),(89,270),(91,261),(94,247),(104,246),(111,209),(105,205),(105,202),(113,201),(117,176),(115,172),(137,170),(141,176),(138,190),(167,165),(194,190),(197,175),(195,170),(215,168),(218,173),(216,179),(318,177),(320,145),(317,139),(328,137),(328,121),(349,120),(347,102),(460,100),(459,118),(482,118),(483,133),(491,135),(489,141),(493,172),(551,170),(553,165),(570,158),(571,146),(580,141),(584,145),(591,139),(604,143),(608,137),(620,139),(623,143),(639,139),(653,148),(661,144),(675,157),(685,163),(681,171),(694,175),(687,181),(698,187),(691,193),(700,207),(685,221),(693,226),(689,242),(703,248),(709,263),(695,274),(704,287),(701,306),(713,323),(722,326),(723,337),(716,340),(728,398),(735,405),(734,416),(743,420),(765,537),(761,541),(708,540),(657,545),(609,543),(551,548),(456,547),(425,551),(334,549),(289,554),(200,550),(130,555),(90,552)]
    mask = Image.new('L', im.size); ImageDraw.Draw(mask).polygon([(round(x*1.5),round(y*1.5)) for x,y in outline],fill=255)
    # White space between the parapet balusters should show the paper mountain behind.
    gray=np.asarray(ImageOps.grayscale(im)); m=np.array(mask)
    for l,r in [(219,315),(495,546)]:
        s=np.s_[round(180*1.5):round(189*1.5),round(l*1.5):round(r*1.5)]; m[s]=np.where(gray[s]>153,0,m[s])
    mask=Image.fromarray(m); gray=ImageOps.grayscale(im).filter(ImageFilter.UnsharpMask(2,120,3)); gray=ImageOps.autocontrast(gray,cutoff=(1,4),mask=mask)
    vals=np.asarray(gray,dtype=float); yy,xx=np.indices(vals.shape); rng=np.random.default_rng(1927)
    # Five warm ink values, broken up by narrow engraved lines rather than a sepia rectangle.
    vals=np.clip(vals*0.92+9 + 6*np.sin((xx*.53+yy)*1.8)+rng.normal(0,2.5,vals.shape),0,255)
    stops=[0,38,79,130,181,225,255]; inks=np.array([[65,40,43],[93,54,53],[132,79,66],[172,121,95],[207,168,132],[235,212,170],[248,232,197]])
    rgb=np.dstack([np.interp(vals,stops,inks[:,i]) for i in range(3)]).astype('uint8'); ink=Image.fromarray(rgb); ink.putalpha(mask)
    edge=mask.filter(ImageFilter.MaxFilter(7)); stock=Image.new('RGBA',im.size,(242,221,184)); stock.putalpha(edge); stock.alpha_composite(ink); stock=stock.crop(edge.getbbox());stock.thumbnail((780,540),Image.Resampling.LANCZOS);stock.save(dest,'WEBP',quality=87,method=6,exact=True)


if __name__=='__main__': cut(Path(sys.argv[1]), Path(sys.argv[2]))
