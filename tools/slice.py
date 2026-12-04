import sys, os, json
from PIL import Image
import numpy as np
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
im = np.array(Image.open(src).convert('RGBA')).astype(int)
B = {
 # full body row
 'body_front':(10,22,322,152),'body_34':(10,156,322,288),'body_side':(10,288,322,424),'body_back':(10,424,322,546),
 'walk_1':(10,546,322,668),'walk_2':(10,668,322,798),'walk_3':(10,798,322,922),'walk_4':(10,922,322,1050),
 # top-right busts
 'face_neutral':(5,1050,212,1206),'face_stern':(5,1210,212,1356),'face_cool':(5,1360,212,1520),
 'face_blush':(210,1046,410,1204),'face_shock':(210,1204,410,1366),'face_sigh':(210,1366,410,1534),
 # row 2 busts
 'face_calm':(326,4,530,172),'face_think':(326,176,530,350),'face_smug':(326,356,530,523),'face_glasses':(326,523,530,682),
 'face_confused':(326,684,530,876),'face_pout':(326,862,530,1032),
 # row 3 busts
 'face_happy':(528,6,740,184),'face_flustered':(528,192,740,370),'face_shy':(528,340,740,502),'face_sparkle':(528,494,740,672),
 'face_puzzled':(550,680,748,878),'face_huff':(550,856,750,1030),
 # right poses
 'pose_book':(432,1038,758,1163),'pose_arms':(432,1163,758,1278),'pose_pocket':(432,1278,758,1388),'pose_sit':(432,1388,758,1534),
 # bottom row
 'act_surprise':(755,4,1020,190),'act_run':(755,192,1020,393),'act_angry':(755,393,1020,566),'act_collapse':(830,550,1018,733),
 'act_cry':(772,733,1018,897),'act_pray':(772,897,1018,1058),'act_pray2':(772,1058,1018,1220),
 # fx
 'fx_flame':(768,1228,940,1350),'fx_circle':(785,1350,860,1518),'fx_candles':(944,1228,1016,1348),'fx_incense':(866,1356,1018,1442),
 'fx_talisman':(856,1442,936,1518),'fx_ghosts':(918,1446,1020,1536),
}
meta={}
for name,(y0,x0,y1,x1) in B.items():
    c = im[y0:y1, x0:x1].copy()
    rgb=c[:,:,:3]
    whiteish = (rgb.min(axis=2) > 232) | (c[:,:,3] < 10)
    # background = whiteish region connected to border
    lab,n = ndimage.label(whiteish)
    border = set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]))) - {0}
    bg = np.isin(lab, list(border))
    fg = ~bg
    # drop components touching box edge that are small (neighbor fragments)
    flab,fn = ndimage.label(ndimage.binary_dilation(fg,iterations=1))
    keep = np.zeros_like(fg)
    sizes = ndimage.sum(fg, flab, range(1,fn+1))
    big = sizes.max() if fn else 0
    for i in range(1,fn+1):
        m = flab==i
        touches = m[0].any() or m[-1].any() or m[:,0].any() or m[:,-1].any()
        if sizes[i-1] >= big*0.25 or (not touches and sizes[i-1] > 30):
            keep |= m
    fg &= keep
    # soften: light anti-halo — make near-white edge pixels semi-transparent
    alpha = np.where(fg, 255, 0)
    edge = fg & ndimage.binary_dilation(~fg) & (rgb.min(axis=2) > 200)
    alpha[edge] = 120
    c[:,:,3] = alpha
    ys,xs = np.where(alpha>0)
    c = c[ys.min():ys.max()+1, xs.min():xs.max()+1]
    img = Image.fromarray(c.astype('uint8'),'RGBA')
    img.save(f'{out}/{name}.png', optimize=True)
    meta[name]=img.size
json.dump(meta, open(f'{out}/meta.json','w'), indent=0)
print(meta)
