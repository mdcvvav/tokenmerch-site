/* ============================================================
   TokenMerch storefront app
   Loaded by Shopify (Custom Liquid) and by index.html on Vercel:
     <div id="tokenmerch-root"></div>
     <script src="https://tokenmerch-site.vercel.app/app.js"></script>
   Everything (styles, markup, logic) lives here, so layout changes
   are a commit to this file instead of an edit in Shopify.
   ============================================================ */
(function () {
'use strict';

var API = 'https://tokenmerch-site.vercel.app';
var PRINTFUL_VARIANT = 9229;            // Bella+Canvas 3719, Black / L

/* The ten product slots. pid/vid are Printful's catalog product and the variant the
   preview is drawn on; price is a placeholder retail number (~2x Printful's cost)
   until the real pricing is set. shape is only the fallback drawing when Printful
   has no template. */
/* Everything prints DTG. DTF was the default for a while because it exists on the
   five top-row garments and is more vivid, but it carries a +$7.95/unit surcharge
   where the DTG front is included, and on garment-dyed cotton it sits on the cloth
   as a film rather than soaking in. DTG is cheaper, softer, and the same technique
   on every garment -- the tank has no DTF option at all, so this is also the only
   way the range is consistent.

   One upside beyond price: the mockup generator publishes no DTF templates, so the
   preview used to composite the hoodies into their DTG area while the spec line
   claimed the larger DTF one. Now the template, the preview and the print file all
   describe the same area, and `tplIn` is no longer needed anywhere.

   `shTop` is how far below the SHOULDER LINE that template's print area begins,
   measured off the template images. The shoulder line is the reference because
   neckline depth varies enormously -- the tee drops 2.28 in from shoulder to
   collar, the tank 4.11 in -- so anchoring to the collar puts the same mark at
   very different heights on the body. See claude/print-placement.md.

   Back print is deliberately limited to the men's hoodie -- it is the only
   garment it looks right on. */
var PRODUCTS = [
  { id: 'tee',       label: 'T-SHIRT',         pid: 586, vid: 15114, price: 45,  shape: 'tee', shTop: 3.59,
    styles: ['centered', 'centered-small', 'badge-left', 'badge-right', 'back-badge', 'back-ticker'],
    print: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'front' },
    back: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'back' }, backPrint: true, },
  { id: 'oversized', label: 'OVERSIZED T',     pid: 823, vid: 21000, price: 62,  shape: 'tee', shTop: 3.55,
    styles: ['centered', 'centered-small', 'badge-left', 'badge-right', 'back-badge', 'back-ticker'],
    print: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'front' },
    back: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'back' }, backPrint: true, },
  { id: 'ribbed',    label: 'RIBBED NECK',     pid: 818, vid: 20716, price: 46,  shape: 'tee', shTop: 2.90,
    styles: ['centered', 'centered-small', 'badge-left', 'badge-right', 'back-badge', 'back-ticker'],
    print: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'front' },
    back: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'back' }, backPrint: true, },
  /* One hoodie per cut. The women's is Bella + Canvas 7502, a cropped raw-hem fleece
     with a dropped shoulder -- 10x10 DTG front, S-2XL, four colours. The men's is
     Cotton Heritage M2580, the one Printful titles "Unisex Premium Pullover Hoodie";
     that "premium" is Printful's marketing word, not a cost tier, which is exactly why
     the old lineup looked wrong -- the slot labelled plain HOODIE was the Independent
     SS4500 at a $45.75 blank against the M2580's $39.75. Two near-identical pullovers
     $12 apart, the dearer one named as though it were the cheaper. The SS4500 is gone.

     Both DTG fronts are smaller than the DTF areas they could use (10x10 and 12x12
     against 15x12) but they are the areas the mockup templates actually show.

     No back print on the cropped hoodie. Printful serves its back template as a
     pre-coloured positioning image (ghost/back/positioning/..._hood_<colour>.png)
     rather than the colour-independent _base_whitebg ghost every other garment gives,
     so our colour fill would double up on it -- and a raw hem is the wrong canvas for
     a 10 in graphic anyway. */
  /* AS Colour 4062 Women's Crop Tee, in place of the Cotton Heritage M7580 joggers.
     The joggers went for two reasons: DTG on fleece is the least predictable surface
     Printful prints on, and the only placement they allowed was a leg strip starting
     21 in below the waistband -- nothing prints on a jogger thigh, because the cross
     pockets take that whole area. A mark down the shin was never the idea.

     10 x 10 in front area. That number is read off Printful's PRINTFILE, not inferred
     from the mockup template: the template's print rectangle is square (1406 x 1406 of
     3000), and square is equally consistent with 10 x 10 and 12 x 12. Guessing would
     have printed every graphic 20% too large. See /api/catalog?printfiles=636.

     XS-2XL over ten colours. The pastels -- Hazy Pink, Bubblegum, Orchid, Pale Pink --
     stop at XL; Black and the neutrals carry the 2XL. Blank $26.95 with no placement
     surcharge, so the usual ~2x lands at $54.

     shTop is measured the way the other garments' were: the topmost row of the laydown
     ghost down to the top of the print area. That method reproduces the tee (3.54 vs
     3.59), the hoodie (4.92 vs 4.94) and the sweatshirt (3.31 vs 3.34), so 3.61 is
     trustworthy here. It does NOT work on the tank, whose highest point is a strap
     rather than a shoulder -- 7.71 measured against the 6.34 that is actually right.
     That one stays hand-tuned.

     The leg rendering (PRODUCTS[].leg, the leg branch in drawDesign and renderPrint,
     and pants/blanks.js) is now unused but left in place. It cost a blank and an
     afternoon to get right, and nothing reaches it without a slot declaring `leg`. */
  { id: 'crop',      label: "WOMEN'S CROP",    pid: 636, vid: 16095, price: 54,  shape: 'tee', shTop: 3.61,
    styles: ['centered', 'centered-small', 'badge-left', 'badge-right', 'back-badge', 'back-ticker'],
    print: { w: 10, h: 10, dpi: 150, tech: 'DTG', placement: 'front' },
    /* 10x10 on the back too, not the 12x16 the tees get -- it is a cropped body */
    back: { w: 10, h: 10, dpi: 150, tech: 'DTG', placement: 'back' }, backPrint: true, },
  /* Cotton Heritage M2580 -- the one Printful titles "Unisex Premium Pullover Hoodie".
     That "premium" is its marketing name, not a tier, and reading it as one is how the
     lineup ended up with the dearer Independent SS4500 ($45.75 blank against $39.75)
     sitting in the slot labelled plain HOODIE. Neither word survives. */
  /* The one garment whose centred FRONT graphic does not follow PLACE. Everything else
     hangs the artwork from artTopDrop -- 5.30 in below the shoulder line, the industry
     full-front standard -- and on the hoodie that standard puts it in the wrong place,
     for a reason the standard does not know about: the kangaroo pocket.

     The hoodie's print area starts 4.94 in below the shoulder, so the standard drop
     leaves only 0.36 in of slack and the design is pinned to the very top of a 12 in
     area. Measured on the real print file: ink ran 0.36 -> 6.33 in, with 5.67 in of
     empty area underneath. The area bottom (16.94 in below the shoulder) sits about
     3 in above the pocket on a size L, so what the wearer actually sees is a graphic
     high on the chest and eight inches of bare fleece between it and the pocket seam.

     So this slot overrides both numbers for its front:
       top  2.30 in -- 1.94 in lower than the standard, closing most of that gap
       size 7.20 in -- up from the default 0.55 x 12 = 6.60 in ceiling

     Checked against the server renderer rather than reasoned about: at the 7.20 ceiling
     with the worst-case caption (a short ticker, which hits the 0.22 cap instead of
     being fitted to width) the block bottoms out at 11.49 in, leaving 0.51 in inside
     the area. Nothing clips.

     The resolution guard is untouched: artSizeIn still shrinks the graphic when the
     token's artwork cannot carry the size at ART.targetDpi, so 7.20 in is a ceiling for
     tokens with the pixels and not a promise. A 500 px token still prints 4.55 in here,
     sharp, just lower down. Buying size with DPI on the $80 garment is a trade to make
     deliberately, not as a side effect of a placement fix.

     `art` describes the FRONT area only -- see the guard in printParams. */
  { id: 'hoodie',    label: 'HOODIE',          pid: 380, vid: 10779, price: 80,  shape: 'tee', shTop: 4.94,
    styles: ['centered', 'centered-small', 'badge-left', 'badge-right', 'back-badge', 'back-ticker'],
    art: { size: 7.20, top: 2.30 },
    print: { w: 12, h: 12, dpi: 150, tech: 'DTG', placement: 'front' },
    back: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'back' }, backPrint: true, },
  /* Cotton Heritage M2480 -- the crewneck sibling of the M2580 men's hoodie just
     above, so the fabric and the fit are known quantities. Ghost laydown template on
     both sides, 19 colours, S-3XL, and the same 12x16 DTG front area as the tees.
     Replaced the all-over windbreaker, whose printed panels never read cleanly. */
  { id: 'crew',      label: 'SWEATSHIRT',      pid: 411, vid: 11255, price: 70,  shape: 'tee', shTop: 3.34,
    styles: ['centered', 'centered-small', 'badge-left', 'badge-right', 'back-badge', 'back-ticker'],
    print: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'front' },
    back: { w: 12, h: 16, dpi: 150, tech: 'DTG', placement: 'back' }, backPrint: true, },
  /* Comfort Colors 9360 heavyweight garment-dyed tank -- same line as the 1717 tee.
     Chosen over the Cotton Heritage MC1790 because its mockup template is a ghost
     laydown on BOTH sides, so the tank composites match every other garment instead
     of leading with a worn torso. 31 colours, XS-3XL, and the back print is free. */
  { id: 'tank',      label: 'TANK TOP',        pid: 907, vid: 23282, price: 48,  shape: 'tee', shTop: 6.34,
    styles: ['centered', 'centered-small', 'badge-left', 'badge-right', 'back-badge', 'back-ticker'],
    print: { w: 14, h: 16, dpi: 150, tech: 'DTG', placement: 'front' },
    /* The only garment whose back print Printful does not charge for, so the tank has
       no `Print` option in Shopify and no upcharge -- one variant per size, as before. */
    back: { w: 14, h: 16, dpi: 150, tech: 'DTG', placement: 'back' }, backPrint: true, },
  /* Printful lists three capacities (11 / 15 / 20 oz); the store sells the first two,
     so the mug carries a `sizes` allow-list. It also carries a `styles` one: a mug has
     no chest and no back, so the badge and two-sided styles are meaningless on it and
     only the centred graphic is offered. */
  { id: 'mug',       label: 'COFFEE MUG',      pid: 19,  vid: 1320,  price: 18,  shape: 'mug', noTpl: true, color: '#FFFFFF',
    sizes: ['11 oz'], styles: ['centered'],
    print: { w: 9, h: 3.5, dpi: 300, tech: 'Sublimation', placement: 'default' },
    /* Printful DOES publish a template for the mug, but it is a flat unwrapped artwork
       guide -- a rectangle with a "Center of mug" line and a thumbnail of a mug beside
       it -- not a photograph with a transparent print area like the garment ghosts. So
       there is nothing to composite onto, hence noTpl, and the preview is built from
       Printful's own blank catalogue photo plus the cylinder map below. Measured off
       the photo; method and numbers in claude/model-shots.md. */
    /* ONE capacity. Printful lists 11 / 15 / 20 oz; the store sold the first two until
       12 Nov, when Michele dropped the 15 oz -- "we wont be selling that". The Shopify
       variant was deleted with it, so the product is single-size and `print` above is the
       whole story; `printBySize` is gone rather than left holding one entry.

       If a capacity ever comes back: the 15 oz is the same diameter as the 11 oz and
       simply taller (9 x 3.8 against 9 x 3.5), which is why one photograph served both
       through `stretchBySize`. The 20 oz is a different shape (10.24 x 4.02) and would
       need its own plate. */
    models: [
      { src: '/mug/mug-11oz.webp', flat: true, side: 'front', label: 'Full mug', zoom: 1.25,
        /* the tight framing was cropping close enough to read as a different product
           from the wide one, so the mug leads with the pulled-back shot */
        wide: 0.74, wideLabel: 'Full mug', noFull: true,
        cyl: { cx: 0.6136, a: 0.2955, yRim: 0.1485, bRim: 0.0212,
               yBase: 0.8394, bBase: 0.0348, mTop: 0.0333, mBot: 0.0333 } },
      /* The mug on a desk -- Printful's "Office environment" scene, mirrored (see
         drawPlate) so the handle sits on the left like the shot above it.

         Calibrated from a CHART render, not from the silhouette. The silhouette method
         in claude/model-shots.md needs an edge to scan, and a white glossy mug on a white
         desk beside a white keyboard has no usable one. The four-quadrant chart masks
         cleanly instead, and its printed band gives the two ellipses directly: the band's
         own top and bottom edges are exactly the curves cylWrap wants. Fitted RMS
         0.35 px (top) and 0.30 px (bottom) on the 1000 px render -- sub-pixel, because to
         this camera the mug really is a plain cylinder.

         Two traps on the way, both worth knowing for the poster and sticker scenes next:
         the pot plant behind the mug registers as chart green and dragged two columns
         190 px off until the mask demanded a saturated green, and the first and last
         columns of the band are partial, which wrecked the bottom fit until columns with
         fewer than 350 masked pixels were dropped.

         The numbers are split rather than measured raw, and they stay split now that the
         15 oz is gone. What the fit gives is the band: top centre 0.3143, bottom centre
         0.7183. `yRim + mTop` and `yBase - mBot` reproduce those exactly; the 0.0219 in
         mTop/mBot exists so that `yBase + bBase` lands on the mug's BASE rather than the
         band's lower edge. That point is the pivot stretchCyl grows a taller capacity
         from, so keeping it correct is what makes a second capacity a one-line change
         instead of a re-measure. The drawn band is identical either way. */
      { src: '/mug/mug-office.webp', label: 'On a desk', flip: true,
        cyl: { cx: 0.5025, a: 0.1940, yRim: 0.2924, bRim: 0.0308,
               yBase: 0.7402, bBase: 0.0519, mTop: 0.0219, mBot: 0.0219 } }
    ] },
  /* Unframed matte poster (product 1), 11x14. The framed one (product 2) was dropped:
     its blanks run $29.50-$107.75 against a single retail price, and all three frame
     colours return the SAME template -- a flat "Safe Print area" guide, no frame in it
     at all -- so there was never anything to composite onto.

     One size and one art size, because consistency was the ask. 6 in prints at 133 DPI
     off an 800 px token and 67 off a 400 px one; the quality warning covers the tail
     rather than the artwork shrinking under the customer. */
  { id: 'poster',    label: 'POSTER',          pid: 1,   vid: 14125, price: 28,  shape: 'flat',
    noTpl: true, sheet: true, minDpi: 65, styles: ['centered'],
    /* Printful lists 33 sizes for this product; the store sells one. Same allow-list
       the mug uses -- Printful stays the source of truth for the variant ids. */
    sizes: ['11\u2033\u00d714\u2033'],
    /* Printful's own bullets never state the finished size, and for a poster that is
       the first thing anyone wants to know. */
    specLead: '11\u2033 \u00d7 14\u2033 finished size',
    art: { fixed: true, size: 6, top: 2.53, tickerFirst: true, tickerCap: 0.155 },
    print: { w: 11, h: 14, dpi: 300, tech: 'Digital', placement: 'default' },
    /* The poster on a desk. Two things about this one are not obvious.

       ONE: the scene is Printful's FRAMED poster (product 2, black, 11x14), not the
       unframed product we actually sell. Every unframed lifestyle shot they publish is a
       whole room with the print on a far wall -- the artwork came out about 90 px across
       and the ticker was illegible, which defeats the point of the view. The framed scenes
       crop to the desk. Hence `note`, drawn into the image by drawModelNote.

       TWO: it is PORTRAIT, and getting there needed a fix to /api/renderone. Printful
       stores one printfile per poster size and it is landscape (4200 x 3300 for the 11x14)
       with can_rotate set. renderone pinned the mockup task to that stored orientation, so
       a portrait file was squashed into a landscape frame -- which is why every poster
       mockup before 30 Nov came back wide. `rotate=1` swaps the area. Worth knowing:
       Printful serves a DIFFERENT set of scene photographs per orientation, so the
       landscape desk scene and this one are not the same room, and a scene found in one
       orientation has to be hunted for again in the other.

       Measured the ordinary way -- four-quadrant chart, centroids by ratio, affine per
       claude/model-shots.md. Residuals 0.75 px at worst on the 1000 px plate, and the four
       quadrant pixel counts landed within 1.6% of each other, so nothing in the scene
       contaminated the mask (the mug's pot plant is the cautionary tale there). */
    models: [
      { src: '/poster/poster-desk.webp', label: 'On a desk', note: 'Frame not included',
        x0: 0.3057, y0: 0.1246, ax: 0.2302, ay: 0.0024, bx: -0.0008, by: 0.2974 }
    ] },
  /* Kiss Cut Sheet (505), A5, the one size it comes in. Printful cuts around each
     SEPARATE object on the sheet and adds its own white border to each, so six opaque
     cells with transparent gutters come back as six stickers that peel off one at a
     time. Their guidance asks for at least 0.25 in between objects; this grid leaves
     0.37 across and 0.30 down. Excess paper is trimmed, so the layout fills the sheet.
     Six at $7.50 the sheet beats one 4 in holographic at $6.50 for a product whose
     whole point is that people stick them on things. */
  { id: 'sticker',   label: 'STICKERS',        pid: 505, vid: 12917, price: 15,  shape: 'flat',
    noTpl: true, sheet: true, backing: '#eceef2', minDpi: 100,
    sizes: ['5.83\u2033\u00d78.27\u2033'], styles: ['centered'],
    /* The VALUE stays the sheet, because that is the Printful variant we buy. Only the
       label changes: a customer reading "5.83 x 8.27" on a SIZE bar reads it as the
       size of a sticker, and it is the size of the sheet six of them arrive on. */
    sizeLabel: { '5.83\u2033\u00d78.27\u2033': '2.35\u2033 \u00d7 2.35\u2033 (each sticker)' },
    tile: { cols: 2, rows: 3, cell: 2.35, art: 1.14, artTop: 0.15, gap: 0.09, radius: 0.16 },
    /* The print FILE is the whole A5 sheet, which is a production detail. What the
       customer is buying is a 2.35 in sticker, so that is what the spec line says. */
    spec: { w: 2.35, h: 2.35, dpi: 300, tech: 'Digital', note: 'individual sticker size' },
    print: { w: 5.83, h: 8.27, dpi: 300, tech: 'Digital', placement: 'default' } }
];
function productById(id) {
  for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
  return PRODUCTS[0];
}
/* shown on first load so the preview is never empty */
/* Kept only because it is the address the input's placeholder is abbreviated from.
   Nothing loads it any more -- the page opens empty. */
var DEMO_CA = 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm';

/* site logo, inlined so the banner never waits on a second request */
var LOGO_SRC = 'data:image/webp;base64,UklGRoYVAABXRUJQVlA4IHoVAADQUQCdASrAAMAAPnkylUckoyIhLLXsmJAPCWQvvq96/R/oAFz+t1AGYd+R52dtfzn9v4fo2HyrhV9DH6c3r3mM85D04f6f1AP/h1On9Q9Tfpaf7j/5uD14HT+7+i7yR/W+Iflu94yz7kfsC/M84+/H5Tagv5L/Q/9vvber+YR7T/eu/l1UMgHgoPUfYC/RXqq/5fk8/QP937BaDo8U4Y5vNGk8KYqk7ePclM1731wV+OznTFXzc4dTSHREH/NXeovELS+v7t2sNrEOjhDJA/NmZY4T9L16WIcUdQKumE2Hes7wkYxdolb/3SP17MDpMASLMDduwnMPMUvAGQHj9scTQiFvkj9AESTjbuRJDRjx1zlm1g7TwoA2p9Y9xq2+87NrBZ+ypXI0HDhaB22RMO6ei7oHrsi3Pok8TcPtt/u0iVRwDYk//Jp8ImISKihngnNBBR4UR759iy1j5Q3OpDG1x5Jvs8oYSfdufKlQ7RVu9eU3Ir/fUclSH2WCy///EC/4dtbgVYHWETeT4tjyJrZOmzT7XW1UuaHsR8r8ghiOfkvIvafuO5Xf0yhRihzra2cZXCNaNgubNNBZXN5InsmntY8k8uM7qdc4A9TZ4vzpsWT/ffc7h6SVxtVOnyjyk/JO8GHgLxWGxmn1OwCshajG4b8NcDGXgB+L2eEl3vn6qf3WcZvJEACsjZSgmpgHuJJ0eh5u9/SMTuhcTWtcmpcUOTKS0nFAMlvrWwHPY3lV2X1CS8rOFY7K/fZUVG4d+TtWJzH99reDoKKhuR1wSmpno0KaaVDr//6zab15Pjq0jQoJR8M8R2ravXadVsIKMVR9tynb4lSOJ3el5+qFL8dhhl+IwUsoy4K+t2/GSIbyLh5DzlpUXAAA/vzv0d0l5tP+2n5nBXLqNZAhgags8Dm0ErRyEhVg+Em9+qqN4VkT5L2AiqwAzJZ5+Rvgo7SHQiX04Ic2s04pF/1im3gTEx/va74lBFzuqqgQ/rp17bYxs44GSVVRKhWyC0qjBnY35Bt3I9VFa+RIeHNHx9KXWIrpnBXhViYg/APJYfmAzVucUrYgEUbcBj6b0Hdwk1ahiV2JHwe2HYAD9EwnXoG5x1VaAs+OYD1a8NldxvC0Lbb/sQoJAycN0YlC5JE4ctnO8hIUz+RVAUzirsU5tCz1iFKGuIm3+RNb0dEJ5s/32HDEWekeWEh89rzwrcyJzLA3rfwLssUCAza2SV8UrlJ17SeuCpTX/l/PB0Anpmb+uR+PjFiJtac6j4UNGqLOdh1t6UIvbxLjXQ3h+KXT1o0aQyJqyfX0InzslW/bs2yp/Wb/JDVjKFL+Aw9sh4zARledaW8JXnXVxnNIFNQHyZDGle7RMDUI2O9hFUmI6/vyJeCPTI/DpQ5QSly5m+IGaENRXJwK9WhvWtQ+NE2ZPF3rvfo265QJSSGQJ3curj8uP4mXgqoW8fk6U9rkAA5QWl3uUXwyqSCUuJK9JE4ZwyMpKSxyqQWTG1KvwMifcEkexL8ZTPX3jNIJML7B+vs2xHfdIafx0WDR0PcJr/llO0Pg7QMWr4jk1KzgDi7zFo3zoG8L1MAz+HstUk4ZrXDYu0zT1kPlkGQerwszC5oURE2Fma9EFT7nUxUXAesJZq6MdtaCpGA4m6lKPinI/rgLHql1pks3ckXmAw9SL/68l1cS5sHWaVjWVw6CUnnJ4GmiduKr1hgiRu0Svel4K1wVysA/jkCdUzzd+vy3vqbRYhzqMIxGN4OmIbJr85fs9Eo/A5CHDiRapNqa8SkubYg5PZLw8yU1vaetq2trhSV1IklFXHxkGmIcjXQzMxwZs1jhv1guUm0UlgHV81NxKCRkpP2sTi2Rf0mTjX3NV3esNMQ1sDCz0hzNUGF4YxL/gk2BbS8ZRqW2vQydHtgxE6y9t+nHHycZ4ypwx9DM1jfsNd0b5enefo+ZvR7LLX80CsmDLGJ7eXbdOmQjP3TlRliACG4heHJMx89u7y4LSY/1liRscV6QbUbX3sbOg5/Q4n8ae6BnTRP5ruQ73gDyMaDOv+BMw4JIja+7jtTPw0+Jj2M9pZXfsh4ukP8u0Zw/R9KTtY7VmKPNhaTLbbIXznwoTrqdvZpNdDJMZcY0jG/lokt7A6dnE/+EKIBuekZeOARg6z4gaJ4j8J3en5kfla5wG3YigZjfiHQ9AdJ4/M28SWHYy7X7K3PggyOtvToUK8MyBCnyFymD3p1Wc2wyND/kU/b727KVzna+u15kbGjTsPkfXw0HWKqxPjf0MZ27jcr9iS5VA7//4PZaHFhuXtpZZh2v7pnt7s0VnrPua0fqc4a2Pew7QvCctTTeZWnDhT2M22CxDoGzNEF1q2rsFhSY+pUxnzGAa6Qys2oo5XA3N3GWY1FXsO/N6B06bzljFfVB9XyMEEwzC3tG9cKm0ZOyi7FiBB4ISPvMyh8tPmcUBu8kwOYoZLBSOMgN+4lW11q2SdbR4X5Vlu3/n/lpxdh1CmmOPB7JTv6owj+jkm3uis8cUT0Bk9H8/fGeD970NegRoGKvgon1htWdfcRMeU2Afae4ra+ZbIUGOXQoFPJTXucNHAOCVElHsn+E01MLPX+Z7wh2X+Gbv5wyd2g5763MA2I4v4DAjAW26kZzbap1YE2Dx/ompMr1Bp7zANBhVADKVAZ5hTFsPLXFPMMFmfAVCKn6llNKGHUEHBXHwZ/eEyxGIAW641LxHA2WFml0w7ldJvbx/nKxP/s0+56vC8zI5CMIw+3KaSpAFeFKN1Sa5CCmH5JnyHT48dVuqaFVuD6NV5gRW9SaGQlC9YDNVys8AqR5ID9Of1QxqAdbfaJXO5JLrybtnAtk2ISuXO+eE/7dGjS7AI+b5cfg0b7FpK+bJ1PB35s7zHKDqbqiYlDpmi/5z4veTTvtFzJriV4OlEmiJRvqHTlR1Uke/xbZdkRgu0/tTE8jytuyI1QL6nziRObXogmgoXt8QD7wqFjFTdhhYbMR2ts3lQ2A4a28zBtGeVMFcOF/Rcl0DmaQxB6PI1zAFenUpEHCYujBqcLpqb3aKDTxH1klChPb8U1uaqwQ8wnm4wZEy01TTSzxY1q5/XVUb2S9vVroc6UO6AJccizXuxsUCksgqq5XXZ9IIbvXmDWuedrcTLvZ6ZxPHA+n0HhSfS2Os/KuuG9JRDU3UOllQKhT9QT15B3cp9AUtA4CipORXfBhmv6b6KGNcdGERy8g1Avah6KwM2oBijfd2SCzmgKMTd/kOhuo/vRuKxuSg3WcdYVKEEKrwV4ciCQa5U9o11mBp+Wh/J6TJQhQCYhNsPHangBiKabYvATM7i2PJLUJlAZ7ElbZar6dIcFh1v9iWsu/JLVHxPiP9IXHuFYKW98Lq0jj75eXo8pcW80Nf70pF4bUsbmM+z+G4eRXA0iSYqisPAC0mHE5sd9fUawHwNay0lPA3jKKqnG0qtLJEmFypXQT8a5YZ0jGnEsi+Mz9/6qr7Pat7Xg/FlnVQLm+chxU6NnJWqx2/rmocZj/crCkA51f0SIGBX4pRJIfaJXvlowcQpLvsICFzDiFIgK3OG7/w6bk6A4Bzhg4XxlDcg4+IREh8lzWUDlEWpewZJwvaWlkTcFCONCTFCECnuaPbvUuQbLutvoN/3iUQK686PB4FZKVD8rGgDC3X08slwv5dINjBNy01lu2XXUjn+FY5R1ykKX8HWC428oQwJn5o4x1PZ+02/XC0Pf+/67P0uScS5xJ46fFpmARhmdsj48oz1zoapjIu+o7g33XSnoOBM+QNoFZSPYHbmuL+6O54J+s4FalYYCch/aBRgg0CpYftM+s48Opd4tZK2IoZfoOwgzzffiveWM0qmktvjgIEPYvV7SjNN8j4q96XW8BMJAUKHjaqadSUO2PkNbcTmS1g/OsMuMEDeLLAaz7/l5jr/doSiRfnEF8YpdUSgkbu4ITS2FJ78W8sOu1bwGp0QG8ar3+MWTIXyQacvxfP/ADfEqqi/2EZOzMTd3P2asQ19e82YX489YdS1QWtLIelCVzAqsy6CgdgGWVQ1+ekIX0KQLI5FbtT3gEhgig/x3UYvJPJ1tGxjLk+WPFOWCIVjCiWmf6PrVzjmonmwdbGyIBNzpT8lyu7prH3X8qSYmgaIjf6K1e0jUnfD853c/Vx1acXjEOY0Q0WimNj7rVEdLgn0K2Bsdbaz9qpoZ7HbBdL9QgXdNgI+GV0O00m9kWZapCk5I/w5CwFT7JymJe0tWnFOvK4oZ6mwR7lcBKer0/tu0YIdT7OHU0cNICO7o8UBPA/Nc7eWnwRN8VmJOwCGpZh3/myisRQ71NX4AZP5E8Qczcuu/06sfzP8YpUIlo7Jw/kECZZ1DoH+iHvrWxwyXNHPdTAzPlvrc7E04qPxJYv6dCZJy7/SAinAOca5zWjnD4YzGWOe1Fv1UJ5DSOSK546330Y7wVszZtT4vQg3P2q2Oxd3ipjUvXLZoB6G9gXTsUH2Murks+wx5Vtb+FAMCw+Hv0JJwgWX4/4NHKcdg8NMTr0db3yF6gPJnW5V9TgO5PeDX1SPh5X0fF0yBPfuXhDaUyqTlmVR/7WjAPSBLqDS3bfLJ1TyiV2XZ2PjDb1M+zg4R8grcTutwQAfikshMT5TWzX5nWoghq3pnU6B3XlNTfnQjUkAFBF9K/rbcePYq+XsQ47/C7KWicybOyUwH0+Teije2WZhbZ23hBpO73Jit3W80hSHZr2DfhuC/vTjzs6ZeLcWy2C51nWIiVbeZwxhhACLbGp9U1U1Mq4lAI9I9Mjdulg1byrmlBLfeG4zKGXgAVVb2VeOnPSff2fMem1ZJWrrkdT894c2hSsGP5IGijJSFwtbVKoOdsbuFT/iS1dGzCzy4UqVK3WKmutR1aJ2pBcjg02gWbN0zaMHmWoeTGleyQ3/A06kyFJDdYnnma/wujCQi/OL+irfdJNvFANbguxHdDthLsye2CltimDO2x5UIQEqPX4YAZ/5YDzy1XaxQ6g+UEK6vym3kFwvoISQbXJ4opeqJVkKJG+4ciBHThCWlGBGtzseXfJu+Bv750Fsz11VC5S9Cmmridn3QiwIt7DR7/ph4GT6KxdkGC7M3/k285MFpyWcBMJiOhvsCDk9ZwcNqoU/WWanA0hac956FLHtUq3F4YT2Q6OnjDeWcsGFevbrNFxX1DXrOu/iHoyRo6haz+7FR6xf6gPtZxdy8OnbueN4HsnZxjCBY8UDF03yY3Q1k5DUgb+XfBdEdyJv6BRk0vae+VjFSnru3/OwStL9cKBWXKjPwYk5brF+NTwM7I+N5Dd9ZfYkOcGoj2tp7r/a71xIUuv7v+uNwFEThAG4V9AZp2MeJDrp/3/9cizAmi9923z3DUaPkFHUUv43PBNKKnoeSCGVk/DDxjQ58b67QCWdtJ6oTMKe16gfI9UTCdJsoDQDFOD/vvO2mWkMeh9mFxHx24UGpzb4DFKuXHtMq734NXVk3UT9NOoTNeTE7Fv7cL7x3fyYr4UeKo9QXx/jrWVWZLNO7u+PLoFlv3wUMA61IlJz545A94FFzeR9bYfevzcF9qWi8oneD6qz8zL8Mmu2d6SOI/WPPYu0J2vLByHhfR48tfdgeBDX+J86yk+jL1U9fFPNVGhHG6TXRsxDGu3fGZIrUTEAWp+Zh15G+WRiyFSvgrjacBfhKZ6URh+ylv86Va/qbStM06koq63Wr9PffCdVi588BSN32Qbyf17iQbxTAOqfoU3feq/BAmX7Ee9PDqGc0pl+5DiqP9EtmtVlRQdLvmvQI0r0UQieWXrC5gwZguwTKMg4HcL7XBr3Z2FAPdIwbVv3bl3tOj5OjOoW9MjdFyig7e75Q/bKj4sJUkMMY5kwlaPCSnHlv8TOdpUYGOT3nwE5wvZBIaPWHyffGuf+JC5DIv/rDPC3Sk9760ygnWrz9i55XGgNhV3bjVb2xuZ/0QY5Kn62nOM46Fov6h+Sj5hK7UlaTSusU9qiAwbBBejMuPSh1UEThejSQIavio3C+ap9hkC/2s7bvC5+riQa9wXXy9MCPT9BrmdGGFVh3ZefTwi5ShIXW30zt2nYXb9xm+behVoJ4B5b2vKrdx8oGtJN5n0n7z9lHph8VmDFRhK2EtxG3M4OAVa1rTLi3KqERqZ8nsvcSM+y2rldEtaGVvIclg1Vx1R3/01cYfcEfTykpz+VRVyC5nnAPPG+6IX+KebmXKVOegsOJtl36A9fncbivJz5esMBr0Kcsil0LNzcj+AAvSiu3e8baBBa/d2BpW8uXNDwt7Ux2ie6WQtkuQc3m+Czkf2vuvLiBnyPA31PNxMJkBCj4isNxnlI7LGq2Ijr4F7MFydHg7QFl0hrSa1Elft4qae6ySh5UCSS/Cr3yUluTeKFeZIBr18EtHFLD+M6zarmRlywXdt2hjQNHAL52ffOwmRCj56oKa0m6sbcqd2WJm2fb9QETagpn+yB1VpznnsJRZUMNyG8R/9v1jUpCj7wPfXK+l6B1VcQarOtouskAPtA/33EhOtSE8WXTECtkcoNW2V4Rek1xMRI2rwoIoHSzAbpVxYrZqDjIwNjW0HsYI6ghzGPBFl9QFAxt5e7gkXr/gQQ5pmmExftkvIJf2C/0NsUKKUapn1B/072ejNblzi+VFvOVVqRH6FR21L/S+N8McJfZp0ehSe6Htb7blf7pHGyCV15F1plfMuUWSoyVeNh7znXNPzIlrfKE8iDcYHmb1EqLDmFrwOryrYAC7Q7vcNxkNLIGPUwGAluiCNbY6liqghuR/NoCJnPxiAIyXjna/uwocNwZc3rJD4z1ezR762H462nP1JQSZzE+GdvmnVYUfjQU1raskJ2nGQwKSP/IwowSi6GIFhZ4oV1mmyGi3ew0oDzlWcGiPCbp0EbV8uhakUC1EyXx9ZrqAUur6DuzGUx4uT6w0J0B11zLCjdCKY/C1vEHSbPhpVlxaP9MFeWkkdbYGIbRoATk6k/fM6gvcLWzTq1peoJStDlNrDAnueeFR4VHdm0LRJRUl6cipKj/pYuyem1Z8TX6nZ4c/pgRI88pE5407WfHcIXbaDWVlyU1PAXtb29Fa/EVb1D9p6aE13ZF/LY+d8uAwXv0RolYKKAig1+MDaiMTwQlNOvwesyOhVsPkfm+cnQ3er3VtGBnIYAeef3fPOQiCNFGhxHTHjYRppXEAZqTpGspc0b8EuYljkulNPO+Tygwc1uJyw92zjMCuk7o6F7xXr2TyCdynjUVzJP5u5miBZmPT5CM4kJi8qdxSL82ifIyixJmmqCMgj79FHlAAXZeO5Yfmi6Wb8xHP6jKAEotDakprUyo4sG68J1W8WkZWjgAAAA==';

/* ---------------- head assets ---------------- */

var CSS = [
/* The page background has to beat the theme's own `body{background:var(--color-background)}`
   (which is #ffffff). Both are bare `body` selectors, so the winner is whichever the cascade
   sees LAST -- and this stylesheet is appended to <head> at runtime while Horizon inserts its
   own sheets asynchronously, so the order is a race. It was lost on a real 1920px Chrome and
   won in testing, which is the worst way for a bug like this to behave.

   `html` is the real fix: nothing in the theme sets a background on it, and the html
   background is what paints the viewport canvas. The !important on body is there so the
   element itself can never go white either. */
'html{background-color:#0d0f17}',
'body{background-color:#0d0f17 !important;color:#E2E8F0;font-family:"Inter",sans-serif}',
'#tokenmerch-root{background-color:#0d0f17}',
/* Held back until the stylesheet that gives the markup meaning has arrived -- see
   reveal() near the bottom. Opacity rather than visibility or display so the layout is
   still live underneath and anything measuring an element gets a real answer. */
'#tokenmerch-root{opacity:0}',
'#tokenmerch-root.tm-ready{opacity:1;transition:opacity .18s ease}',
/* The way back from the cart. It was brand-accent purple at 11 px on a dark card,
   which is legible once you already know it is there and close to invisible if you
   do not. A lighter tint of the same accent keeps it secondary to the green button
   without hiding it. Its own class rather than a utility so it cannot depend on the
   Tailwind build having picked the colour up. */
/* Scoped to the root id, because the Horizon theme ships `.page-content a{color:
   currentcolor}` and a bare `.tm-keep` loses to it on specificity -- (0,1,1) beats
   (0,1,0) -- which left the link inheriting black on a near-black card. Same cascade
   race as the white gutters: the theme is not later, it is more specific. */
'#tokenmerch-root .tm-keep{color:#C9A9FF !important}',
'#tokenmerch-root .tm-keep:hover{color:#FFFFFF !important}',
/* The token slot before there is a token. The crate sits in the frame rather than an
   empty square, and the line beside it says which of the three waits we are in:
   nothing pasted, being checked, or refused. */
'.tm-slot-note{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:12px;font-weight:500;letter-spacing:.04em;color:#64748B;text-transform:lowercase}',
'.tm-crate-busy{animation:tmCrate 1.3s ease-in-out infinite}',
'@keyframes tmCrate{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.6;transform:scale(.94)}}',
'.tm-dots{display:inline-flex;gap:3px;margin-left:7px;vertical-align:middle}',
'.tm-dots i{width:4px;height:4px;border-radius:9999px;background:#9945FF;display:block;animation:tmDot 1.1s ease-in-out infinite}',
'.tm-dots i:nth-child(2){animation-delay:.15s}',
'.tm-dots i:nth-child(3){animation-delay:.3s}',
'@keyframes tmDot{0%,70%,100%{opacity:.25;transform:translateY(0)}35%{opacity:1;transform:translateY(-3px)}}',
'.glass-panel{background:rgba(22,26,38,.85);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.08)}',

/* ---- the header links sit hard right ----------------------------------------
   This used to be done with a `hidden sm:block flex-1` spacer between the wordmark
   and the links, and it never worked: the spacer measured 0 px wide at every width,
   so the links sat tight against the logo instead of at the right-hand end of the bar.

   The cause is a specificity-free collision. Tailwind's own sheet defines BOTH
   `.hidden{display:none}` and, inside @media(min-width:640px), `.sm\:block{display:block}`
   -- and Horizon's base.css ALSO defines `.hidden{display:none}`. All three are a single
   class, so they tie on specificity and the last one in document order wins. The theme's
   stylesheet loads after the Tailwind CDN's injected <style>, so `.hidden` won at every
   width and `sm:block` never got a look in. (This is the same thing the inline-style
   comments elsewhere in this file are working around.)

   So: no spacer, and an auto margin from OUR stylesheet, which is ID-scoped and beats
   both. It needs no media query -- below sm the wordmark is an in-flow `flex-1` child
   that eats all the free space, and the flexbox algorithm resolves flexible lengths
   before auto margins, so there is nothing left for this one to take. Verified at 390. */
'#tokenmerch-root .tm-headlinks{margin-left:auto}',

/* ---- which way the size guide opens -----------------------------------------
   Up by default, down on desktop, and that difference is load-bearing rather than
   decorative.

   DOWN is what Michele asked for -- the left column is 140 px shorter than the right
   since the cart pane moved across, so there is empty space under the customizer and
   the panel may as well use it instead of covering the size chips you are reading it
   for.

   UP has to stay below lg. On a phone the panes are grid items of one column, every
   .glass-panel is a stacking context (backdrop-filter makes one), and the cart pane
   comes after the customizer in paint order. Measured at 390 with the panel flipped
   down: elementFromPoint through the middle and bottom of the panel returned
   .tm-pane-cart, not the panel -- only the top tenth, the part still over the
   customizer, stayed visible. Opening up it overlays the preview pane, which is
   EARLIER in paint order, so it wins.

   Both live here rather than in the element's style attribute so neither needs
   !important to beat the other. */
'#tokenmerch-root #tmSizeGuide{bottom:100%;margin-bottom:8px}',
'@media (min-width:1024px){',
'#tokenmerch-root #tmSizeGuide{top:100%;bottom:auto;margin-top:8px;margin-bottom:0}',
'}',
/* ---- the running order on a phone -------------------------------------------
   Below lg the grid is a single column, so the page reads in DOM order: chart,
   customizer, cart, product, preview. That is not the order the job is done in --
   you end up customising a product you have not chosen yet and scrolling back up
   to see it.

   `display:contents` dissolves the two desktop columns at this width, so all five
   panels become grid items in their own right and `order` can sequence them across
   what used to be two containers. Nothing about the desktop layout changes.

   Their wrappers' vertical spacing has to go with them: the grid's own gap-6 spaces
   the panels now, and the columns' space-y-5 / mb-6 would stack on top of it. */
'@media (max-width:1023px){',
'#tokenmerch-root .tm-col{display:contents}',
'#tokenmerch-root .tm-col>*{margin-top:0 !important;margin-bottom:0 !important}',
'#tokenmerch-root .tm-pane-chart{order:1}',
'#tokenmerch-root .tm-pane-product{order:2}',
'#tokenmerch-root .tm-pane-preview{order:3}',
'#tokenmerch-root .tm-pane-custom{order:4}',
'#tokenmerch-root .tm-pane-cart{order:5}',
'}',
/* The wordmark scales with the bar rather than sitting at one size: at 390 px it
   comes out about 16 px, and it keeps shrinking on narrower phones instead of
   crowding the buttons. */
'@media (max-width:639px){',
'#tokenmerch-root .tm-wordmark{font-size:clamp(13px,4.3vw,19px)}',
/* Five product chips across a 390 px phone leaves 49 px of content per chip, and
   OVERSIZED T and SWEATSHIRT are single words wider than that, so they were cut off
   mid-word. Four across gives 63 px, which clears the longest label with room to
   spare, at the cost of one more row. !important because the grid sets its columns
   in an inline style, which a stylesheet rule cannot otherwise beat. */
/* Three across, not the desktop five. The labels are single words -- SWEATSHIRT,
   OVERSIZED T -- so they cannot wrap, and the theme renders these chips at 13.3 px
   rather than the 12 px `text-xs` asks for. Five columns gave each chip 49 px of
   content against the 59 px SWEATSHIRT needs; four, even at 11 px, was still 3 px
   short. Three gives 88 px, which fits every label at its natural size with no font
   override at all. The cost is a fourth row and a ragged 3/3/3/1 last line, which is
   a fair trade for not shaving type down to 10 px on the control people actually use.
   !important because the grid sets its columns in an inline style. */
'#tokenmerch-root #tmProductGrid{grid-template-columns:repeat(3,minmax(0,1fr)) !important}',
'}',
'.glow-accent{box-shadow:0 0 25px -5px rgba(153,69,255,.35)}',
/* The track used to carry a 1px white border, which is what showed through as a pale
   sliver where the rounded cap met the black end. The outline is now a faint slate ring
   OUTSIDE the track, so neither end is lightened. */
'#tmHue{-webkit-appearance:none;appearance:none;width:100%;height:10px;border-radius:9999px;outline:none;cursor:pointer;border:0;background:linear-gradient(to right,#FFF 0%,#FFF 6%,#F00 6%,#FF0 20.7%,#0F0 35.3%,#0FF 50%,#00F 64.7%,#F0F 79.3%,#F00 94%,#000 94%,#000 100%);box-shadow:0 0 0 1px rgba(148,163,184,.28)}',
'#tmHue::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;border-radius:50%;background:#fff;border:2px solid #0d0f17;box-shadow:0 1px 3px rgba(0,0,0,.65),0 0 0 1px rgba(148,163,184,.55);cursor:pointer}',
'#tmHue::-moz-range-thumb{width:15px;height:15px;border-radius:50%;background:#fff;border:2px solid #0d0f17;box-shadow:0 1px 3px rgba(0,0,0,.65),0 0 0 1px rgba(148,163,184,.55);cursor:pointer}',
'#tmWeight{-webkit-appearance:none;appearance:none;width:100%;height:10px;border-radius:9999px;outline:none;cursor:pointer;border:1px solid rgba(255,255,255,.2);background:linear-gradient(to right,#4b5563,#e2e8f0)}',
'#tmWeight::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#9945FF;border:2px solid #0d0f17;box-shadow:0 0 0 1px rgba(255,255,255,.5);cursor:pointer}',
'#tmWeight::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#9945FF;border:2px solid #0d0f17;box-shadow:0 0 0 1px rgba(255,255,255,.5);cursor:pointer}',
'#tmWeight:disabled{cursor:not-allowed}',
'.tm-qty{width:20px;height:20px;border-radius:6px;border:1px solid #272d3f;background:#161a26;color:#cbd5e1;font-size:12px;line-height:1;cursor:pointer;padding:0}',
'.tm-qty:hover{border-color:#9945FF;color:#fff}',
'.tm-rm{background:none;border:0;cursor:pointer;line-height:1;font-size:15px;padding:0 2px}',
'.tm-cartbtn{font-family:"JetBrains Mono",monospace;font-size:10px;line-height:1;padding:7px 9px;border-radius:8px;border:1px solid #272d3f;background:#161a26;color:#cbd5e1;cursor:pointer;white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;transition:all .15s}',
'.tm-cartbtn:hover{border-color:#9945FF;color:#fff}',
'.tm-cartbtn--warn:hover{border-color:#f87171;color:#fecaca}',
/* The theme colours its own links, and on a page template that colour is BLACK, which blanked
   the wordmark out until it was hovered. Pinned here, id + class so it outranks the theme, to
   the same slate the storefront header already resolves to -- hover still brightens it. */
'#tokenmerch-root .tm-wordmark{color:#e2e8f0}',
'#tmWeightRow{transition:opacity .15s ease}',
'@keyframes tmspin{to{transform:rotate(360deg)}}',
'.tm-spinner{width:34px;height:34px;border-radius:9999px;border:3px solid rgba(255,255,255,.12);border-top-color:#9945FF;animation:tmspin .8s linear infinite}',
'@media (max-width:639px){#tmNet{display:none !important}}',
'.tm-wordmark{font-family:"Orbitron","Inter",sans-serif;font-weight:700;letter-spacing:.03em;text-shadow:0 0 18px rgba(153,69,255,.28)}',
'.tm-wordmark:hover{color:#fff}',
'#tokenmerch-root ::-webkit-scrollbar{width:6px;height:6px}',
'#tokenmerch-root ::-webkit-scrollbar-track{background:#0d0f17}',
'#tokenmerch-root ::-webkit-scrollbar-thumb{background:#272d3f;border-radius:3px}'
].join('');

var TW_CONFIG = {
  darkMode: 'class',
  theme: { extend: {
    colors: { brand: {
      bg: '#0d0f17', card: '#161a26', cardHover: '#1f2434', accent: '#9945FF',
      solana: '#14F195', cyber: '#00F0FF', border: '#272d3f', borderLight: '#374151'
    } },
    fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] }
  } }
};

function addHead() {
  document.documentElement.classList.add('dark');
  var head = document.head;
  function link(href) {
    if (head.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href; head.appendChild(l);
  }
  link('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Archivo+Black&family=Orbitron:wght@700;900&display=swap');
  link('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css');
  var st = document.createElement('style');
  st.id = 'tm-style'; st.textContent = CSS; head.appendChild(st);
}

function addTailwind(done) {
  if (window.tailwind) { window.tailwind.config = TW_CONFIG; done(); return; }
  var s = document.createElement('script');
  s.src = 'https://cdn.tailwindcss.com';
  s.onload = function () { try { window.tailwind.config = TW_CONFIG; } catch (e) {} done(); };
  s.onerror = function () { console.error('Tailwind failed to load'); done(); };
  document.head.appendChild(s);
}

/* ---------------- markup ---------------- */

/* ---------------- printing guidelines ------------------------------------
   The panel behind the scales button in the header. Kept as data rather than
   markup so the wording can be edited without touching any HTML, and so the
   same copy can be reused later on a real /policies page if one is ever added.
   [heading, ...paragraphs]. A leading '!' on a paragraph marks it as the one
   the customer most needs to notice and renders it in white. */
var LEGAL_SECTIONS = [
  ['Made to order, so sales are final',
   'Nothing here exists until you order it. Your token\u2019s artwork is printed onto a blank the moment the order is placed, which is why there is nothing to restock and nothing to resell.',
   '!All sales are final. We cannot accept returns or exchanges, including for the wrong size \u2014 please check the size guide before you order.',
   'That does not cover us being wrong. If your order arrives damaged, defective, or materially different from what you approved on screen, email us within 30 days with a photo and we will reprint it or refund it.'],

  ['What we will not print',
   'Every contract address is screened before you are allowed to order it. The screen reads the token\u2019s artwork, name and ticker, and refuses slurs and hate symbols, sexual content involving minors, explicit sexual imagery, gore, content encouraging self-harm, content promoting terrorism or illegal activity, and artwork or tickers that copy a recognisable brand or character.',
   'No automated screen is perfect in either direction. It will occasionally refuse a token that would have been fine, and it may let through something that should have been caught. We review orders as well and may refuse one the screen allowed. If we refuse your order you are refunded in full.'],

  ['Your artwork, your responsibility',
   'By ordering you confirm you have the right to have that artwork printed on merchandise.',
   'Memecoin art is very often copied \u2014 characters, company logos, photographs, the likeness of real people \u2014 and a contract address tells us nothing about who owns what. The responsibility for that sits with the person placing the order, not with us.',
   'If you hold the rights to something being printed here, use the mail button in the header. We will take it down and block the address from being ordered again.'],

  ['We can refuse or cancel any order',
   'We reserve the right to refuse or cancel any order, at any time, under our own guidelines or those of the companies we depend on.',
   'Printful print and ship every item, and they screen for intellectual property too \u2014 they can reject a design after you have ordered it. Everything sold here is also subject to Shopify\u2019s Acceptable Use Policy. A cancelled order is always refunded in full.'],

  ['What the printed item will look like',
   '!The preview is the print file. The image on screen when you press Add to Cart is the exact file sent to the printer \u2014 not a mock-up of it, not an approximation.',
   'Printing is still a physical process. Colour shifts between a backlit screen and ink on cloth, particularly on dark garments; placement carries a small tolerance; and garment-dyed cotton, glazed ceramic and poster paper all take ink differently.',
   'Token artwork comes from the token itself, and some of it is low resolution. Where that would print poorly we say so before you order \u2014 but if you order anyway, we print what the token gives us.'],

  ['Shipping',
   'Orders are printed and shipped by Printful from the facility nearest you. Production usually takes 2\u20137 business days, and transit is on top of that.',
   'We currently ship to Canada and the United States only. Any duties or import taxes that do apply are the recipient\u2019s responsibility.'],

  ['We are not affiliated with any token',
   'Printing a token\u2019s artwork is not an endorsement of it. TokenMerch is not affiliated with, endorsed by or connected to any token, project or team whose artwork appears here, nor with Solana.',
   'The chart is public market data shown for context. It is not financial advice and nothing on this site is a recommendation to buy or sell anything.'],

  ['Your information',
   'We keep your email and shipping address to fulfil the order, and we store the contract address and design settings alongside it so the exact file you approved can be reproduced if there is ever a question about it.',
   'Payment is handled entirely by Shopify \u2014 we never see your card details. We do not sell your information.'],

  ['Contact',
   'Use the mail button in the header for anything at all: order problems, rights takedowns, or a token you think the screen got wrong.',
   'TokenMerch operates from Ontario, Canada, and these guidelines are governed by the laws of Ontario.']
];

function legalHtml() {
  return LEGAL_SECTIONS.map(function (sec) {
    var body = sec.slice(1).map(function (t) {
      var strong = t.charAt(0) === '!';
      if (strong) t = t.slice(1);
      return '<p class="' + (strong ? 'text-slate-100 font-medium' : 'text-slate-400') + '">' + t + '</p>';
    }).join('');
    return '<section class="space-y-2"><h4 class="font-mono text-sm font-bold text-brand-solana uppercase tracking-wide">' +
           sec[0] + '</h4>' + body + '</section>';
  }).join('');
}

var MARKUP = [
'<header class="border-b border-brand-border/80 bg-brand-bg/90 sticky top-0 z-40 backdrop-blur-md">',
'<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-24 flex items-center gap-2 sm:gap-4 relative">',
/* logo square, left */
'<a href="/" class="shrink-0 block w-11 h-11 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-brand-card border border-brand-border/70 shadow-lg shadow-brand-accent/10"><img src="' + LOGO_SRC + '" alt="TokenMerch" width="64" height="64" class="w-full h-full object-cover"></a>',
/* wordmark. On a phone it is a flex child between the logo and the links, so it
   physically cannot overlap them; the absolute centring that did overlap them is
   kept for sm+, where the bar is wide enough for it. */
'<div class="flex-1 min-w-0 flex items-center justify-center sm:flex-none sm:absolute sm:inset-0 pointer-events-none"><a href="/" class="tm-wordmark pointer-events-auto text-white whitespace-nowrap sm:text-4xl lg:text-5xl">tokenmerch<span class="text-brand-accent">.xyz</span></a></div>',
/* links, hard right -- see .tm-headlinks in the stylesheet for why the margin is
   there rather than a flex spacer here */
'<div class="tm-headlinks shrink-0 flex items-center gap-1 sm:gap-2">',
'<a id="tmXLink" href="#" target="_blank" rel="noopener" title="TokenMerch on X" aria-label="TokenMerch on X" class="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-lg bg-brand-card hover:bg-brand-cardHover text-slate-300 hover:text-white border border-brand-border transition-all text-base sm:text-lg"><i class="fa-brands fa-x-twitter"></i></a>',
'<a id="tmMailLink" href="#" title="Email TokenMerch" aria-label="Email TokenMerch" class="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-lg bg-brand-card hover:bg-brand-cardHover text-slate-300 hover:text-white border border-brand-border transition-all text-base sm:text-lg"><i class="fa-solid fa-envelope"></i></a>',
/* The guidelines slot. Inert for now, on purpose -- the panel it opens is the next
   piece of work, and a button that pops up an empty box is worse than one that
   waits. The click handler goes on #tmLegalBtn. */
'<button id="tmLegalBtn" type="button" title="Printing guidelines" aria-label="Printing guidelines" class="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-lg bg-brand-card hover:bg-brand-cardHover text-slate-300 hover:text-white border border-brand-border transition-all text-base sm:text-lg"><i class="fa-solid fa-scale-balanced"></i></button>',
'</div>',
'</div></header>',

'<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-grow">',

/* search bar */
'<section class="glass-panel rounded-2xl p-5 sm:p-6 mb-6 relative overflow-hidden">',
'<div class="absolute -right-16 -top-16 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl pointer-events-none"></div>',
'<div class="absolute -left-16 -bottom-16 w-64 h-64 bg-brand-solana/10 rounded-full blur-3xl pointer-events-none"></div>',
'<div class="max-w-3xl mx-auto text-center mb-4">',
'<h1 class="text-xl sm:text-3xl font-extrabold tracking-tight">Drop the CA <i class="fa-solid fa-arrow-right text-brand-accent text-lg"></i> <span class="text-transparent bg-clip-text bg-gradient-to-r from-brand-solana to-brand-cyber">Get the Merch</span></h1>',
'</div>',
'<div class="max-w-3xl mx-auto">',
'<div class="relative flex flex-col sm:flex-row items-stretch gap-2 bg-brand-bg/90 p-2 rounded-xl border border-brand-border focus-within:border-brand-accent transition-all glow-accent">',
'<div class="flex-grow flex items-center px-3 space-x-3">',
'<i class="fa-solid fa-magnifying-glass text-slate-500"></i>',
'<input id="caInput" type="text" placeholder="Paste Solana Mint Contract Address (e.g., EKpQGS...)" style="background:transparent;border:0;box-shadow:none;color:#fff" class="w-full text-xs sm:text-sm placeholder-slate-500 focus:outline-none font-mono py-2">',
'<button id="pasteBtn" title="Paste from Clipboard" class="text-slate-400 hover:text-brand-solana p-1.5 rounded transition-colors text-xs font-mono flex items-center gap-1"><i class="fa-regular fa-paste"></i><span class="hidden sm:inline">Paste</span></button>',
'</div>',
'<div id="tmNet" class="font-mono uppercase whitespace-nowrap" style="display:flex;align-items:center;gap:0.5rem;padding:0 0.75rem;font-size:10px;letter-spacing:.1em"><span class="animate-ping" style="width:10px;height:10px;border-radius:9999px;background:#14F195;flex:0 0 auto"></span><span style="color:#14F195;font-weight:600">Solana Mainnet</span></div>',
'<button id="fetchBtn" class="bg-gradient-to-r from-brand-accent to-purple-600 hover:opacity-90 text-white font-semibold px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 transition-all shadow-md text-sm"><span id="fetchBtnText">Drop</span><i id="fetchSpinner" class="fa-solid fa-spinner fa-spin hidden"></i></button>',
'</div>',
'</div></section>',

/* workspace */
'<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">',

/* left column */
'<div class="tm-col lg:col-span-5 flex flex-col space-y-5">',
'<div class="tm-pane tm-pane-chart glass-panel rounded-2xl p-5 relative">',
'<div class="flex items-center space-x-4">',
'<img id="tokenImgSidebar" referrerpolicy="no-referrer" alt="Token" class="w-14 h-14 rounded-2xl ring-2 ring-brand-accent/50 shadow-md object-cover bg-brand-bg">',
'<div class="overflow-hidden">',
'<h2 class="text-lg font-bold text-white flex items-center gap-2 truncate"><span id="tokenName">&nbsp;</span><span id="tokenTicker" class="text-xs font-mono bg-brand-border px-2 py-0.5 rounded text-brand-solana"></span></h2>',
'<p id="tokenCaDisplay" class="text-[11px] font-mono text-slate-400 mt-1 truncate max-w-[220px]"></p>',
'</div></div>',

/* The screening light. Hidden until an address has been dropped, then green or
   red for the rest of that token's life on the page. */
'<div id="tmScreenRow" class="mt-3 flex items-start gap-2 text-[11px] font-mono leading-snug" style="display:none">',
'<span id="tmScreenDot" style="width:9px;height:9px;border-radius:9999px;background:#475569;flex:0 0 auto;margin-top:3px"></span>',
'<span id="tmScreenText" class="text-slate-400"></span>',
'</div>',
'<div class="mt-4 pt-4 border-t border-brand-border">',
'<div class="flex items-center justify-between mb-2">',
'<span id="tmChartLabel" class="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Chart</span>',
'<div id="tmRanges" class="flex items-center gap-1"></div>',
'</div>',
'<div class="relative bg-brand-bg/80 rounded-xl border border-brand-border overflow-hidden h-24 lg:h-[200px]">',
'<canvas id="tmChart" width="1600" height="384" class="w-full h-full block"></canvas>',
'<div id="tmChartMsg" class="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-slate-500 pointer-events-none"></div>',
'</div></div></div>',

'<div class="tm-pane tm-pane-custom glass-panel rounded-2xl p-5 space-y-4 uppercase">',
'<h3 class="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold border-b border-brand-border pb-2 flex items-center justify-between"><span><i class="fa-solid fa-sliders text-brand-accent mr-2"></i> Merch Customizer</span></h3>',

'<div><label class="block text-xs font-mono text-slate-400 mb-2">COLOR <span id="tmColorName" class="text-slate-500"></span></label>',
'<div id="tmColors" class="bg-brand-bg p-2.5 rounded-xl border border-brand-border" style="display:flex;flex-wrap:wrap;gap:7px;max-height:104px;overflow-y:auto"></div></div>',

'<div><label class="block text-xs font-mono text-slate-400 mb-2">POSITION</label>',
/* The options are filled in by paintStyleOptions() from the product's own `styles`
   list, so the menu only ever offers placements that product can actually print. */
'<select id="printStyleSelect" class="w-full bg-brand-bg text-slate-200 border border-brand-border rounded-xl p-2.5 text-xs font-mono focus:outline-none focus:border-brand-accent"></select></div>',

/* text under logo */
'<div><label class="block text-xs font-mono text-slate-400 mb-2">TEXT</label>',
'<div class="space-y-3 bg-brand-bg p-3 rounded-xl border border-brand-border text-xs font-mono">',
'<label class="flex items-center justify-between cursor-pointer"><span class="text-slate-300">Contract address</span><input id="tmShowCA" type="checkbox" class="w-4 h-4 accent-purple-500" checked></label>',
'<label class="flex items-center justify-between cursor-pointer"><span class="text-slate-300">$TICKER</span><input id="tmShowTicker" type="checkbox" class="w-4 h-4 accent-purple-500" checked></label>',
'<div id="tmColorRow" class="pt-3 border-t border-brand-border space-y-2">',
'<div class="flex items-center justify-between gap-2"><span class="text-slate-400 shrink-0">Address font</span><select id="tmCaFont" class="bg-brand-card text-slate-200 border border-brand-border rounded-lg px-2 py-1 text-[11px] font-mono focus:outline-none focus:border-brand-accent"></select></div>',
'<div class="flex items-center justify-between gap-2"><span class="text-slate-400 shrink-0">Ticker font</span><select id="tmTkFont" class="bg-brand-card text-slate-200 border border-brand-border rounded-lg px-2 py-1 text-[11px] font-mono focus:outline-none focus:border-brand-accent"></select></div>',
'<div class="flex items-center justify-between"><span class="text-slate-400">Text colour <span class="text-slate-500">(both lines)</span></span><span class="flex items-center gap-2"><span id="tmColorHex" class="text-slate-300">#FFFFFF</span><span id="tmColorSwatch" class="inline-block w-6 h-6 rounded border border-white/30" style="background:#FFFFFF"></span></span></div>',
'<input id="tmHue" type="range" min="0" max="1000" value="0">',
'<div id="tmWeightRow" class="pt-2 space-y-2">',
'<div class="flex items-center justify-between"><span class="text-slate-400">Font weight</span><span id="tmWeightVal" class="text-slate-300">700</span></div>',
'<input id="tmWeight" type="range" min="400" max="900" step="100" value="700">',
'</div>',
'</div></div></div>',

'<div><label class="block text-xs font-mono text-slate-400 mb-2">SIZE</label>',
'<div id="tmSizes" class="font-mono text-xs" style="display:grid;grid-auto-flow:row;grid-template-columns:repeat(5,minmax(0,1fr));gap:0.375rem"></div>',
'<div id="tmSizeGuideWrap" class="mt-2 text-[10px] font-mono" style="position:relative;display:inline-block">',
'<button id="tmSizeGuideBtn" class="text-brand-accent hover:text-white transition-colors" style="background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:2px">SIZE GUIDE</button>',
'<div id="tmSizeGuide" class="rounded-xl border border-brand-border bg-brand-card shadow-2xl" style="display:none;position:absolute;z-index:60;left:0;width:392px;max-width:88vw;max-height:260px;overflow:auto;padding:12px"></div>',
'</div></div>',
'</div>',
'</div>',

/* right column: preview.

   NOT sticky, deliberately. It was `lg:sticky lg:top-24` until Oct 31, and that was a bug
   dressed as a feature: measured at 1440x900, this column is 1024 px tall and the sticky
   offset is 96, so it needed 1120 px of viewport and overflowed the bottom by 220. Once the
   pin engaged there was no way to scroll to the bottom of it -- the lower edge of the preview
   and the spec lines under it were simply unreachable on a laptop.

   It also meant the two columns moved at different rates while the left one (1370 px) kept
   scrolling, so nothing in the customiser could be lined up with the preview beside it.
   Michele: "the parallax when you scroll is pretty brutal, you cant line up the merch
   customizer with the image preview."

   Both columns now scroll together. If the preview is ever wanted pinned again, it has to be
   made shorter than `100vh - 6rem` first, or it will go back to hiding its own bottom. */
'<div class="tm-col lg:col-span-7">',

/* product slots, above the preview */
'<div class="tm-pane tm-pane-product glass-panel rounded-2xl p-5 mb-6">',
'<h3 class="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold border-b border-brand-border pb-2 mb-4 flex items-center justify-between"><span><i class="fa-solid fa-shirt text-brand-accent mr-2"></i> Product</span></h3>',
'<div id="tmProductGrid" class="font-mono text-xs" style="display:grid;grid-auto-flow:row;grid-template-columns:repeat(5,minmax(0,1fr));gap:0.5rem">',
PRODUCTS.map(function (p) { return '<button class="tm-product" data-product="' + p.id + '">' + p.label + '</button>'; }).join(''),
'</div>',
'<div id="tmDesc" class="mt-4 pt-3 border-t border-brand-border/60">',
'<div id="tmDescTitle" class="text-[10px] font-mono uppercase tracking-wider text-brand-accent/80 mb-1.5"></div>',
'<button id="tmSpecsToggle" class="mt-2 text-[10px] font-mono uppercase tracking-wider text-slate-500 hover:text-slate-300 transition-colors" style="display:none">+ Specs</button>',
'<ul id="tmSpecs" class="mt-2 text-[11px] leading-relaxed text-slate-500 m-0 pl-0" style="display:none;list-style:none"></ul>',
'</div>',
'</div>',

'<div class="tm-pane tm-pane-preview glass-panel rounded-2xl p-6 relative flex flex-col items-center justify-center min-h-[520px]">',
'<div class="w-full flex items-center justify-between mb-4 text-xs font-mono border-b border-brand-border pb-3">',
'<div class="flex items-center space-x-2"><span class="w-2.5 h-2.5 rounded-full bg-brand-solana animate-ping"></span><span class="text-slate-300 font-bold uppercase tracking-wider">Preview</span></div>',
'</div>',
'<div class="relative w-full aspect-square max-w-[620px] mx-auto flex items-center justify-center bg-brand-bg/60 rounded-xl border border-brand-border/60 p-2 shadow-2xl">',
'<canvas id="mockupCanvas" width="1200" height="1200" class="w-full h-full object-contain rounded-lg"></canvas>',
/* Covers the canvas while Printful's template image is still in flight. Without it the
   renderer fell through to the drawn placeholder garment for a beat on every product
   switch, which read as a glitch. Layout is inline: Horizon overrides utility classes. */
'<div id="tmLoading" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:rgba(13,15,23,.72);border-radius:.75rem;z-index:5">',
'<div class="tm-spinner"></div>',
'<span class="font-mono uppercase" style="font-size:10px;letter-spacing:.12em;color:#64748b">Loading preview</span>',
'</div>',
'<div class="absolute top-3 right-3 bg-brand-card/90 border border-brand-border rounded-lg backdrop-blur" style="display:flex;align-items:center;gap:2px;padding:3px">',
'<button id="tmPrev" title="Previous view" class="w-7 h-7 rounded-md text-slate-300 hover:text-white hover:bg-brand-cardHover transition-all" style="display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-chevron-left text-[11px]"></i></button>',
'<span id="tmViewCount" class="text-[10px] font-mono text-slate-400" style="min-width:26px;text-align:center">1/2</span>',
'<button id="tmNext" title="Next view" class="w-7 h-7 rounded-md text-slate-300 hover:text-white hover:bg-brand-cardHover transition-all" style="display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-chevron-right text-[11px]"></i></button>',
'</div>',
'</div>',
'<div class="w-full mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] font-mono text-slate-500 pt-2 border-t border-brand-border/60">',
'<span class="flex items-center gap-x-3 gap-y-1 flex-wrap">',
'<span>Source <span id="sourceResText" class="text-slate-300">-</span></span>',
'<span>Print <span id="upscaleResText" class="text-slate-300">1800 x 1800 px</span></span>',
'<span id="tmPrintSizeLabel">12 x 12 in</span>',
'<span id="tmTechLabel" class="text-brand-accent/80">DTG</span>',
'<span id="tmDpiLabel" class="text-brand-solana/70">150 DPI</span>',
'</span>',
'</div>',
'<div id="tmQualityWarn" class="w-full mt-2 text-[11px] font-mono rounded-lg px-3 py-2" style="display:none;background:rgba(245,158,11,.10);border:1px solid rgba(245,158,11,.35);color:#fbbf24">',
'<i class="fa-solid fa-triangle-exclamation mr-1"></i><span id="tmQualityText"></span>',
'</div>',
'</div>',

/* price, add to cart and checkout -- under the preview rather than under the customiser.
   Michele, Oct 31: "move the check/cart section over and under the preview to fill that
   empty space and square the site." The two columns were 1370 and 1024 px at 1440x900,
   so the right one ran out 346 px early and left a hole beside the customiser. Moving the
   214 px cart pane across splits that: roughly 1136 against 1262.

   It also reads better. The buy controls now sit directly under the image of the thing
   being bought, which is where a product page puts them; the size picker stays with the
   rest of the options on the left, and price already follows it through updatePrice().

   Mobile is unaffected by the move. Below lg both .tm-col wrappers are display:contents,
   so the panes are grid items of the page grid and the explicit order (cart: 5) decides
   the running order, not which wrapper the markup happens to sit in. `mt-6` is zeroed
   there by the existing .tm-col > * margin reset. */
'<div class="tm-pane tm-pane-cart glass-panel rounded-2xl p-5 space-y-4 mt-6">',
'<div class="flex items-center justify-between">',
'<div><span class="text-[10px] text-slate-400 font-mono block uppercase">Price</span><span id="priceUsd" class="text-2xl font-black text-white font-mono">$68.00</span></div>',
/* The SOL equivalent lived here. Taken out until there is actually a crypto rail to
   pay through -- quoting a token price next to a card checkout promises something the
   store does not do yet. */
'</div>',
/* Two bars, not one. The first is the action you take once the preview above shows what
   you want, and carries what is already in the cart; the second leaves for Shopify's
   checkout and carries what that cart costs. The checkout bar stays inert until there is
   something to check out. */
'<button id="tmAddBtn" class="w-full bg-gradient-to-r from-brand-solana via-emerald-400 to-brand-cyber hover:opacity-95 text-slate-950 font-extrabold py-3 rounded-xl shadow-lg transition-all flex items-center justify-between px-4 text-sm">',
'<span class="flex items-center space-x-2"><i class="fa-solid fa-cart-plus text-base"></i><span id="tmAddLabel">ADD TO CART</span></span>',
'<span id="tmCartCount" class="text-[11px] font-mono font-bold opacity-80">EMPTY</span>',
'</button>',
'<div id="tmCartMsg" class="text-[10px] font-mono text-slate-400 text-center" style="display:none"></div>',
/* The third strip: what is in the cart so far, as the artwork itself, building up between
   the two bars. The detail -- sizes, quantities, prices -- lives on /pages/cart, which this
   strip opens. */
'<div id="tmCart" style="display:none"></div>',
'<button id="tmCheckoutBtn" class="w-full border border-brand-border bg-brand-bg text-slate-500 font-extrabold py-3 rounded-xl transition-all flex items-center justify-between px-4 text-sm" disabled>',
'<span class="flex items-center space-x-2"><i class="fa-solid fa-lock text-xs"></i><span>CHECKOUT</span></span>',
'<span id="tmCartTotal" class="text-[11px] font-mono font-bold">$0.00</span>',
'</button>',
'</div>',
'</div>',

'</div></main>',

/* architecture modal */
'<div id="archModal" class="fixed inset-0 bg-black/80 backdrop-blur-md z-50 hidden items-center justify-center p-4">',
'<div class="glass-panel max-w-3xl w-full rounded-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto border border-brand-border">',
'<div class="flex items-center justify-between border-b border-brand-border pb-3"><h3 class="text-lg font-bold text-white font-mono flex items-center gap-2"><i class="fa-solid fa-network-wired text-brand-accent"></i> How TokenMerch Works</h3><button id="closeArchBtn" class="text-slate-400 hover:text-white p-1 text-xl">&times;</button></div>',
'<div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">',
'<div class="bg-brand-bg p-4 rounded-xl border border-brand-border space-y-2"><div class="text-brand-solana font-bold text-sm">1. Token lookup</div><p class="text-slate-400">You paste a Solana contract address. We read the token name, ticker and artwork from DexScreener, falling back to Jupiter.</p></div>',
'<div class="bg-brand-bg p-4 rounded-xl border border-brand-border space-y-2"><div class="text-brand-cyber font-bold text-sm">2. Print file</div><p class="text-slate-400">The design is rendered server-side as a 1800 x 1800 px transparent PNG, the exact print size Printful wants for this garment.</p></div>',
'<div class="bg-brand-bg p-4 rounded-xl border border-brand-border space-y-2"><div class="text-brand-accent font-bold text-sm">3. Print on demand</div><p class="text-slate-400">Your order goes to Printful with that print file attached, and they print and ship it.</p></div>',
'</div></div></div>',

/* printing guidelines, opened by the scales button in the header */
'<div id="tmLegalModal" class="fixed inset-0 bg-black/80 backdrop-blur-md z-50 hidden items-center justify-center p-4">',
'<div class="glass-panel max-w-2xl w-full rounded-2xl p-6 space-y-5 max-h-[88vh] overflow-y-auto border border-brand-border">',
'<div class="flex items-start justify-between border-b border-brand-border pb-3 sticky -top-6 bg-brand-card/95 backdrop-blur-sm -mx-6 px-6 -mt-6 pt-6 z-10">',
'<h3 class="text-lg font-bold text-white font-mono flex items-center gap-2"><i class="fa-solid fa-scale-balanced text-brand-accent"></i> Printing Guidelines</h3>',
'<button id="tmLegalClose" aria-label="Close" class="text-slate-400 hover:text-white p-1 text-xl leading-none">&times;</button>',
'</div>',
'<div class="space-y-5 text-sm leading-relaxed">' + legalHtml() + '</div>',
'<p class="text-[11px] font-mono text-slate-500 border-t border-brand-border pt-3">These guidelines may change. The version shown here applies to orders placed today.</p>',
'</div></div>',

'<footer class="border-t border-brand-border py-4 text-center text-xs font-mono text-slate-500"><p>TokenMerch - powered by Solana and Printful</p></footer>'
].join('');

/* ---------------- state ---------------- */

var token = { ca: '', name: '', ticker: 'TOKEN', price: '-', change: '-', img: '', pair: '' };
var product = 'tee';
var garment = '#1b1b1c';
var colorName = '';
var curVariant = 0;
var style = 'centered';
var size = '';
var view = 0;            /* index into viewsFor(product) */
var showCA = true, showTicker = true, textColor = '#FFFFFF', textWeight = 700;
var inkTouched = false;   /* has the customer moved the colour slider themselves? */
var caFont = 'archivo', tickerFont = 'archivo';
var palettes = {};        /* product id -> { sizes, colors } from Printful */

var chartRange = 'm5', chartShown = null, chartData = null, chartTimer = null;
var chartCache = {}, chartPending = {}, chartHoverX = -1;
var CHART_TTL = 30000;   /* GeckoTerminal edge-caches on-chain data for 30 s */
/* When GeckoTerminal throttles us it answers WITHOUT an Access-Control-Allow-Origin
   header, so the browser reports a CORS failure and fetch rejects with a bare
   "Failed to fetch" -- the status never reaches us. Testing a message for 429 misses
   it entirely, so the old code read a throttle as a hiccup and stepped down to a finer
   candle, spending another call while already rate limited. Both now back off. */
var CHART_COOLDOWN = 90000;
var chartBlockedUntil = 0;
function chartThrottled(e) {
  var m = (e && e.message) || '';
  return /429/.test(m) || /failed to fetch|networkerror|load failed/i.test(m);
}

var canvas, ctx, logoImg = null, logoReady = false;
var modelImgs = {};
var tplCache = {};        /* 'product|placement' -> { t, img } */
var tplPending = {};      /* same key -> true while a fetch is in flight */
var tplFailed = {};       /* same key -> true once Printful has no usable template */

/* ---------------- token lookup ---------------- */

var ADDR = /[1-9A-HJ-NP-Za-km-z]{32,44}/;

function getJson(url) {
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  });
}
function cleanTicker(s) { return String(s || 'TOKEN').replace(/^\$+/, ''); }
function fmtPrice(p) {
  p = parseFloat(p);
  if (!isFinite(p)) return 'n/a';
  if (p >= 1) return '$' + p.toFixed(2);
  if (p >= 0.01) return '$' + p.toFixed(4);
  if (p <= 0) return '$0';
  /* most memecoins are sub-cent: spell the number out to 3 significant
     digits instead of letting toPrecision turn it into 2.82e-7 */
  return '$' + p.toFixed(Math.min(12, 2 - Math.floor(Math.log10(p))));
}
function fmtChange(c) {
  c = parseFloat(c);
  if (!isFinite(c)) return '0%';
  return (c > 0 ? '+' : '') + c.toFixed(2) + '%';
}
function fromPairs(pairs, mint) {
  pairs = (pairs || []).filter(function (p) { return p && p.chainId === 'solana'; });
  if (!pairs.length) return null;
  pairs.sort(function (a, b) {
    return ((b.liquidity && b.liquidity.usd) || 0) - ((a.liquidity && a.liquidity.usd) || 0);
  });
  var p = pairs[0];
  var isQuote = !!(mint && p.quoteToken && p.quoteToken.address === mint);
  var t = isQuote ? p.quoteToken : p.baseToken;
  return {
    ca: t.address,
    name: t.name || 'Solana Token',
    ticker: cleanTicker(t.symbol),
    price: isQuote ? 'n/a' : fmtPrice(p.priceUsd),
    change: isQuote ? '0%' : fmtChange(p.priceChange && p.priceChange.h24),
    img: (!isQuote && p.info && p.info.imageUrl) || '',
    pair: p.pairAddress || '',
    /* Circulating supply, derived rather than fetched: DexScreener gives us the market
       cap and the price, and supply is the ratio. It is what turns a price series into
       a market-cap series, and for these tokens it is a constant -- mint authority is
       almost always revoked -- so one number per token is enough. marketCap first, fdv
       as the fallback, and if neither is there the chart quietly stays on price. */
    supply: (function () {
      var px = +p.priceUsd, cap = +(p.marketCap || p.fdv || 0);
      return (isQuote || !(px > 0) || !(cap > 0)) ? 0 : cap / px;
    })(),
    /* every pool, richest first. The chart provider does not index all of them -- a
       pool quoted in something other than SOL or a stablecoin is often missing -- so
       the chart walks this list rather than giving up on the top one. */
    pools: pairs.map(function (x) { return x.pairAddress; }).filter(Boolean),
    /* DexScreener's own 24 h volume, used only to tell "nobody is trading this" apart
       from "our chart provider has no data for this pool" */
    vol24: (p.volume && p.volume.h24) || 0
  };
}
function fromJupiter(mint) {
  return getJson('https://lite-api.jup.ag/tokens/v2/search?query=' + mint).then(function (d) {
    var t = (d || []).filter(function (x) { return x.id === mint; })[0];
    if (!t) return null;
    return {
      ca: t.id, name: t.name || 'Solana Token', ticker: cleanTicker(t.symbol),
      price: fmtPrice(t.usdPrice), change: fmtChange(t.stats24h && t.stats24h.priceChange),
      img: t.icon || '', pair: ''
    };
  });
}
function lookup(raw) {
  raw = String(raw || '').trim();
  var m = raw.match(ADDR);
  if (!m) return Promise.reject(new Error('No Solana address found in what you pasted.'));
  var addr = m[0];
  var first = /dexscreener\.com/i.test(raw)
    ? Promise.resolve(null)
    : getJson('https://api.dexscreener.com/tokens/v1/solana/' + addr)
        .then(function (d) { return fromPairs(d, addr); })
        .catch(function () { return null; });
  return first.then(function (t) {
    if (t) return t;
    return getJson('https://api.dexscreener.com/latest/dex/pairs/solana/' + addr)
      .then(function (d) { return fromPairs(d.pairs || (d.pair ? [d.pair] : [])); })
      .catch(function () { return null; });
  }).then(function (t) {
    if (t && t.img) return t;
    return fromJupiter(t ? t.ca : addr).catch(function () { return null; }).then(function (j) {
      if (!t) return j;
      if (j && j.img) t.img = j.img;
      return t;
    });
  }).then(function (t) {
    if (t && !t.img) {
      t.img = 'https://placehold.co/600x600/151922/14F195?text=' + encodeURIComponent(t.ticker);
      /* Our own placard, not the deployer's artwork. Screening it would spend a
         model call to be told it contains the ticker we just put there. */
      t.placeholder = true;
    }
    return t;
  });
}

/* ---- picking the sharpest source ------------------------------------------
   DexScreener and Jupiter disagree about which holds the better artwork, and neither
   wins often enough to simply order them. Measured over ten established tokens:
   DexScreener loaded 10/10 in under 70 ms and was the larger 8 times; Jupiter loaded
   only 3/10 -- half the tokens had no icon at all, and its IPFS gateways (ipfs.io,
   nftstorage.link) never answered, while every arweave.net one did -- but when Jupiter
   won it won big: BONK 192 -> 640, TRUMP 800 -> 2811.

   So render from DexScreener at once, because it is fast and always there, then race
   Jupiter in the background and swap only if its image really is larger. A dead gateway
   costs one request nobody waited on. Both candidates are measured at the moment of
   comparison rather than trusting whichever probe happened to land first. */
var artBest = {};   /* ca -> the sharpest url found for it */

function measureImage(url, ms) {
  return new Promise(function (res) {
    if (!url) return res(0);
    var img = new Image(), done = false;
    var t = setTimeout(function () { if (!done) { done = true; res(0); } }, ms || 2500);
    function finish(w) { if (!done) { done = true; clearTimeout(t); res(w); } }
    img.onload = function () { finish(img.naturalWidth || 0); };
    img.onerror = function () { finish(0); };
    img.src = url;
  });
}

/* useArtwork() lived here. Removed with upgradeArtwork(): a path that swapped
   token.img after the fact is exactly how screened artwork and printed artwork
   drift apart. resolveArtwork() settles it before the gate runs instead. */

/* Settle the artwork BEFORE anything else looks at it.

   This used to run in the background and swap the image in whenever Jupiter's
   turned out to be sharper. That is fine for a picture on a page and quietly
   wrong once there is a content filter: we would screen the DexScreener image
   and then print the Jupiter one. So it is awaited now. It costs a second or
   two on a cold token and removes a late visual swap as a side benefit.

   Resolves to the same token object with `img` final. Never rejects. */
function resolveArtwork(t) {
  if (!t || !t.ca) return Promise.resolve(t);
  var known = artBest[t.ca];
  if (known) { t.img = known; return Promise.resolve(t); }
  if (t.placeholder) { artBest[t.ca] = t.img; return Promise.resolve(t); }
  return fromJupiter(t.ca).catch(function () { return null; }).then(function (j) {
    if (!j || !j.img || j.img === t.img) { artBest[t.ca] = t.img; return t; }
    return Promise.all([measureImage(t.img, 3000), measureImage(j.img, 2500)])
      .then(function (r) {
        if (r[1] > r[0]) t.img = j.img;
        artBest[t.ca] = t.img;
        return t;
      });
  }).catch(function () { artBest[t.ca] = t.img; return t; });
}

/* ---------------- the content gate ----------------------------------------
   One call to /api/screen the moment an address resolves, before the token is
   accepted. Pass and the preview comes up as normal; fail and the token is
   discarded -- it never becomes `token`, so there is no print file, nothing to
   add to the cart, and nothing for the order webhook to find.

   Anything other than a clear pass is a refusal, including the endpoint being
   down. That is deliberate: there is no manual review queue to fall back on, so
   the only safe default is to lose the sale.

   `screenReason` is a generic message on purpose. A customer-facing verdict is
   an oracle -- naming the category would let anyone map exactly what the filter
   blocks and work around it. */
var SCREEN_LABEL = {
  slur: 'blocked', brand: 'blocked', character: 'blocked',
  hate_symbol: 'blocked', genitalia_or_sex_act: 'blocked', gore: 'blocked',
  csam_or_minor_sexual: 'blocked', illegal_or_terror: 'blocked',
  self_harm: 'blocked', real_person: 'blocked',
  unavailable: 'unavailable', rate_limited: 'rate_limited'
};

function paintScreen(state, msg) {
  var row = document.getElementById('tmScreenRow');
  var dot = document.getElementById('tmScreenDot');
  var txt = document.getElementById('tmScreenText');
  if (!row || !dot || !txt) return;
  if (state === 'hidden') { row.style.display = 'none'; return; }
  row.style.display = 'flex';
  var colour = state === 'pass' ? '#14F195' : state === 'fail' ? '#F87171' : '#64748B';
  dot.style.background = colour;
  dot.className = state === 'checking' ? 'animate-ping' : '';
  txt.style.color = state === 'fail' ? '#FCA5A5' : state === 'pass' ? '#14F195' : '#94A3B8';
  txt.innerHTML = msg;
}

/* The token slot has three resting states before a design exists, and all of them
   show the crate rather than an empty frame: nothing pasted yet, being checked, or
   refused. The line beside it is the only thing that changes. */
function paintTokenSlot(state) {
  var img = document.getElementById('tokenImgSidebar');
  var nm = document.getElementById('tokenName');
  var tk = document.getElementById('tokenTicker');
  var cd = document.getElementById('tokenCaDisplay');
  if (!img || !nm) return;
  img.src = LOGO_SRC;
  if (state === 'checking') img.classList.add('tm-crate-busy');
  else img.classList.remove('tm-crate-busy');
  /* Hidden, not just emptied: the ticker pill carries its own background and
     padding, so an empty one shows up as a small grey tab floating next to the
     line. */
  if (tk) { tk.innerText = ''; tk.style.display = 'none'; }
  if (cd) cd.innerText = '';
  nm.innerHTML = state === 'checking'
    ? '<span class="tm-slot-note">clearing token for print</span>'
      + '<span class="tm-dots"><i></i><i></i><i></i></span>'
    : '<span class="tm-slot-note">awaiting ca</span>';
}

/* Pulls the artwork into the browser cache while the screening call is in flight.

   It touches nothing: no globals, no canvas, the results are discarded. But by the
   time the gate goes green, loadLogo's two image loads -- the probe and the resized
   copy -- are already cached, and that is most of the wait between a cleared token
   and a print file. Exactly the urls loadLogo will ask for, or it warms nothing. */
function prewarmArtwork(t) {
  if (!t || !t.img || t.placeholder) return;
  try {
    var probe = new Image();
    probe.onload = function () {
      var want = Math.max(1200, Math.min(3000, probe.naturalWidth || 0));
      var full = new Image();
      full.src = 'https://wsrv.nl/?url=' + encodeURIComponent(t.img)
        + '&w=' + want + '&h=' + want + '&fit=cover&output=png';
    };
    probe.src = t.img;
  } catch (e) { /* a warm cache is a nicety, never a requirement */ }
}

function screenToken(t) {
  /* The crate and its line carry the wait on their own. A second "checking" message
     in the row underneath would just be the same sentence twice. */
  paintScreen('hidden');
  paintTokenSlot('checking');
  prewarmArtwork(t);
  return fetch(API + '/api/screen', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      ca: t.ca,
      ticker: t.ticker || '',
      name: t.name || '',
      img: t.placeholder ? '' : (t.img || '')
    })
  }).then(function (r) { return r.json(); }).then(function (d) {
    return (d && d.verdict === 'pass')
      ? { ok: true }
      : { ok: false, code: (d && d.code) || 'unavailable' };
  }).catch(function () {
    return { ok: false, code: 'unavailable' };
  });
}

/* Every fetchToken call takes a ticket and only the newest one is allowed to
   touch the page. The store auto-loads a demo token at boot, so there are two
   of these in flight within the first second of every visit -- and now that one
   of them can REFUSE a token and wipe `token`, a stale reply landing late would
   clear the address the customer actually pasted, or worse, leave a refused
   one's green light over it. */
var fetchSeq = 0;

/* `opts.silent` suppresses the popups. The store auto-loads a demo token at
   boot, and without this a missing API key or a sleeping endpoint would greet
   every single visitor with an alert box before they had typed anything. The
   light still turns red, which is the diagnostic worth having. */
function fetchToken(raw, opts) {
  var silent = !!(opts && opts.silent);
  var mine = ++fetchSeq;
  var stale = function () { return mine !== fetchSeq; };
  var btn = document.getElementById('fetchBtnText');
  var spin = document.getElementById('fetchSpinner');
  btn.innerText = 'Loading...';
  spin.classList.remove('hidden');
  paintScreen('hidden');
  return lookup(raw).then(function (t) {
    if (stale()) return null;
    if (!t) {
      alert('Could not find that token on DexScreener or Jupiter. Double-check the contract address.');
      return null;
    }
    /* Artwork first, then screen it. Screening the provisional image and
       printing the upgraded one would defeat the whole exercise. */
    btn.innerText = 'Checking...';
    return resolveArtwork(t).then(function (tt) {
      if (stale()) return null;
      return screenToken(tt).then(function (v) {
        if (stale()) return null;
        if (!v.ok) return { refused: v.code, t: tt };
        return { t: tt };
      });
    });
  }).then(function (r) {
    if (!r || stale()) return;
    if (r.refused) {
      refuseToken(r.refused, silent);
      return;
    }
    token = r.t;
    document.getElementById('caInput').value = token.ca;
    updateTokenUI();
    paintScreen('pass', 'token cleared for print');
    return;
  }).catch(function (err) {
    if (stale()) return;
    console.error('Token lookup error:', err);
    if (!silent) alert('Token lookup failed: ' + err.message);
  }).then(function () {
    if (stale()) return;
    btn.innerText = 'Drop';
    spin.classList.add('hidden');
  });
}

/* A refused token is dropped on the floor. Deliberately nothing is kept: the
   preview, the print file and the cart all key off `token.ca`, so leaving it
   empty means every one of them stays shut without needing its own check. */
function refuseToken(code, silent) {
  token = { ca: '', name: '', ticker: 'TOKEN', price: '-', change: '-', img: '', pair: '' };
  logoImg = null; logoReady = false;
  authoNeed = [];
  paintTokenSlot('idle');
  setStatus('');
  render();
  paintAddGate();

  if (code === 'unavailable') {
    paintScreen('fail', 'Could not run the print-safety check just now. Try again in a moment.');
    if (!silent) alert('We could not check this token against our print guidelines just now.\n\nNothing is wrong with the address \u2014 please press Drop again in a moment.');
    return;
  }
  if (code === 'rate_limited') {
    paintScreen('fail', 'Too many checks in a row. Give it a minute.');
    if (!silent) alert('That is a lot of addresses in a short time. Please wait a minute and try again.');
    return;
  }
  paintScreen('fail', 'this token\u2019s artwork or ticker failed our safe-to-print guidelines, so it cannot be printed.');
  if (silent) return;
  alert('TOKEN DENIED\n\nunfortunately this token does not meet our printing guidelines, please try a different CA');
}

function updateTokenUI() {
  var slot = document.getElementById('tokenImgSidebar');
  if (slot) slot.classList.remove('tm-crate-busy');
  var pill = document.getElementById('tokenTicker');
  if (pill) pill.style.display = '';
  document.getElementById('tokenName').innerText = token.name;
  document.getElementById('tokenTicker').innerText = '$' + token.ticker;
  document.getElementById('tokenCaDisplay').innerText = token.ca;
  document.getElementById('tokenImgSidebar').src = token.img;
  loadChart();
  loadLogo(token.img);
}

function loadLogo(url) {
  logoReady = false;
  setStatus('<i class="fa-solid fa-spinner fa-spin text-brand-accent"></i> Loading artwork...');
  /* Measure the ORIGINAL first. The resizer below returns whatever size it is asked
     for, so the Source line used to read "1200 x 1200" for a 400 px token and the
     quality check had nothing real to go on. */
  srcW = 0; srcH = 0;
  var probe = new Image();
  probe.onload = function () {
    srcW = probe.naturalWidth || 0; srcH = probe.naturalHeight || 0;
    updateSourceLabel(); render(); start();
  };
  probe.onerror = function () { updateSourceLabel(); start(); };
  probe.src = url;

  function start() {
    /* Ask for what the source actually has rather than a flat 1200, which was quietly
       throwing away a 2811 px icon. Floored at 1200 so a thin source still arrives
       smoothly resampled, capped at 3000 so nothing silly comes back. */
    var want = Math.max(1200, Math.min(3000, srcW || 0));
    var tries = [
      'https://wsrv.nl/?url=' + encodeURIComponent(url) + '&w=' + want + '&h=' + want + '&fit=cover&output=png',
      url
    ];
    var i = 0;
    function attempt() {
      if (i >= tries.length) {
        logoImg = null; logoReady = false;
        setStatus('<i class="fa-solid fa-triangle-exclamation text-amber-400"></i> Artwork unavailable');
        render();
        return;
      }
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        logoImg = img; logoReady = true;
        setStatus('<i class="fa-solid fa-circle-check text-brand-solana"></i> Ready');
        updateSourceLabel();
        render();
      };
      img.onerror = function () { i++; attempt(); };
      img.src = tries[i];
    }
    attempt();
  }
}

function setStatus(html) {
  var el = document.getElementById('canvasStatusText');
  if (el) el.innerHTML = html;
}

/* ---------------- drawing ----------------
   The design is drawn into a square "print area" of width W.
   All positions are fractions of W, so the same code serves the
   small garment preview, the zoomed-in view and any future layout. */

function fitFont(p, text, weight, family, maxW, cap) {
  p.font = weight + ' 100px ' + family;
  var w = p.measureText(text).width || 1;
  return Math.min(cap, 100 * maxW / w);
}

/* The printed text can use any of these. Each is pulled from Google Fonts
   the first time it is picked, not up front, so choosing a font costs one
   request and the page starts with only the default. */
var FONTS = [
  /* the family really is "Archivo Black" -- Black is its weight -- but next to a colour
     picker it reads as one, so the menu just says ARCHIVO. */
  { id: 'archivo', label: 'ARCHIVO', css: '"Archivo Black", sans-serif', google: 'Archivo+Black', weights: [400] },
  { id: 'chakra', label: 'CHAKRA PETCH', css: '"Chakra Petch", sans-serif', google: 'Chakra+Petch', weights: [400, 500, 600, 700] },
  { id: 'inter', label: 'INTER', css: '"Inter", sans-serif', google: 'Inter', weights: [400, 500, 600, 700, 800, 900] },
  { id: 'grotesk', label: 'SPACE GROTESK', css: '"Space Grotesk", sans-serif', google: 'Space+Grotesk', weights: [400, 500, 600, 700] },
  { id: 'mono', label: 'SPACE MONO', css: '"Space Mono", monospace', google: 'Space+Mono', weights: [400, 700] }
];

var DEFAULT_FONT = 'archivo';

function fontById(id) {
  var i;
  for (i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i];
  for (i = 0; i < FONTS.length; i++) if (FONTS[i].id === DEFAULT_FONT) return FONTS[i];
  return FONTS[0];
}

/* a font may not ship the weight the slider is on, so snap to its nearest */
function nearestWeight(f, w) {
  var best = f.weights[0];
  for (var i = 0; i < f.weights.length; i++) {
    if (Math.abs(f.weights[i] - w) < Math.abs(best - w)) best = f.weights[i];
  }
  return best;
}

var fontAsked = { archivo: true };
function ensureFont(f) {
  if (fontAsked[f.id]) return;
  fontAsked[f.id] = true;
  var href = 'https://fonts.googleapis.com/css2?family=' + f.google +
    (f.weights.length > 1 ? ':wght@' + f.weights.join(';') : '') + '&display=swap';
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = href;
  l.onload = function () {
    if (document.fonts && document.fonts.load) {
      Promise.all(f.weights.map(function (w) {
        return document.fonts.load(w + ' 16px ' + f.css);
      })).then(render, render);
    } else {
      render();
    }
  };
  document.head.appendChild(l);
}

/* contract address on one line, then the big $TICKER under it.
   caW is how wide the address line is allowed to run; tickerW sizes
   the $TICKER. Both use the website's own fonts: JetBrains Mono for
   the address, Inter for the ticker. */
function drawCaption(p, cx, tickerW, caW, top, caLines, art, IN) {
  if (!showCA && !showTicker) return top;
  p.save();
  p.fillStyle = inkColor();
  p.textAlign = 'center';
  p.textBaseline = 'top';
  var y = top + tickerW * 0.05;

  function drawTicker() {
    if (!showTicker || !token.ticker) return;
    var t = '$' + token.ticker;
    var tf = fontById(tickerFont), twt = nearestWeight(tf, textWeight);
    /* The ticker is the headline, so it is capped as a share of the artwork's width
       rather than simply fitted to it -- otherwise a three-letter ticker grows to fill
       six inches and swamps everything under it. */
    var fs = fitFont(p, t, twt, tf.css, tickerW, tickerW * ((art && art.tickerCap) || 0.22));
    p.font = twt + ' ' + fs + 'px ' + tf.css;
    p.fillText(t, cx, y);
    y += fs * 1.1;
  }

  function drawAddr() {
    if (!showCA || !token.ca) return;
    var cf = fontById(caFont), cwt = nearestWeight(cf, textWeight);
    /* A 44-character address squeezed into a narrow graphic prints at well under half a
       millimetre of stroke, which is below the safe range for fabric. Two lines roughly
       doubles it. The split is now forced whenever one line would fall under
       ART.caMinIn, not only when the caller asks for it. */
    var one = fitFont(p, token.ca, cwt, cf.css, caW, caW * 0.075);
    var minPx = IN ? ART.caMinIn * IN : 0;
    if ((caLines === 2 || (minPx && one < minPx)) && token.ca.length > 24) {
      var cut = Math.ceil(token.ca.length / 2);
      var l1 = token.ca.slice(0, cut), l2 = token.ca.slice(cut);
      var fs2 = Math.min(fitFont(p, l1, cwt, cf.css, caW, caW * 0.10),
                         fitFont(p, l2, cwt, cf.css, caW, caW * 0.10));
      p.font = cwt + ' ' + fs2 + 'px ' + cf.css;
      p.fillText(l1, cx, y); y += fs2 * 1.12;
      p.fillText(l2, cx, y); y += fs2 * 1.5;
    } else {
      p.font = cwt + ' ' + one + 'px ' + cf.css;
      p.fillText(token.ca, cx, y);
      y += one * 1.5;
    }
  }

  /* the poster leads with the ticker and sets the address under it; the garments keep
     the original order, where the address sits tight under the artwork */
  if (art && art.tickerFirst) { drawTicker(); y += tickerW * 0.03; drawAddr(); }
  else { drawAddr(); drawTicker(); }

  p.restore();
  return y;
}

/* contract address curved along the bottom of a round badge.
   Returns the y of the lowest point the text reaches. */
function drawArcCA(p, cx, cy, r, W) {
  var text = token.ca;
  if (!text) return cy + r;
  var gap = r * 0.16;
  var span = 2.97;                                  /* ~170 deg of wrap */
  var af = fontById(caFont), awt = nearestWeight(af, textWeight);
  p.font = awt + ' 100px ' + af.css;
  var adv = p.measureText(text).width / 100;        /* advance per 1px of font */
  var denom = adv - span * 0.45;
  var fs = denom > 0 ? Math.min(span * (r + gap) / denom, W * 0.05) : r * 0.2;
  p.save();
  p.font = awt + ' ' + fs + 'px ' + af.css;
  p.fillStyle = inkColor();
  p.textAlign = 'center';
  p.textBaseline = 'middle';
  var rMid = r + gap + fs * 0.45;
  var widths = [], total = 0, i;
  for (i = 0; i < text.length; i++) {
    var w = p.measureText(text.charAt(i)).width;
    widths.push(w);
    total += w;
  }
  /* y grows downward, so a larger angle is further left: start at the
     left end of the arc and walk right, each glyph turned to sit on the
     curve with its top facing the badge */
  var a = Math.PI / 2 + (total / rMid) / 2;
  for (i = 0; i < text.length; i++) {
    var th = a - (widths[i] / 2) / rMid;
    p.save();
    p.translate(cx + rMid * Math.cos(th), cy + rMid * Math.sin(th));
    p.rotate(th - Math.PI / 2);
    p.fillText(text.charAt(i), 0, 0);
    p.restore();
    a -= widths[i] / rMid;
  }
  p.restore();
  return cy + rMid + fs * 0.6;
}

/* draws the artwork + text into a square print area of width W */
/* Both styles that print on the back and mark the chest. */
function twoSided() {
  return style === 'back-badge' || style === 'back-ticker';
}

/* Only products with a back placement can offer the two-sided styles. */
/* Which print styles a product offers. Two gates: a product with no back placement
   cannot do the two-sided styles, and a product may narrow the list further with its
   own `styles` array, which an unusual shape may need -- an all-over panel that runs
   shoulder to hem, say, where a centred graphic would land at the waist. */
function styleAllowed(p, v) {
  if ((v === 'back-badge' || v === 'back-ticker') && !p.backPrint) return false;
  if (p.styles && p.styles.indexOf(v) < 0) return false;
  return true;
}

/* A product may also narrow the size list Printful returns, the same way `styles`
   narrows the print styles. Printful's size list is still the source of truth for what
   exists and for the variant ids; this only decides what the store puts on sale. */
function sizesFor(p, all) {
  if (!p || !p.sizes || !all) return all || [];
  return all.filter(function (z) { return p.sizes.indexOf(z) >= 0; });
}

/* Every placement the store knows how to print, in menu order. A product offers the
   subset its own `styles` list names and may relabel any of them -- the joggers call
   theirs by leg rather than by chest side. */
var STYLE_OPTS = [
  ['centered',       'CENTERED GRAPHIC IMAGE'],
  ['centered-small', 'CENTERED GRAPHIC IMAGE SMALL'],
  ['badge-left',     'IMAGE BADGE LEFT'],
  ['badge-right',    'IMAGE BADGE RIGHT'],
  ['square-left',    'IMAGE BADGE LEFT (SQUARE)'],
  ['square-right',   'IMAGE BADGE RIGHT (SQUARE)'],
  ['back-badge',     'BACK PRINT + CHEST BADGE'],
  ['back-ticker',    'BACK PRINT + TICKER BADGE']
];

/* The menu is rebuilt per product rather than greyed out. A disabled option still reads
   as something the customer nearly has -- six entries with four struck through on the
   tank taught nothing except that the store could not do it. */
function paintStyleOptions() {
  var sel = document.getElementById('printStyleSelect');
  if (!sel) return;
  var p = productById(product);
  var lbl = p.styleLabels || {};
  var list = STYLE_OPTS.filter(function (o) { return styleAllowed(p, o[0]); });
  if (!list.length) list = [['centered', 'CENTERED GRAPHIC IMAGE']];
  var add = backDelta(p);
  sel.innerHTML = list.map(function (o) {
    var txt = lbl[o[0]] || o[1];
    /* Priced from the live variants, so it reads +$11.00 in Canada and +$8.00 in the US
       and says nothing at all on the tank, where the back print is free. */
    if (add > 0 && (o[0] === 'back-badge' || o[0] === 'back-ticker')) txt += '  +' + money(add);
    return '<option value="' + o[0] + '">' + txt + '</option>';
  }).join('');
  /* if the style we arrived on is not offered here, fall back to the first that is */
  if (!styleAllowed(p, style)) { style = list[0][0]; view = 0; }
  sel.value = style;
}

/* The chest mark: either the logo roundel with the ticker under it, or the ticker on
   its own. No address either way, since that lives on the back. Wearer's left is the
   right-hand side of a front view. */
/* ---- print placement, in real inches -----------------------------------
   Researched against the industry standard; sources in claude/print-placement.md.
     - full-front graphic: top of the art about 3 in below the collar
     - left-chest mark: 3-4 in wide, centre 3.5-4 in from centre front,
       centre about 2.5-3 in below the collar
   Those are quoted off a crew neck, so they are restated here against the
   SHOULDER LINE, which is the same on every garment: a crew tee's collar sits
   2.28 in below it, so "3 in below the collar" is 5.3-5.5 in below the shoulder.
   Nothing can print above Printful's print area, so where the area starts too
   low (the men's hoodie at 4.94 in, the tank at 6.34 in) the mark is clamped
   to the top of the area and sits lower than the standard asks. */
var PLACE = {
  /* 2.6 in is deliberately under the published 3-4 in left-chest range. At a true
     3.5 in the mark read as oversized against these garments in the preview, so it
     was taken down ~26% by eye. Still inside the wider 2.5-5 in range Printify
     quotes, and the position rules below are unchanged. */
  badgeDia: 2.60,         /* in, left-chest mark */
  badgeFromCentre: 3.75,  /* in, mark centre to centre front (standard 3.5-4) */
  badgeCentreDrop: 5.50,  /* in below the shoulder line */
  artTopDrop: 5.30,       /* in below the shoulder line, top of a centred graphic */
  minMargin: 0.15         /* in, keep ink off the very edge of the print area */
};

/* pixels per inch inside a design canvas that is `inW` inches wide */
function perInch(W, inW) { return W / (inW || 12); }

/* Cut-and-sew panels are printed oversized: a 34x38 panel file covers only about
   20x22 in of VISIBLE garment once seam allowance and the wrap around the sides are
   taken off. Placement is specified in real inches, so layout has to use the visible
   scale or a 2.6 in badge comes out at roughly 1.5 in. `placeScale` is file inches
   per visible inch; every product in the store today is 1. */
function placeInW(pr, inches) { return inches.w / (pr.placeScale || 1); }

/* ---- how big the artwork prints -------------------------------------------
   The token image is whatever the chain gave us. Measured across 52 trending Solana
   tokens: 2% under 300 px, 17% at 400, 21% at 500-690, 60% at 800+. Printing every one
   of them at the same size means the thin ones go soft, so the centred graphic shrinks
   until the pixels carry it, down to a floor. A badge is small enough never to need it.

   Nothing upstream will catch a thin source for us: we always generate the print file
   at its full pixel size (1800x2400 for a 12x16 tee), so Printful's own check -- which
   looks at file dimensions -- passes an upscaled 400 px token without comment. */
var ART = {
  targetDpi: 110,   /* print the artwork at this when it has the pixels */
  dynMin: 4.5,      /* in, the smallest the centred graphic will shrink to */
  caMinIn: 0.16     /* in, smallest font size the address may print at */
};
var srcW = 0, srcH = 0;   /* the artwork's TRUE pixel size, not the upscaled copy */
var artIn = 0;            /* in, what the last render actually drew */

/* 'centered-small' is 76% of 'centered' and has to STAY that way. Scaling only the big
   one meant that on a thin source the big graphic hit its 4.5 in floor while the small
   one sat at its fixed 5.0 in -- so picking "small" printed LARGER than picking "big".
   Both now come off the same computed size. */
var SMALL_RATIO = 0.4167 / 0.55;

function artSizeIn(pr, inW, small) {
  var a = pr && pr.art;
  var max = (a && a.size) || 0.55 * inW;
  var S;
  if (a && a.fixed) S = max;             /* the poster: one size, always */
  else if (!srcW) S = max;               /* nothing measured yet */
  else {
    /* the floor can never exceed the ceiling -- the stickers' area is smaller than it */
    var floor = Math.min(ART.dynMin, max);
    S = Math.max(floor, Math.min(max, srcW / ART.targetDpi));
  }
  return small ? S * SMALL_RATIO : S;
}

/* ---- ink colour -----------------------------------------------------------
   The colour picker starts at #FFFFFF, which is right on a black tee and invisible on
   anything light: a poster is white paper and the mug is white glaze, so the ticker and
   the address were being drawn in white on white. Until the customer moves the slider
   themselves, the ink follows whatever it is printing on. */
function substrateHex() {
  var pr = productById(product);
  if (pr.sheet) return '#FFFFFF';
  if (pr.color) return pr.color;
  return garment || '#1b1b1c';
}

function isLightHex(hex) {
  var h = String(hex || '').replace('#', '');
  if (h.length !== 6) return false;
  var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

/* every draw reads this rather than textColor, so it follows a colour change with no
   re-binding and no stale value */
function inkColor() {
  /* Pure black rather than near-black so the automatic colour is exactly reachable on
     the slider: spectrumHex puts white at 0 and black at 1000, the two flat ends. */
  return inkTouched ? textColor : (isLightHex(substrateHex()) ? '#000000' : '#FFFFFF');
}

/* Keep the control honest: while the ink is automatic, park the slider on the end it
   is actually using -- white on a dark garment, black on a white one -- so the picker
   never shows something different from what is being drawn. Setting .value in script
   fires no input event, so this cannot be mistaken for the customer taking over. */
function syncInkSlider() {
  if (inkTouched) return;
  var light = isLightHex(substrateHex());
  var el = document.getElementById('tmHue');
  if (el) el.value = light ? 1000 : 0;
  var hx = document.getElementById('tmColorHex');
  var sw = document.getElementById('tmColorSwatch');
  if (hx) hx.innerText = inkColor() + ' auto';
  if (sw) sw.style.background = inkColor();
}

/* Below this the warning fires. Fabric hides softness that paper shows -- ink wicks
   into cotton and the weave is a texture in its own right -- so DTG gets a lower bar. */
function minDpiFor(pr) {
  if (pr && pr.minDpi) return pr.minDpi;
  return /DTG|DTF/i.test(((printFor(pr) || {}).tech || '')) ? 80 : 100;
}

/* Everything the print renderer needs to reproduce exactly what is on screen. The
   server used to re-derive all of this -- and re-look-up the token -- which is how the
   two drifted apart. It now receives resolved numbers and renders them. */
function printParams(pr, side) {
  var inches = (side === 'back' && pr.back) ? pr.back : printFor(pr);
  /* `art` is a FRONT-area override. The hoodie's lower, larger centred graphic is tuned
     to its 12 x 12 front; the back is a different 12 x 16 area that drawDesign lays out
     from the shared shoulder drop and never consults `art` for. Sending artTop on a back
     render would move the back print too -- and only in the server's copy, since the
     browser preview would still draw it at the drop. That is exactly the preview/print
     drift the authoritative preview exists to prevent, so the override stops at the front. */
  var a = (side === 'back' && pr.back) ? {} : (pr.art || {});
  var q = {
    ca: token.ca || '',
    style: style,
    side: side === 'back' ? 'back' : 'front',
    showCA: showCA ? '1' : '0',
    showTicker: showTicker ? '1' : '0',
    color: inkColor().replace('#', ''),
    w: Math.round(inches.w * inches.dpi),
    h: Math.round(inches.h * inches.dpi),
    dpi: inches.dpi,
    scale: pr.placeScale || 1,
    shTop: pr.shTop == null ? '' : pr.shTop,
    caFont: caFont,
    tickerFont: tickerFont,
    weight: textWeight,
    img: token.img || '',
    // The ticker and image the customer actually saw, sent instead of the contract
    // address alone. /api/print?pin=1 then draws from these and never re-queries
    // DexScreener, whose pair ranking can move between checkout and print.
    ticker: cleanTicker(token.ticker || ''),
    pin: '1',
    srcW: srcW || 0,
    artIn: +artIn.toFixed(4),
    caMin: ART.caMinIn
  };
  if (pr.leg) {
    q.legDia = pr.leg.dia;
    if (pr.leg.top != null) q.legTop = pr.leg.top; else q.legBottom = pr.leg.bottom;
  }
  /* The sticker sheet is six cells, and the renderer had no idea -- it drew one centred
     graphic on a blank A5. Sent as one compact field in the order tileRects reads. */
  if (pr.tile) {
    var t = pr.tile;
    q.tile = [t.cols, t.rows, t.cell, t.art, t.artTop, t.gap, t.radius].join(',');
  }
  if (a.top != null) q.artTop = a.top;
  if (a.tickerFirst) q.tickerFirst = '1';
  if (a.tickerCap) q.tickerCap = a.tickerCap;
  return q;
}

function urlFromParams(q) {
  var parts = [];
  Object.keys(q).forEach(function (k) {
    if (q[k] === '' || q[k] == null) return;
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(q[k]));
  });
  return API + '/api/print?' + parts.join('&');
}

function printUrl(pr, side) { return urlFromParams(printParams(pr, side)); }

function updateQuality() {
  var box = document.getElementById('tmQualityWarn');
  if (!box) return;
  var txt = document.getElementById('tmQualityText');
  var dpi = (srcW && artIn) ? Math.round(srcW / artIn) : 0;
  if (!dpi || dpi >= minDpiFor(productById(product))) { box.style.display = 'none'; return; }
  if (txt) txt.innerText = 'The token image source may result in a suboptimal print \u2014 ' +
    srcW + ' px artwork printed at ' + artIn.toFixed(1) + ' in is about ' + dpi + ' DPI.';
  box.style.display = 'block';
}

function updateSourceLabel() {
  var el = document.getElementById('sourceResText');
  if (!el) return;
  if (srcW) el.innerText = srcW + ' x ' + (srcH || srcW) + ' px';
  else if (logoImg) el.innerText = (logoImg.naturalWidth || '?') + ' x ' + (logoImg.naturalHeight || '?') + ' px';
  else el.innerText = '-';
}

/* Keep a mark `half` inches wide (half-width) inside the print area when it is
   pushed `off` inches off centre. The curved contract address wraps well outside
   the badge, and at 3.75 in off centre it ran past the edge of a 12 in area. */
function clampOffset(off, half, inW) {
  var limit = (inW || 12) / 2 - half;
  return Math.max(0, Math.min(off, limit));
}

/* Where something lands inside the print area, given that the area itself starts
   `pr.shTop` inches below the shoulder line. `drop` is the target distance below
   the shoulder; `half` is half the mark's height when the target is its centre. */
function dropInArea(pr, drop, half) {
  /* the mug, poster and stickers have no shoulder line to measure from, so their art
     just sits a little inside the top of its print area. Note the test is for an
     ABSENT shTop, not a falsy one: an all-over panel starts at the shoulder seam, so
     a shTop of 0 is meaningful. */
  if (!pr || pr.shTop == null) return Math.max(PLACE.minMargin, 0.9 - (half || 0));
  return Math.max(PLACE.minMargin, drop - pr.shTop - (half || 0));
}

function drawChestBadge(p, W, tickerOnly, inW) {
  var IN = perInch(W, inW);
  var pr = productById(product);
  var s = PLACE.badgeDia * IN;
  var y = dropInArea(pr, PLACE.badgeCentreDrop, PLACE.badgeDia / 2) * IN;
  /* the mark sits on the wearer's left, which is the right of a front view */
  var off = clampOffset(PLACE.badgeFromCentre, PLACE.badgeDia * 0.6, inW);
  var cx = W / 2 + off * IN, cy = y + s / 2;
  var x = cx - s / 2;
  var tb = '$' + (token.ticker || '');
  var bf = fontById(tickerFont), bwt = nearestWeight(bf, textWeight);

  if (tickerOnly) {
    if (!token.ticker) return;
    var fs = fitFont(p, tb, bwt, bf.css, s * 1.45, s * 0.52);
    p.save();
    p.fillStyle = inkColor();
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.font = bwt + ' ' + fs + 'px ' + bf.css;
    p.fillText(tb, cx, cy);
    p.restore();
    return;
  }

  if (!logoReady || !logoImg) return;
  p.save();
  p.beginPath();
  p.arc(cx, cy, s / 2, 0, Math.PI * 2);
  p.clip();
  p.drawImage(logoImg, x, y, s, s);
  p.restore();
  if (showTicker && token.ticker) {
    var fsb = fitFont(p, tb, bwt, bf.css, s * 1.2, s * 0.26);
    p.save();
    p.fillStyle = inkColor();
    p.textAlign = 'center';
    p.textBaseline = 'top';
    p.font = bwt + ' ' + fsb + 'px ' + bf.css;
    p.fillText(tb, cx, y + s + s * 0.06);
    p.restore();
  }
}

/* A wrap or an all-over panel is far wider than it is tall. A centred graphic sized off
   the canvas WIDTH -- correct for a garment front, where the area is portrait -- runs
   straight off such an area, so those size the art off the HEIGHT and centre the whole
   block vertically instead of hanging it from the standard top drop. */
function wideArea(p) {
  return !!(p && p.canvas && p.canvas.height && p.canvas.height < p.canvas.width * 0.8);
}

function drawDesign(p, W, side, inW) {
  var IN = perInch(W, inW);
  var top = dropInArea(productById(product), PLACE.artTopDrop, 0) * IN;
  if (twoSided() && productById(product).backPrint) {
    if (side === 'front') { drawChestBadge(p, W, style === 'back-ticker', inW); return; }
    /* the back carries the full centred artwork */
    if (logoReady && logoImg) {
      var sb = 0.55 * W, xb = 0.225 * W, yb = top;
      artIn = sb / IN;
      p.drawImage(logoImg, xb, yb, sb, sb);
      drawCaption(p, W / 2, sb, sb, yb + sb);
      return;
    }
  }
  if (logoReady && logoImg) {
    var prT = productById(product);
    if (prT.tile) {
      artIn = prT.tile.art;
      drawTiles(p, W, inW, prT.tile);
      return;
    }
    /* A leg mark. The area is a narrow vertical strip, so there is no left/right offset
       to make inside it -- the strip IS the side. Centred across the 3.5 in, anchored up
       from the bottom of the area so it lands just above the cuff, and square or round
       depending on the style. The address goes underneath on two lines; an arc around
       the circle, as on the chest, would run straight off a 3.5 in area. */
    var legCfg = prT.leg;
    if (legCfg) {
      var HL = p.canvas.height;
      var sqL = (style === 'square-left' || style === 'square-right');
      var sL = legCfg.dia * IN;
      artIn = legCfg.dia;
      var yL = legCfg.top != null
        ? legCfg.top * IN
        : Math.max(PLACE.minMargin * IN, HL - (legCfg.bottom + legCfg.dia) * IN);
      p.save();
      if (!sqL) {
        p.beginPath();
        p.arc(W / 2, yL + sL / 2, sL / 2, 0, Math.PI * 2);
        p.clip();
      }
      p.drawImage(logoImg, (W - sL) / 2, yL, sL, sL);
      p.restore();
      drawCaption(p, W / 2, sL, W * 0.96, yL + sL, 2, null, IN);
      return;
    }
    if (style === 'badge-left' || style === 'badge-right') {
      /* badge-left prints on the wearer's left chest, which is the
         right-hand side of a front view; badge-right is its mirror */
      var s1 = PLACE.badgeDia * IN;
      artIn = PLACE.badgeDia;
      var y1 = dropInArea(productById(product), PLACE.badgeCentreDrop, PLACE.badgeDia / 2) * IN;
      var off1 = clampOffset(PLACE.badgeFromCentre, PLACE.badgeDia * 0.76, inW);
      var bcx = W / 2 + (style === 'badge-left' ? off1 : -off1) * IN;
      var bcy = y1 + s1 / 2;
      var x1 = bcx - s1 / 2;
      p.save();
      p.beginPath();
      p.arc(bcx, bcy, s1 / 2, 0, Math.PI * 2);
      p.clip();
      p.drawImage(logoImg, x1, y1, s1, s1);
      p.restore();
      var below = y1 + s1;
      if (showCA && token.ca) below = drawArcCA(p, bcx, bcy, s1 / 2, W);
      if (showTicker && token.ticker) {
        var tb = '$' + token.ticker;
        var bf = fontById(tickerFont), bwt = nearestWeight(bf, textWeight);
        var fsb = fitFont(p, tb, bwt, bf.css, s1 * 1.2, s1 * 0.26);
        p.save();
        p.fillStyle = inkColor();
        p.textAlign = 'center';
        p.textBaseline = 'top';
        p.font = bwt + ' ' + fsb + 'px ' + bf.css;
        p.fillText(tb, bcx, below + s1 * 0.06);
        p.restore();
      }
    } else if (style === 'centered-small') {
      /* small graphic: the address is split over two lines so it fits the image
         and still prints large enough to read */
      var H2 = p.canvas.height;
      var s2 = wideArea(p) ? 0.45 * H2 : artSizeIn(productById(product), inW, true) * IN;
      var x2 = (W - s2) / 2;
      /* same `art.top` override as the big graphic below, and for the same reason: the
         server renderer reads artTop for BOTH centred styles, so leaving this one on the
         shared drop would print the small graphic 2 in lower than the preview drew it. */
      var pr2 = productById(product);
      var y2 = wideArea(p) ? Math.max(0, (H2 - s2 * 1.5) / 2)
             : ((pr2.art && pr2.art.top != null) ? pr2.art.top * IN : top);
      artIn = s2 / IN;
      p.drawImage(logoImg, x2, y2, s2, s2);
      drawCaption(p, W / 2, s2, s2, y2 + s2, 2, null, IN);
    } else {
      /* big centred graphic: the address stays inside the image's width */
      var H3 = p.canvas.height;
      var pr3 = productById(product);
      var s3 = wideArea(p) ? 0.62 * H3 : artSizeIn(pr3, inW) * IN;
      var x3 = (W - s3) / 2;
      var y3 = wideArea(p) ? Math.max(0, (H3 - s3 * 1.34) / 2)
             : ((pr3.art && pr3.art.top != null) ? pr3.art.top * IN : top);
      artIn = s3 / IN;
      p.drawImage(logoImg, x3, y3, s3, s3);
      drawCaption(p, W / 2, s3, s3, y3 + s3, 0, pr3.art, IN);
    }
  } else {
    var HE = p.canvas.height, wE = wideArea(p);
    var r = wE ? 0.22 * HE : 0.1875 * W, cx = W / 2, cy = wE ? HE * 0.42 : top + r;
    p.fillStyle = '#14F195';
    p.beginPath();
    p.arc(cx, cy, r, 0, Math.PI * 2);
    p.fill();
    p.fillStyle = '#0d0f17';
    var ff = fontById(tickerFont);
    p.font = nearestWeight(ff, textWeight) + ' ' + 0.0667 * W + 'px ' + ff.css;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.fillText('$' + token.ticker, cx, cy);
    drawCaption(p, cx, wE ? 2 * r : 0.375 * W, wE ? 2.4 * r : W * 0.8, cy + r);
  }
}

/* ---------------- the authoritative preview ----------------
   The preview used to be a second, independent drawing of the design: drawDesign here
   in the browser, renderPrint on the server, kept in agreement by hand. Two renderers
   means what the customer approves and what prints can drift apart, and no amount of
   checking the print file afterwards catches that -- it would faithfully certify the
   wrong picture.

   So the preview shows the print file itself. drawDesign still runs: it is what keeps
   the preview instant while a slider is moving, and it is what works out artIn. But
   once the server's render of the same parameters lands it is laid over the top, and
   Add to Cart stays shut until it has. What is on screen when that button is pressed
   is the file Printful receives.

   Lower resolution, not a different drawing. The renderer works in inches it derives
   as w/dpi, so dividing w, h and dpi by one common factor leaves every measurement
   exactly where it was and moves only the pixel count. The factor is a common divisor,
   never a rounded ratio, so the preview is an exact scale of the print file rather than
   an approximation of it. */
var AUTHO_PX = 1200;      /* longest side requested WHEN the close-up shows the whole area */
var AUTHO_MAX = 2600;     /* ceiling, however much the close-up magnifies */
var AUTHO_KEEP = 40;      /* images held, so a long fiddling session cannot grow forever */
var AUTHO_KEEP_PX = 60e6; /* ...and a pixel budget, because a sheet at full resolution is
                             4 MP where a garment preview is 1 */
var authoPx = {};         /* key -> decoded pixels, for the budget above */
var authoImgs = {};       /* full-res print url -> loaded Image */
var authoFailed = {};     /* full-res print url -> attempts so far */
var authoOrder = [];      /* keys oldest first */
var authoPending = {};
var authoNeed = [];       /* [{ side, key, src }] for the sides this order will print */
var authoTimer = null;
var addBusy = false;

function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

/* Divide w, h and dpi by a COMMON DIVISOR, so all three stay whole numbers and w/dpi
   comes out identical. A rounded ratio would leave the renderer working from an area a
   fraction of an inch off and quietly shift the layout; a divisor cannot.

   Pick the smallest divisor that brings the longest side within AUTHO_PX, which is the
   most resolution that still fits. If no divisor does, fall back to the largest that
   clears the dpi floor -- possibly the full-size file itself. A bigger download, and
   exact. Every area in the current lineup has an exact divisor under the cap, so that
   fallback is unused today; the sweatpants' 3.5 x 14.5 in strip was the one that needed
   it, and it is kept because the next odd print area will need it again. */
function authoScaled(q, cap) {
  cap = cap || AUTHO_PX;
  var w = +q.w, h = +q.h, dpi = +q.dpi;
  if (!w || !h || !dpi) return q;
  var g = gcd(gcd(w, h), dpi), fits = [], any = [], long = Math.max(w, h);
  for (var d = 1; d <= g; d++) {
    if (g % d || dpi / d < 72) continue;
    any.push(d);
    if (long / d <= cap) fits.push(d);
  }
  var use = fits.length ? Math.min.apply(null, fits) : Math.max.apply(null, any);
  if (use <= 1) return q;
  var out = {};
  Object.keys(q).forEach(function (k) { out[k] = q[k]; });
  out.w = w / use;
  out.h = h / use;
  out.dpi = dpi / use;
  return out;
}

/* How much the print close-up magnifies this product's print area. A garment's close-up
   frames the print area itself, so 1. A flat sheet's frames one PART of it: the sticker
   sheet shows a single 2.35 in cell out of a 5.83 in sheet (3.5x) and the poster shows
   the artwork block (1.8x).

   AUTHO_PX assumed 1 for everything, and the sticker sheet is where that bit. Its
   w/h/dpi share a gcd of only 3, so there is no middle option -- either 300 dpi or 100 --
   and a 1200 px cap forced the 100: a 583 x 827 sheet whose 1.14 in artwork carried
   **114 real pixels**, displayed about 490 px wide. A 4.3x upscale, which is exactly what
   it looked like. The poster degraded gracefully to 450 px only because its gcd is 300.
   So scale the request by what the zoom asks for rather than assuming it asks for 1. */
function authoZoom(p) {
  if (!p || !p.sheet) return 1;
  var g = sheetZoomBox(p, 1000);
  return (g && g.box > 0) ? 1000 / g.box : 1;
}

function authoCapFor(p) {
  return Math.min(AUTHO_MAX, Math.round(AUTHO_PX * authoZoom(p)));
}

/* printParams reads artIn, which drawDesign sets as a side effect, so a side that is
   not the one on screen has to be drawn somewhere first. 64 px is enough: artIn comes
   out in inches and does not depend on the canvas size. */
function authoSpec(p, side) {
  var saved = artIn;
  try {
    var inches = (side === 'back' && p.back) ? p.back : printFor(p);
    var scratch = document.createElement('canvas');
    /* The scratch has to carry the print area's ASPECT, not just its scale. drawDesign
       asks wideArea() whether the canvas is wider than it is tall, and a square scratch
       answered no for the mug's 9 x 3.5 in band -- so artIn came back as the 4.5 in
       garment floor for an area 3.5 in tall, and that number went into the print url. */
    scratch.width = 64;
    scratch.height = Math.max(1, Math.round(64 * inches.h / inches.w));
    drawDesign(scratch.getContext('2d'), 64, side, placeInW(p, inches));
  } catch (e) { /* keep the artIn we had */ }
  var q = printParams(p, side);
  artIn = saved;
  /* keyed on the FULL resolution url -- the identity of the print file itself -- even
     though what is fetched is the scaled one */
  return { side: side, key: urlFromParams(q), src: urlFromParams(authoScaled(q, authoCapFor(p))) };
}

function authoSides() {
  var p = productById(product);
  return (twoSided() && p.backPrint) ? ['front', 'back'] : ['front'];
}

function authoFor(side) {
  for (var i = 0; i < authoNeed.length; i++) {
    if (authoNeed[i].side === side) return authoImgs[authoNeed[i].key] || null;
  }
  return null;
}

/* No crossOrigin: nothing ever reads pixels back off these canvases, and asking for
   CORS would mean a cached response without the header could fail the load and shut
   the button for a reason the customer cannot act on. */
function authoFetch(key, src) {
  if (authoImgs[key] || authoPending[key]) return;
  authoPending[key] = true;
  var img = new Image();
  img.onload = function () {
    delete authoPending[key];
    delete authoFailed[key];
    authoImgs[key] = img;
    authoPx[key] = (img.naturalWidth || 0) * (img.naturalHeight || 0);
    authoOrder.push(key);
    /* Count alone is not enough now that a sheet comes back at full resolution: forty
       1749 x 2481 images is 170 MP of decoded bitmap. Evict on whichever limit bites
       first, but never the one just loaded. */
    var held = 0;
    for (var pk in authoPx) if (authoImgs[pk]) held += authoPx[pk];
    while (authoOrder.length > 1 &&
           (authoOrder.length > AUTHO_KEEP || held > AUTHO_KEEP_PX)) {
      var old = authoOrder.shift();
      if (old === key) { authoOrder.push(old); break; }
      held -= authoPx[old] || 0;
      delete authoImgs[old];
      delete authoPx[old];
    }
    render();
  };
  img.onerror = function () {
    delete authoPending[key];
    var n = (authoFailed[key] || 0) + 1;
    authoFailed[key] = n;
    if (n < 5) setTimeout(function () { authoFetch(key, src); }, 2000 * n);
    paintAddGate();
  };
  img.src = src;
}

/* Worked out before the frame is drawn, so designCanvas looks up this frame's keys and
   never shows the previous design's file for an instant. */
function authoSync() {
  if (!canvas) return;
  /* Nothing to render yet: no address means /api/print has no token to draw, and an
     artwork still loading would be rendered as the fallback badge and then cached. */
  if (!token.ca || !logoReady) {
    authoNeed = [];
    paintAddGate();
    return;
  }
  var p = productById(product);
  authoNeed = authoSides().map(function (side) { return authoSpec(p, side); });
  paintAddGate();
  if (authoTimer) clearTimeout(authoTimer);
  /* 120 ms, not 400. The debounce is there so dragging through colours or sizes does
     not fire a render per frame, and 120 is still far longer than any two real
     keystrokes -- while 400 was most of a second of "PREPARING PRINT FILE..." on
     every single token. */
  authoTimer = setTimeout(function () {
    authoNeed.forEach(function (sp) { authoFetch(sp.key, sp.src); });
  }, 120);
}

function paintAddGate() {
  var btn = document.getElementById('tmAddBtn');
  var lbl = document.getElementById('tmAddLabel');
  if (!btn || addBusy) return;
  /* With no token there is nothing to print: leave the button alone so its own
     "paste a contract address first" message is what the customer gets. */
  if (!token.ca) {
    btn.disabled = false;
    btn.style.opacity = '';
    if (lbl) lbl.innerText = 'ADD TO CART';
    return;
  }
  var ready = true, stuck = false;
  for (var i = 0; i < authoNeed.length; i++) {
    if (authoImgs[authoNeed[i].key]) continue;
    ready = false;
    if ((authoFailed[authoNeed[i].key] || 0) >= 5) stuck = true;
  }
  btn.disabled = !ready;
  btn.style.opacity = ready ? '' : '.55';
  if (lbl) lbl.innerText = ready ? 'ADD TO CART'
    : (stuck ? 'PRINT FILE UNAVAILABLE' : 'PREPARING PRINT FILE…');
}

function designCanvas(W, H, side, inW) {
  var c = document.createElement('canvas');
  c.width = W; c.height = H || W;
  var cx = c.getContext('2d');
  /* Always drawn, even when it is about to be covered: this is what sets artIn, which
     printParams then sends to the renderer. */
  drawDesign(cx, W, side, inW);
  var real = authoFor(side);
  if (real) {
    cx.clearRect(0, 0, c.width, c.height);
    cx.drawImage(real, 0, 0, c.width, c.height);
  }
  return c;
}

/* Inches of the print area the preview composites into. Now that everything prints
   DTG this is always the product's own print area -- the mockup template describes
   exactly what we print on. `tplIn` is kept as an override in case a product ever
   prints on an area the template does not show again. */
/* A product's print area can depend on the size picked -- the mug's band is 3.5 in on
   the 11 oz and 3.8 on the 15 -- so nothing should read `.print` directly. */
function printFor(pr) {
  if (pr && pr.printBySize && pr.printBySize[size]) return pr.printBySize[size];
  return pr && pr.print;
}
function tplInches(pr) { return (pr.tplIn || printFor(pr)); }

/* How much taller this size's mug is than the photographed one. */
function sizeStretch(m) {
  return (m && m.stretchBySize && m.stretchBySize[size]) || 1;
}

/* The same cylinder, scaled vertically about the point where the mug meets the surface,
   so a taller capacity grows upward out of the same base rather than floating. */
function stretchCyl(cy, st) {
  if (st === 1) return cy;
  var base = cy.yBase + cy.bBase;
  var f = function (y) { return base + (y - base) * st; };
  return { cx: cy.cx, a: cy.a,
           yRim: f(cy.yRim), bRim: cy.bRim * st,
           yBase: f(cy.yBase), bBase: cy.bBase * st,
           mTop: cy.mTop * st, mBot: cy.mBot * st };
}

/* simple drawn t-shirt / mug, in an 800-unit space */
function drawCartoonGarment(p, k) {
  var pr = productById(product);
  var body = pr.color || garment;
  p.fillStyle = body;
  if (pr.shape === 'mug') {
    p.beginPath(); p.roundRect(240 * k, 180 * k, 320 * k, 460 * k, 35 * k); p.fill();
    p.strokeStyle = body; p.lineWidth = 44 * k;
    p.beginPath(); p.arc(220 * k, 410 * k, 90 * k, 0.5 * Math.PI, 1.5 * Math.PI); p.stroke();
    p.strokeStyle = 'rgba(255,255,255,0.2)'; p.lineWidth = 6 * k;
    p.beginPath(); p.ellipse(400 * k, 180 * k, 160 * k, 20 * k, 0, 0, Math.PI * 2); p.stroke();
    return;
  }
  p.beginPath(); p.roundRect(140 * k, 140 * k, 520 * k, 620 * k, 35 * k); p.fill();
  p.beginPath(); p.roundRect(60 * k, 170 * k, 130 * k, 340 * k, 30 * k); p.fill();
  p.beginPath(); p.roundRect(610 * k, 170 * k, 130 * k, 340 * k, 30 * k); p.fill();
  p.fillStyle = '#0a0c12';
  p.beginPath(); p.arc(400 * k, 140 * k, 85 * k, 0, Math.PI); p.fill();
  p.strokeStyle = '#272d3f'; p.lineWidth = 4 * k;
  p.beginPath(); p.arc(400 * k, 140 * k, 83 * k, 0, Math.PI); p.stroke();
}

/* The print area is often not square (a tank is tall, a mug is wide), and the design
   is square, so fit the largest centred square inside it. Template coordinates. */
function printSquare(tpl) {
  var s = Math.min(tpl.print_area_width, tpl.print_area_height);
  var pr = productById(product);
  /* the art is top-anchored, so the close-up frames the top of the area rather than its
     middle -- except on a leg, where the mark hangs off the BOTTOM of a 14.5 in strip and
     framing the top would show nothing but blank fabric */
  var y = tpl.print_area_top;
  if (pr.leg) {
    /* and the crop is not the strip's width either: the mark is 2.6 in but the address
       and ticker underneath need the rest of `leg.bottom`, so the close-up is as tall as
       the whole block and spills a little onto the fabric either side of the strip. */
    var pxIn = tpl.print_area_width / printFor(pr).w;
    if (pr.leg.top != null) {
      s = Math.round((pr.leg.top + pr.leg.dia + 1.65) * pxIn);
      y = tpl.print_area_top;
    } else {
      s = Math.round((pr.leg.dia + pr.leg.bottom + 0.45) * pxIn);
      y = tpl.print_area_top + tpl.print_area_height - s + Math.round(0.1 * pxIn);
    }
  }
  return { s: s, x: tpl.print_area_left + (tpl.print_area_width - s) / 2, y: y };
}

function printRect(tpl) {
  return {
    x: tpl.print_area_left, y: tpl.print_area_top,
    w: tpl.print_area_width, h: tpl.print_area_height
  };
}

/* The gallery: two canvas composites for every product, plus any calibrated
   model photos that product has.

   NOTE: no product carries a `models` array any more. Photographs only existed for the
   tee and the tank, and a gallery where two slots out of ten had people in them and the
   rest did not read as inconsistent -- so every product is composites only, and every
   product reads 1/2 (1/3 on the two-sided styles).

   The model machinery below is left intact and inert: loadModel / modelComposite /
   renderModel, the 'model' view kind, and the flat-mockup branch here. Re-enabling it is
   a matter of putting a `models` array back on a product. The calibration numbers for the
   four photos we had are in claude/model-shots.md, and the pipeline that produces more is
   documented there too. */
function viewsFor(p) {
  var ms = p.models || [];
  /* a flat photo is tagged with the side it shows; untagged means the front */
  function flatFor(side) {
    for (var i = 0; i < ms.length; i++) {
      if (ms[i].flat && (ms[i].side || 'front') === side) return i;
    }
    return -1;
  }
  var flatIdx = flatFor('front');
  var flatBack = flatFor('back');
  var v = [];
  /* two-sided style: the artwork is on the back, a small badge on the chest */
  if (twoSided() && p.backPrint) {
    if (flatIdx >= 0 && flatBack >= 0) {
      /* no template for this product, so both sides come off calibrated photos */
      v.push({ kind: 'model', idx: flatBack, side: 'back', label: 'Back print' });
      v.push({ kind: 'model', idx: flatIdx, side: 'front', label: 'Chest badge' });
      v.push({ kind: 'zoom', side: 'back', from: flatBack, label: 'Print close-up' });
    } else {
      v.push({ kind: 'front', side: 'back', label: 'Back print' });
      v.push({ kind: 'front', side: 'front', label: 'Chest badge' });
      v.push({ kind: 'zoom', side: 'back', from: -1, label: 'Print close-up' });
    }
    ms.forEach(function (m, j) { if (!m.flat) v.push({ kind: 'model', idx: j, label: m.label || 'On model' }); });
    return v;
  }
  /* Printful's template photo is a flat laydown for some products and a worn torso for
     others, which made the first view inconsistent. A calibrated Flat mockup wins when
     the product has one. */
  if (flatIdx >= 0) {
    /* `noFull` drops the tight framing, leaving the pulled-back one to lead */
    if (!ms[flatIdx].noFull) {
      v.push({ kind: 'model', idx: flatIdx, side: 'front', label: ms[flatIdx].label || 'Full garment' });
    }
  } else {
    v.push({ kind: 'front', label: 'Full garment' });
  }
  /* a product may ask for a second, pulled-back framing of the same composite */
  if (flatIdx >= 0 && ms[flatIdx].wide) {
    v.push({ kind: 'model', idx: flatIdx, side: 'front', fit: ms[flatIdx].wide,
             label: ms[flatIdx].wideLabel || 'Wide shot' });
  }
  v.push({ kind: 'zoom', label: 'Print close-up', from: flatIdx, side: 'front' });
  ms.forEach(function (m, j) {
    if (!m.flat) v.push({ kind: 'model', idx: j, label: m.label || 'On model' });
  });
  return v;
}

/* A photo can't be recoloured, so for products where colour matters we render the flat
   shot once per colour and pick the file that matches the swatch. */
function slugify(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function modelSrc(m) {
  if (m && m.byColor && colorName) {
    var sl = slugify(colorName);
    if (!m.colorSlugs || m.colorSlugs.indexOf(sl) >= 0) return m.byColor + sl + '.webp';
  }
  return m ? m.src : '';
}

/* true when this view really is showing the colour the customer picked */
function modelMatchesColor(m) {
  if (!m) return true;
  if (m.byColor && colorName) {
    var sl = slugify(colorName);
    if (!m.colorSlugs || m.colorSlugs.indexOf(sl) >= 0) return true;
  }
  return !m.shotIn || !colorName || m.shotIn === colorName;
}

function loadModel(src) {
  if (modelImgs[src]) return;
  var img = new Image();
  modelImgs[src] = img;
  img.onload = function () { render(); };
  img.onerror = function () { console.warn('Model photo failed:', src); };
  img.src = API + src;
}

/* Draws the square design onto a model photo using the measured print-area map.
   The default is source-over, because printed ink is opaque and that is the only mode
   that stays accurate across a whole colour range: screen washes the design out on a
   light garment, multiply kills it on a dark one. Worn shots on dark fabric set
   blend: 'screen' so the folds lift through the print. */
/* Draws the base photograph for a model entry, mirrored when the entry asks for it.

   `flip` exists because Printful's Environment mockup family has exactly ONE camera per
   scene and both of them are handle-right, with no left-hand variant anywhere in the
   family -- the only handle-left views they publish are hands-holding-a-mug studio shots.
   Mirroring the photograph is the only way to get a desk scene whose handle matches the
   catalogue shot above it. It is safe on this particular scene: there is no text in it,
   and a keyboard reads the same either way.

   The cylinder numbers for a flipped entry are measured in MIRRORED space, so the design
   is drawn normally on top of the already-flipped plate -- the flip stops here. */
function drawPlate(p, img, C, flip) {
  if (!flip) { p.drawImage(img, 0, 0, C, C); return; }
  p.save();
  p.translate(C, 0);
  p.scale(-1, 1);
  p.drawImage(img, 0, 0, C, C);
  p.restore();
}

function modelComposite(m, C, side) {
  var img = modelImgs[modelSrc(m)];
  var c = document.createElement('canvas');
  c.width = C; c.height = C;
  var p = c.getContext('2d');
  p.fillStyle = '#ffffff';
  p.fillRect(0, 0, C, C);
  if (!img || !img.complete || !img.naturalWidth) return null;
  var st = sizeStretch(m);
  if (st !== 1 && m.cyl) {
    /* stretch about the base line, so the mug grows upward off the same surface */
    var baseY = (m.cyl.yBase + m.cyl.bBase) * C;
    p.save();
    p.translate(0, baseY); p.scale(1, st); p.translate(0, -baseY);
    drawPlate(p, img, C, m.flip);
    p.restore();
  } else {
    drawPlate(p, img, C, m.flip);
  }
  /* The affine maps the print area's unit square onto the photo, so the design canvas
     has to carry that area's own aspect or the artwork comes out stretched. It used to
     be a fixed 512 square, which was fine only because every model photo was a 12x16
     garment whose square design box happened to match. */
  var pr = productById(product);
  var inches = (side === 'back' && pr.back) ? pr.back : tplInches(pr);
  /* the cylinder warp resamples column by column and squeezes the design towards the
     edges, so it needs more source pixels than the affine does */
  var DW = m.cyl ? 1536 : 512;
  var DH = Math.max(1, Math.round(DW * inches.h / inches.w));
  var D = designCanvas(DW, DH, side, placeInW(pr, inches));
  if (m.cyl) { cylWrap(p, stretchCyl(m.cyl, st), C, D); return c; }
  var vTop = m.vTop == null ? 0 : m.vTop;
  var vH = m.vH == null ? 1 : m.vH;
  p.save();
  p.globalCompositeOperation = m.blend || 'source-over';
  p.transform(m.ax * C / DW, m.ay * C / DW, m.bx * vH * C / DH, m.by * vH * C / DH,
    (m.x0 + m.bx * vTop) * C, (m.y0 + m.by * vTop) * C);
  p.drawImage(D, 0, 0);
  p.restore();
  return c;
}

/* Wraps the design around a cylinder instead of mapping it with an affine.
   A mug is not a flat panel: the print file is 9 in of CIRCUMFERENCE, so horizontal
   position across the visible face goes through sin(theta) and the artwork compresses
   towards both silhouette edges. The top and bottom of the band follow the rim and base
   ellipses, which is why they bow -- a horizontal circle seen slightly from above
   projects to an ellipse, lowest at the centre of the near side.

   `cyl` is in fractions of the photo's width: cx/a are the body's centre and half-width,
   yRim/yBase the two ellipse centres with bRim/bBase their semi-minor axes, mTop/mBot
   the margins that inset the print band from rim and base.

   Drawn with MULTIPLY, unlike the flat model shots: the mug is white and glossy, so the
   photograph's own shading and highlights have to come through the ink or the print
   looks like a sticker lying on top of the photo. */
function cylWrap(p, cy, C, D) {
  var cx = cy.cx * C, a = cy.a * C;
  var yT0 = (cy.yRim + cy.mTop) * C, yB0 = (cy.yBase - cy.mBot) * C;
  var bT = cy.bRim * C, bB = cy.bBase * C;
  var w = document.createElement('canvas');
  w.width = C; w.height = C;
  var q = w.getContext('2d');
  var DW = D.width, DH = D.height;
  var x0 = Math.ceil(cx - a) + 1, x1 = Math.floor(cx + a) - 1;
  for (var X = x0; X <= x1; X++) {
    var th = Math.asin(Math.max(-1, Math.min(1, (X - cx) / a)));
    var u = 0.5 + th / (2 * Math.PI);
    var u2 = 0.5 + Math.asin(Math.max(-1, Math.min(1, (X + 1 - cx) / a))) / (2 * Math.PI);
    /* how much of the design this one output column covers: tiny at the centre,
       wide at the edges, which is the compression */
    var sw = Math.max(0.5, (u2 - u) * DW);
    var c = Math.cos(th);
    var yT = yT0 + bT * c, yB = yB0 + bB * c;
    /* 1.02 wide, not 1: a hairline overlap, or the columns show seams */
    q.drawImage(D, u * DW, 0, sw, DH, X, yT, 1.02, yB - yT);
  }
  p.save();
  p.globalCompositeOperation = 'multiply';
  p.drawImage(w, 0, 0);
  p.restore();
}

/* The print square's bounding box in photo coordinates, so the close-up can crop to it. */
function modelPrintBox(m, C) {
  if (m.cyl) {
    /* only the middle of the wrap is ever facing us, so the close-up frames a square
       the height of the band, centred on the front of the mug. The band moves with the
       size, so this has to read the stretched cylinder, not the photographed one. */
    var cy = stretchCyl(m.cyl, sizeStretch(m));
    var yT = (cy.yRim + cy.mTop) * C;
    var yB = (cy.yBase - cy.mBot + cy.bBase) * C;
    var hh = yB - yT;
    return { x: cy.cx * C - hh / 2, y: yT, w: hh, h: hh };
  }
  var vTop = m.vTop == null ? 0 : m.vTop, vH = m.vH == null ? 1 : m.vH;
  var xs = [], ys = [];
  [[0, vTop], [1, vTop], [0, vTop + vH], [1, vTop + vH]].forEach(function (uv) {
    xs.push((m.x0 + uv[0] * m.ax + uv[1] * m.bx) * C);
    ys.push((m.y0 + uv[0] * m.ay + uv[1] * m.by) * C);
  });
  var x1 = Math.min.apply(null, xs), x2 = Math.max.apply(null, xs);
  var y1 = Math.min.apply(null, ys), y2 = Math.max.apply(null, ys);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/* A caption burned into the composite, bottom right.

   Only the poster uses it, and the reason is worth keeping: its scene is borrowed from
   Printful's FRAMED poster (product 2) because the unframed product's own lifestyle shots
   put an 11x14 print so far from the camera that the ticker was unreadable -- about 90 px
   of artwork in a room. The framed scenes crop much tighter. We sell the print on its own,
   so the borrowed frame has to be disclaimed, and it is disclaimed IN THE IMAGE rather
   than in page text beside it: the image is what gets screenshotted and posted.

   Sized off the DISPLAYED width, not the canvas width, which is the part that caught me
   out. The canvas is a fixed 1200 but the element it is drawn into is not: on a 390 px
   phone the preview pane renders it at 259 CSS px, so a caption set at a flat 0.034 of the
   canvas came out at 8.9 CSS px -- present, but not legible, which was the one thing asked
   for. Solving for a constant ~13 CSS px on screen instead means the caption grows as a
   share of the image on small screens, which is correct: a disclaimer has to be readable
   at the size the image is actually shown, not at the size it is stored.

   Clamped either side so it can neither vanish on a huge canvas nor swamp a tiny one, and
   it falls back to the canvas width if the element has not been laid out yet. The pill does
   as much work as the size -- white on solid dark reads over any part of any scene. */
function drawModelNote(m, C) {
  if (!m.note) return;
  var disp = (canvas && canvas.getBoundingClientRect().width) || C;
  var fs = Math.round(Math.max(C * 0.030, Math.min(C * 0.075, 13 * C / disp)));
  var pad = Math.round(fs * 0.55), padY = Math.round(fs * 0.40), edge = Math.round(fs * 0.85);
  ctx.save();
  ctx.font = '600 ' + fs + 'px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'top';
  var tw = ctx.measureText(m.note).width;
  var bw = tw + pad * 2, bh = fs + padY * 2;
  var bx = C - edge - bw, by = C - edge - bh, r = Math.round(fs * 0.35);
  ctx.beginPath();
  ctx.moveTo(bx + r, by);
  ctx.arcTo(bx + bw, by, bx + bw, by + bh, r);
  ctx.arcTo(bx + bw, by + bh, bx, by + bh, r);
  ctx.arcTo(bx, by + bh, bx, by, r);
  ctx.arcTo(bx, by, bx + bw, by, r);
  ctx.closePath();
  ctx.fillStyle = 'rgba(13,15,23,0.78)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(m.note, bx + pad, by + padY);
  ctx.restore();
}

function renderModel(m, crop, side, fit) {
  var C = canvas.width;
  if (!modelImgs[modelSrc(m)]) loadModel(modelSrc(m));
  var c = modelComposite(m, C, side || 'front');
  /* the photo is fetched like a template is, so hold the spinner rather than flashing
     a blank white square while it arrives */
  if (!c) { setLoading(true); ctx.fillStyle = '#0d0f17'; ctx.fillRect(0, 0, C, C); return; }
  setLoading(false);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, C, C);
  if (!crop) {
    /* `fit` pulls the camera back: the composite is drawn smaller inside the frame.
       1 (or absent) is the normal full view. */
    if (fit && fit !== 1) {
      var fw = C * fit, fo = (C - fw) / 2;
      ctx.drawImage(c, 0, 0, C, C, fo, fo, fw, fw);
    } else {
      ctx.drawImage(c, 0, 0);
    }
    drawModelNote(m, C);
    return;
  }
  var b = modelPrintBox(m, C);
  /* named `box`, not `side`: that is the parameter above, and reusing it here worked
     only by accident of ordering */
  /* leave fabric around the print, like the template close-up. A wrap already frames
     tightly, so those set their own smaller factor. */
  var box = Math.max(b.w, b.h) * (m.zoom || 1.7);
  var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  ctx.drawImage(c, cx - box / 2, cy - box / 2, box, box, 0, 0, C, C);
  drawModelNote(m, C);
}

function setLoading(on) {
  var el = document.getElementById('tmLoading');
  if (el) el.style.display = on ? 'flex' : 'none';
}

/* Where each sticker sits on the sheet, in inches. Shared by the print file and by the
   preview's cut outlines so the two can never disagree. */
function tileRects(t, inW, inH) {
  var gx = (inW - t.cell * t.cols) / (t.cols + 1);
  var gy = (inH - t.cell * t.rows) / (t.rows + 1);
  var out = [];
  for (var r = 0; r < t.rows; r++) {
    for (var c = 0; c < t.cols; c++) {
      out.push({ x: gx + c * (t.cell + gx), y: gy + r * (t.cell + gy), s: t.cell });
    }
  }
  return out;
}

/* One sticker: a single opaque rounded square, which is the object Printful cuts
   around. Everything -- artwork, ticker, address -- sits inside it, because an element
   drawn outside would be cut out as a sticker of its own. */
function drawTile(p, S, IN, t) {
  p.save();
  p.beginPath();
  p.roundRect(0, 0, S, S, t.radius * IN);
  p.fillStyle = '#ffffff';
  p.fill();
  p.clip();
  var aS = t.art * IN, aTop = t.artTop * IN;
  p.drawImage(logoImg, (S - aS) / 2, aTop, aS, aS);
  /* The address is given the whole cell's width rather than the artwork's, and forced
     onto two lines: at this size one line of 44 characters prints at about 6 pt, which
     is under the safe range. Two lines put it at roughly 12 pt. */
  drawCaption(p, S / 2, aS, S - 0.14 * IN, aTop + aS + t.gap * IN, 2,
              { tickerFirst: true }, IN);
  p.restore();
}

function drawTiles(p, W, inW, t) {
  var IN = perInch(W, inW);
  var inH = p.canvas.height / IN;
  tileRects(t, inW, inH).forEach(function (r) {
    p.save();
    p.translate(r.x * IN, r.y * IN);
    drawTile(p, r.s * IN, IN, t);
    p.restore();
  });
}

/* ---- flat sheet products --------------------------------------------------
   A poster is a piece of paper: no shape to model and nothing to wrap. Printful's
   template for one is the same flat "Safe Print area" guide the mug gets -- a dashed
   rectangle with a caption under it -- and the preview was compositing the artwork onto
   that, caption and all, over a black fill. So the sheet is drawn here instead. */
function sheetBox(pr, C, pad) {
  var inches = printFor(pr);
  var ar = inches.w / inches.h;
  var avail = C * (1 - pad * 2);
  var w = avail, h = w / ar;
  if (h > avail) { h = avail; w = h * ar; }
  return { x: (C - w) / 2, y: (C - h) / 2, w: w, h: h, inches: inches };
}

function sheetComposite(pr, C) {
  var b = sheetBox(pr, C, 0.075);
  var c = document.createElement('canvas');
  c.width = C; c.height = C;
  var p = c.getContext('2d');
  p.fillStyle = '#0d0f17';
  p.fillRect(0, 0, C, C);
  p.save();
  p.shadowColor = 'rgba(0,0,0,.55)';
  p.shadowBlur = C * 0.03;
  p.shadowOffsetY = C * 0.012;
  p.fillStyle = pr.backing || '#ffffff';
  p.fillRect(b.x, b.y, b.w, b.h);
  p.restore();
  p.drawImage(designCanvas(Math.round(b.w), Math.round(b.h), 'front', b.inches.w), b.x, b.y);
  /* Preview only: the stickers are white on white backing, so without this the sheet
     reads as one solid block. Drawn on the COMPOSITE, never into the design canvas, so
     it cannot reach the print file. */
  if (pr.tile) {
    var per = b.w / b.inches.w;
    p.save();
    p.strokeStyle = 'rgba(15,23,42,.22)';
    p.setLineDash([per * 0.06, per * 0.05]);
    p.lineWidth = Math.max(1, per * 0.008);
    tileRects(pr.tile, b.inches.w, b.inches.h).forEach(function (r) {
      p.beginPath();
      p.roundRect(b.x + r.x * per, b.y + r.y * per, r.s * per, r.s * per, pr.tile.radius * per);
      p.stroke();
    });
    p.restore();
  }
  return { canvas: c, box: b };
}

/* Where the close-up crops, in the coordinate space of a composite built at size C.
   Every length in sheetComposite scales linearly with C, which is what makes it safe to
   re-render the whole sheet larger and crop the same region out of it. */
function sheetZoomBox(pr, C) {
  var b = sheetBox(pr, C, 0.075);
  var perIn = b.w / b.inches.w;
  if (pr.tile) {
    /* one sticker, not the whole sheet */
    var one = tileRects(pr.tile, b.inches.w, b.inches.h)[0];
    return {
      box: one.s * perIn * 1.18,
      cx: b.x + (one.x + one.s / 2) * perIn,
      cy: b.y + (one.y + one.s / 2) * perIn
    };
  }
  var a = pr.art || {};
  var size = (a.size || 0.55 * b.inches.w) * perIn;
  var top = (a.top != null ? a.top : 0.9) * perIn;
  return { box: size * 1.5, cx: b.x + b.w / 2, cy: b.y + top + size * 0.78 };
}

function renderSheet(p, C, zoom) {
  var pr = productById(product);
  if (!zoom) {
    var full = sheetComposite(pr, C);
    setLoading(false);
    p.drawImage(full.canvas, 0, 0);
    return;
  }
  /* close-up on the printed block, so the address can be read.
     This used to crop the C-sized composite and blow the crop up to fill the frame. On
     the sticker sheet that is a 3.5x bitmap upscale: a cell's 1.14 in artwork was
     rasterised at about 120 px and then displayed at 420, so it looked soft however
     large the token image was. The garment close-up has always re-derived its design
     canvas at the zoom factor (see the `k = C / cw` branch in renderInner); this brings
     the flat products in line. Work out the magnification, build the composite that much
     bigger, and crop the same region so every output pixel is a rendered one. */
  var k = C / sheetZoomBox(pr, C).box;
  /* capped: the sheet's design canvas grows with it, and past about 4x there is nothing
     left to resolve -- the print file itself is only 300 DPI */
  var CZ = Math.min(3600, Math.round(C * Math.max(1, Math.min(4, k))));
  var r = sheetComposite(pr, CZ);
  var g = sheetZoomBox(pr, CZ);
  setLoading(false);
  p.fillStyle = pr.backing || '#ffffff';
  p.fillRect(0, 0, C, C);
  p.drawImage(r.canvas, g.cx - g.box / 2, g.cy - g.box / 2, g.box, g.box, 0, 0, C, C);
}

function render() {
  authoSync();
  renderInner();
  updateQuality();
}

function renderInner() {
  if (!canvas) return;
  var C = canvas.width;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, C, C);

  var vs = viewsFor(productById(product));
  if (view >= vs.length) view = 0;
  var cur = vs[view];
  var side = cur.side || 'front';
  var hit = tplGet(side);
  if (!hit && !productById(product).noTpl) loadTemplate(product, side);
  var tpl = hit ? hit.t : null, tplImg = hit ? hit.img : null;
  var hasTpl = !!(tpl && tplImg);

  /* The template arrives over the network, so for the first frames after a product switch
     there is nothing real to draw. Show the spinner rather than the drawn placeholder
     garment, which looked like the preview had broken. Products that genuinely have no
     template (noTpl) or whose template failed to load still use the drawn one. */
  var key = tplKey(productById(product), side);
  if (!hasTpl && !productById(product).noTpl && !tplFailed[key]) {
    setLoading(true);
    ctx.fillStyle = '#0d0f17';
    ctx.fillRect(0, 0, C, C);
    ctx.restore();
    return;
  }
  setLoading(false);

  /* A model view is a photograph with the design composited onto it, and that is true
     whether or not the product is a flat sheet -- so it has to be tested BEFORE the sheet
     branch, which otherwise swallows every view a sheet product has. That is exactly what
     happened the first time the poster got its desk scene: viewsFor offered the view, the
     plate was fetched over the network, renderModel was never called, and renderSheet drew
     the plain poster over the top of all of it. The symptom was a correct 3/3 counter and
     a view that looked identical to view 1. */
  if (cur.kind === 'model') {
    renderModel(productById(product).models[cur.idx], false, cur.side, cur.fit);
    ctx.restore();
    return;
  }

  if (productById(product).sheet) {
    renderSheet(ctx, C, cur.kind === 'zoom');
    ctx.restore();
    return;
  }

  if (cur.kind === 'zoom' && cur.from >= 0) {
    renderModel(productById(product).models[cur.from], true, cur.side);
    ctx.restore();
    return;
  }

  if (cur.kind === 'zoom') {
    /* close-up of just the print area, so the fine print is readable */
    var pad = 0.10;
    var photoZ = productById(product).photoTpl;
    /* The close-up fills with the GARMENT colour even behind a photo template, unlike the
       full view, which fills white and reads as a catalogue shot. A leg is narrower than the
       block printed on it, so the crop runs off the edge of the garment -- and against the
       photo's white surround a white mark simply vanished. */
    ctx.fillStyle = garment;
    ctx.fillRect(0, 0, C, C);
    if (hasTpl) {
      var q = printSquare(tpl);
      var rct = printRect(tpl);
      var inches = tplInches(productById(product));
      var m = q.s * pad;
      var cx0 = q.x - m, cy0 = q.y - m;
      var cw = q.s + 2 * m;
      var k = C / cw;
      var ratio = tplImg.naturalWidth / tpl.template_width;
      var D = designCanvas(Math.round(rct.w * k), Math.round(rct.h * k), side, placeInW(productById(product), inches));
      if (photoZ) ctx.drawImage(tplImg, cx0 * ratio, cy0 * ratio, cw * ratio, cw * ratio, 0, 0, C, C);
      ctx.drawImage(D, (rct.x - cx0) * k, (rct.y - cy0) * k, rct.w * k, rct.h * k);
      ctx.globalAlpha = 1;
      if (!photoZ) ctx.drawImage(tplImg, cx0 * ratio, cy0 * ratio, cw * ratio, cw * ratio, 0, 0, C, C);
    } else {
      var inset = C * pad;
      ctx.drawImage(designCanvas(Math.round(C - inset * 2), 0, side, tplInches(productById(product)).w), inset, inset);
    }
    ctx.restore();
    return;
  }

  if (hasTpl) {
    var kk = C / tpl.template_width;
    var prF = productById(product);
    var q2 = printRect(tpl);
    var inches2 = tplInches(prF);
    var pw = Math.round(q2.w * kk), ph = Math.round(q2.h * kk);
    var DF = designCanvas(pw, ph, side, placeInW(prF, inches2));
    /* A ghost template is a semi-transparent overlay: fill the garment colour, lay the
       design in the print area, then drop the ghost over both. A photo template is an
       opaque picture of the real garment in the real colour, so there is nothing to fill
       and the design goes on top of it instead. */
    ctx.fillStyle = prF.photoTpl ? '#ffffff' : (garment || tpl.background_color || '#0c0c0c');
    ctx.fillRect(0, 0, C, C);
    if (prF.photoTpl) ctx.drawImage(tplImg, 0, 0, C, C);
    ctx.drawImage(DF, q2.x * kk, q2.y * kk, pw, ph);
    if (!prF.photoTpl) ctx.drawImage(tplImg, 0, 0, C, C);
    ctx.restore();
    return;
  }

  /* drawn t-shirt / mug */
  var k2 = C / 800;
  drawCartoonGarment(ctx, k2);
  var rect = productById(product).shape === 'mug'
    ? { x: 260 * k2, y: 230 * k2, w: 280 * k2 }
    : { x: 160 * k2, y: 200 * k2, w: 480 * k2 };
  ctx.drawImage(designCanvas(Math.round(rect.w), 0, 'front', tplInches(productById(product)).w), rect.x, rect.y, rect.w, rect.w);
  ctx.restore();
}

/* ---------------- controls ---------------- */

function spectrumHex(p) {
  if (p <= 0.06) return '#FFFFFF';
  if (p >= 0.94) return '#000000';
  var h = (p - 0.06) / 0.88 * 360, c = 255;
  var x = Math.round(255 * (1 - Math.abs(h / 60 % 2 - 1))), r, g, b;
  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  return '#' + [r, g, b].map(function (v) { return v.toString(16).padStart(2, '0'); }).join('').toUpperCase();
}

var ON = 'px-2 py-2 rounded-lg border border-brand-accent bg-brand-accent/20 text-white font-bold transition-all text-center flex items-center justify-center leading-tight text-[10px]';
var OFF = 'px-2 py-2 rounded-lg border border-dashed border-brand-border/80 bg-brand-bg/50 text-slate-300 hover:border-brand-accent hover:text-white transition-all text-center flex items-center justify-center leading-tight text-[10px]';
var SZ_ON = 'py-2 rounded-lg border border-brand-accent bg-brand-accent/20 text-white font-bold transition-all text-center';
var SZ_OFF = 'py-2 rounded-lg border border-brand-border text-slate-300 hover:border-brand-accent transition-all text-center';

function paintProductButtons() {
  [].forEach.call(document.querySelectorAll('.tm-product'), function (b) {
    b.className = 'tm-product ' + (b.getAttribute('data-product') === product ? ON : OFF);
  });
}
function paintSizes() {
  [].forEach.call(document.querySelectorAll('.tm-size'), function (b) {
    b.className = 'tm-size ' + (b.getAttribute('data-size') === size ? SZ_ON : SZ_OFF);
  });
}
function paintColors() {
  [].forEach.call(document.querySelectorAll('.tm-color'), function (b) {
    var on = b.getAttribute('data-color') === colorName;
    b.className = 'tm-color focus:outline-none transition-all ' +
      (on ? 'ring-2 ring-brand-accent border-2 border-white' : 'border border-white/20');
  });
}
/* Colours and sizes come straight from Printful's catalog, per product. The template
   image is colour-independent: the garment colour is the fill underneath it, so
   switching colour costs nothing and needs no new request. */
/* Printful writes a blurb for every product: an intro paragraph, then bullet specs.
   Worth showing -- it is the only place the customer learns what the garment actually
   is. Cached per product id; the endpoint caches upstream for a day as well. */
var descCache = {}, specsOpen = false;

function loadDesc(id) {
  var pr = productById(id);
  if (!pr) return;
  if (descCache[pr.pid] !== undefined) { paintDesc(id); return; }
  descCache[pr.pid] = null;                       /* in flight */
  paintDesc(id);
  getJson(API + '/api/catalog?id=' + pr.pid).then(function (d) {
    descCache[pr.pid] = (d && d.product) || {};
    if (product === id) paintDesc(id);
  }).catch(function (e) {
    descCache[pr.pid] = {};
    console.warn('No description for ' + id + ':', e.message);
    if (product === id) paintDesc(id);
  });
}

function paintDesc(id) {
  var pr = productById(id);
  var d = descCache[pr.pid];
  var tEl = document.getElementById('tmDescTitle');
  var sEl = document.getElementById('tmSpecs');
  var gEl = document.getElementById('tmSpecsToggle');
  if (!tEl || !sEl || !gEl) return;

  /* Printful's marketing paragraph is deliberately not shown -- the name and the specs
     are the parts a customer can act on. */
  if (!d) { tEl.innerText = 'Loading\u2026'; sEl.style.display = 'none'; gEl.style.display = 'none'; return; }

  /* Printful's type_name usually already opens with the brand and model -- "Comfort
     Colors 1717 | Adult Ringspun Cotton Tee" -- so printing both says it twice. Where
     it does not lead with the name it is taxonomy ("Mug | Glossy | Ceramic | White"),
     which tells a customer nothing, so the name alone wins. */
  var name = [d.brand, d.model].filter(Boolean).join(' ') || pr.label;
  var full = d.type || '';
  tEl.innerText = (full && full.toLowerCase().indexOf(name.toLowerCase()) === 0) ? full : name;

  var bullets = [];
  if (pr.specLead) bullets.push(pr.specLead);
  String(d.description || '').split('\n').forEach(function (ln) {
    var t = ln.trim();
    if (t.charAt(0) !== '\u2022') return;
    t = t.replace(/^\u2022\s*/, '');
    /* Where the blank was manufactured is Printful's business, not the customer's.
       Covers both wordings: "Blank product sourced from Pakistan" on the garments and
       "Paper is sourced from Japan" on the poster. */
    if (/\bsourced from\b/i.test(t)) return;
    bullets.push(t);
  });

  sEl.innerHTML = bullets.map(function (b) {
    return '<li style="padding-left:0.85em;text-indent:-0.85em">\u00b7 ' + escapeHtml(b) + '</li>';
  }).join('');
  gEl.style.display = bullets.length ? 'block' : 'none';
  sEl.style.display = (bullets.length && specsOpen) ? 'block' : 'none';
  gEl.innerText = (specsOpen ? '\u2212' : '+') + ' Specs';
}

function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function loadPalette(id) {
  var p = productById(id || product);
  if (palettes[p.id]) { applyPalette(p.id); return; }
  getJson(API + '/api/catalog?colors=' + p.pid).then(function (d) {
    if (!d || !d.colors) throw new Error((d && d.error) || 'no colours');
    palettes[p.id] = d;
    if (product === p.id) applyPalette(p.id);
  }).catch(function (e) {
    console.warn('No colour list for ' + p.id + ':', e.message);
  });
}

/* Pick the colour and size that the product's default variant actually is. */
function applyPalette(id) {
  var p = productById(id);
  var d = palettes[p.id];
  if (!d) return;
  var hit = null;
  d.colors.forEach(function (c) {
    Object.keys(c.ids).forEach(function (sz) { if (c.ids[sz] === p.vid) hit = { c: c, size: sz }; });
  });
  var c0 = hit ? hit.c : d.colors[0];
  colorName = c0.name;
  garment = c0.code || '#1b1b1c';
  /* the default variant's own size, but only if the store offers it */
  var sz = sizesFor(p, d.sizes);
  size = (hit && sz.indexOf(hit.size) >= 0 ? hit.size : null) ||
         (sz.indexOf('M') >= 0 ? 'M' : sz[0]);
  buildPalette();
  syncInkSlider();  /* the default colour decides which end the ink sits on */
  updateZoomUI();   /* the "shown in" note depends on the colour we just picked */
  render();
}

function buildPalette() {
  var d = palettes[product];
  var cw = document.getElementById('tmColors');
  var sw = document.getElementById('tmSizes');
  if (!d) { cw.innerHTML = ''; sw.innerHTML = ''; return; }
  cw.innerHTML = d.colors.map(function (c) {
    return '<button class="tm-color" data-color="' + c.name + '" title="' + c.name +
      '" style="background:' + (c.code || '#888') + ';width:26px;height:26px;border-radius:9999px;flex:0 0 auto"></button>';
  }).join('');
  var pz = productById(product);
  var list = sizesFor(pz, d.sizes);
  /* One size means one button in a five-column grid, which leaves the purple covering a
     fifth of its own label. A lone size spans the row instead. */
  var span = list.length === 1 ? ';grid-column:1/-1' : '';
  sw.innerHTML = list.map(function (z) {
    var lab = (pz.sizeLabel && pz.sizeLabel[z]) || z;
    return '<button class="tm-size" data-size="' + escapeHtml(z) + '" style="min-width:0' + span + '">'
      + escapeHtml(lab) + '</button>';
  }).join('');
  paintColors(); paintSizes(); updateVariant(); loadSizeGuide();
}

function colorEntry() {
  var d = palettes[product];
  if (!d) return null;
  for (var i = 0; i < d.colors.length; i++) if (d.colors[i].name === colorName) return d.colors[i];
  return d.colors[0];
}

function updateVariant() {
  var c = colorEntry();
  curVariant = (c && c.ids[size]) || productById(product).vid;
  var el = document.getElementById('tmColorName');
  if (el) el.innerText = colorName ? '\u00b7 ' + colorName : '';
}

/* Printful publishes a measurement table per product. Shown on hover under the size
   row; loaded the first time it is opened and cached per product. */
var sizeGuides = {}, guidePinned = false;

function loadSizeGuide() {
  var p = productById(product);
  if (sizeGuides[p.id]) { paintSizeGuide(); return; }
  paintSizeGuide();
  getJson(API + '/api/catalog?sizes=' + p.pid).then(function (d) {
    sizeGuides[p.id] = d;
    if (product === p.id) paintSizeGuide();
  }).catch(function (e) {
    sizeGuides[p.id] = { failed: e.message };
    if (product === p.id) paintSizeGuide();
  });
}

function trim(v) {
  var n = parseFloat(v);
  return isNaN(n) ? '-' : (Math.round(n * 10) / 10);
}

function paintSizeGuide() {
  var box = document.getElementById('tmSizeGuide');
  if (!box) return;
  var wrap = document.getElementById('tmSizeGuideWrap');
  var d = sizeGuides[product];
  /* Hidden rather than offering a link that opens "no size guide for this item". Which
     products have one is not guessable: the mug and the poster have none, and neither
     does the TANK, which is a garment where a customer would reasonably expect one. So
     the answer comes from the data, which is why the guide is fetched on every product
     change rather than on hover. */
  if (!d) {
    if (wrap) wrap.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  if (d.failed || !(d.tables || []).length) {
    if (wrap) wrap.style.display = 'none';
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  if (wrap) wrap.style.display = 'inline-block';
  var t = null;
  d.tables.forEach(function (x) { if (!t && x.type === 'product_measure') t = x; });
  if (!t) t = d.tables[0];
  var sizes = d.availableSizes || [];
  var head = '<tr><th style="text-align:left"></th>' + sizes.map(function (z) {
    return '<th style="padding:0 3px;color:#cbd5e1;font-weight:600">' + z + '</th>';
  }).join('') + '</tr>';
  /* Printful labels the tank's flat-measurement rows "A" and "B" -- they key a diagram
     we do not show, so on their own they say nothing. Rather than hardcode a guess, the
     real name is borrowed from the SAME product's other table, which lists the identical
     numbers as "Body Length" and "Chest Width". Only if that fails do we fall back to
     Printful's diagram convention. Every other product already arrives properly named. */
  var LETTER_FALLBACK = { A: 'Length', B: 'Width', C: 'Sleeve length', D: 'Sleeve opening' };
  function sameNumbers(x, y) {
    if (!x || !y || x.length !== y.length) return false;
    for (var k = 0; k < x.length; k++) if (String(x[k].value) !== String(y[k].value)) return false;
    return true;
  }
  function rowLabel(m) {
    var lab = String(m.label || '').trim();
    if (!/^[A-Z]$/.test(lab)) return lab;
    var found = '';
    (d.tables || []).forEach(function (other) {
      if (other === t || found) return;
      (other.measurements || []).forEach(function (om) {
        if (found || !om.label || /^[A-Z]$/.test(String(om.label).trim())) return;
        if (sameNumbers(m.values, om.values)) found = String(om.label).trim();
      });
    });
    return found || LETTER_FALLBACK[lab] || lab;
  }

  var rows = t.measurements.map(function (m) {
    var by = {};
    m.values.forEach(function (v) {
      by[v.size] = v.value || (v.min && v.max ? trim(v.min) + '-' + trim(v.max) : (v.min || v.max || ''));
    });
    return '<tr><td style="color:#94a3b8;padding-right:6px;white-space:nowrap">' + escapeHtml(rowLabel(m)) + '</td>' +
      sizes.map(function (z) {
        return '<td style="padding:0 3px;text-align:center;color:#e2e8f0">' + (by[z] ? trim(by[z]) : '-') + '</td>';
      }).join('') + '</tr>';
  }).join('');
  box.innerHTML =
    '<div style="color:#94a3b8;margin-bottom:6px;letter-spacing:.08em">' +
      (t.type === 'product_measure' ? 'MEASURED FLAT' : 'MEASURE YOURSELF') + ' (' + t.unit + ')</div>' +
    '<table style="width:100%;border-collapse:collapse;font-size:10px">' + head + rows + '</table>' +
    '<div style="color:#64748b;margin-top:8px;font-size:9px">Supplier figures; actual sizes can vary slightly.</div>';
}

/* The print specs under the preview, straight from the product's chosen placement. */
/* What the spec line reports, which is not always the print area: a sticker sheet's
   area is the sheet, and nobody is buying a sheet. */
function specFor(pr) {
  return (pr && pr.spec) || printFor(pr);
}

function updateSpecs() {
  var p0 = productById(product);
  var pr = (twoSided() && p0.backPrint && p0.back) ? p0.back : specFor(p0);
  if (!pr) return;
  var t = document.getElementById('tmTechLabel');
  var sz = document.getElementById('tmPrintSizeLabel');
  var up = document.getElementById('upscaleResText');
  var dp = document.getElementById('tmDpiLabel');
  if (t) t.innerText = pr.tech + ((twoSided() && p0.backPrint) ? ' / BACK + CHEST' : '');
  if (sz) sz.innerText = pr.w + ' x ' + pr.h + ' in' + (pr.note ? ' \u00b7 ' + pr.note : '');
  if (up) up.innerText = Math.round(pr.w * pr.dpi) + ' x ' + Math.round(pr.h * pr.dpi) + ' px';
  if (dp) dp.innerText = pr.dpi + ' DPI';
}

/* ---------------- price ----------------------------------------------------
   PRODUCTS carries a CAD number, which is the right answer only in the Canadian
   market. Shopify converts per market -- the $45 CAD tee presents as $33.00 USD --
   so a hardcoded number showed a US visitor $45.00 against a $33.00 checkout.

   /products/<handle>.js reports the CONVERTED price, so the store is the source of
   truth rather than a rate we apply ourselves. Converting here would also mean
   reproducing the market's rounding rule, which is a second thing to keep in step
   and would disagree the first time it drifted. */
var shopPrices = {};     /* handle -> { byKey: {varKey: cents}, min: cents } | null */

/* Back print is a Shopify OPTION, not a line-item property, because Shopify prices
   VARIANTS -- there is no way to charge for a property. The six garments that charge for
   it carry a second option, `Print`: "Front only" / "Front + back". The tank does not:
   Printful gives it a back print free, so it still has one variant per size. Anything
   with no sizes at all (poster, stickers) has one variant full stop. varKey has to work
   for all three shapes, which is what the fallbacks in variantFor/priceCents are for. */
function printSide(p) { return (twoSided() && p && p.backPrint) ? 'BACK' : 'FRONT'; }
function varKey(p, z) { return sizeKey(z) + '|' + printSide(p); }

function currencyCode() {
  var c = window.Shopify && window.Shopify.currency;
  return (c && c.active) || 'CAD';
}
function moneyCur(cents) { return money(cents) + ' ' + currencyCode(); }

/* Per size as well as per product: nothing charges a size upcharge today, but Shopify
   prices variants, not products, so the day a 2XL costs more this already follows. */
function priceCents(p) {
  var e = shopPrices[shopHandle(p)];
  if (e) {
    var k = e.byKey[varKey(p, size)];
    if (k != null) return k;
    var f = e.byKey[sizeKey(size) + '|FRONT'];   /* product with no Print option */
    if (f != null) return f;
    if (e.min != null) return e.min;
  }
  return p.price * 100;   /* not on Shopify, or the lookup failed: the CAD list price */
}

/* What the back print adds, read from the two real variants rather than a constant, so
   it is right in every market without converting anything here: +$11.00 CAD, +$8.00 USD.
   Zero on the tank and on any product with no Print option, which is the honest answer
   there -- those back prints cost the customer nothing. */
function backDelta(p) {
  var e = shopPrices[shopHandle(p)];
  if (!e || !p || !p.backPrint) return 0;
  var k = sizeKey(size);
  var f = e.byKey[k + '|FRONT'], b = e.byKey[k + '|BACK'];
  /* A product switch paints the menu before applyPalette has picked a size for the new
     product, so the current size key can belong to the product we just left. Fall back to
     any matching pair -- the upcharge is the same on every size. */
  if (f == null || b == null) {
    var keys = Object.keys(e.byKey);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf('|BACK') < 0) continue;
      var mate = keys[i].replace('|BACK', '|FRONT');
      if (e.byKey[mate] != null) { b = e.byKey[keys[i]]; f = e.byKey[mate]; break; }
    }
  }
  return (f != null && b != null && b > f) ? b - f : 0;
}

function updatePrice() {
  document.getElementById('priceUsd').innerText = moneyCur(priceCents(productById(product)));
}
function updateZoomUI() {
  var p = productById(product);
  var vs = viewsFor(p);
  if (view >= vs.length) view = 0;
  document.getElementById('tmViewCount').innerText = (view + 1) + '/' + vs.length;
  var label = vs[view].label;
  /* A model photo is a real render in one colour; the flat composite is the one that
     follows the colour picker. Say so rather than quietly showing the wrong colour. */
  var m = vs[view].kind === 'model' ? (p.models || [])[vs[view].idx]
        : (vs[view].kind === 'zoom' && vs[view].from >= 0 ? (p.models || [])[vs[view].from] : null);
  if (m && !modelMatchesColor(m)) label += ' \u00b7 shown in ' + m.shotIn;
  var lab = document.getElementById('tmViewLabel');   /* removed from the markup; the
     arrows either side of the counter already say which view you are on */
  if (lab) lab.innerText = label;
}
function step(d) {
  var vs = viewsFor(productById(product));
  view = (view + d + vs.length) % vs.length;
  var cur = vs[view];
  var ms = productById(product).models || [];
  if (cur.kind === 'model') loadModel(modelSrc(ms[cur.idx]));
  if (cur.kind === 'zoom' && cur.from >= 0) loadModel(modelSrc(ms[cur.from]));
  updateZoomUI(); render();
}

function buildControls() {
  var cw = document.getElementById('tmColors');
  var sw = document.getElementById('tmSizes');

  document.getElementById('printStyleSelect').value = style;
  paintStyleOptions();
  paintProductButtons(); updatePrice(); updateZoomUI(); updateSpecs();
  loadPalette(product);
  loadDesc(product);

  document.getElementById('tmSpecsToggle').addEventListener('click', function () {
    specsOpen = !specsOpen;
    paintDesc(product);
  });

  [].forEach.call(document.querySelectorAll('.tm-product'), function (b) {
    b.addEventListener('click', function () {
      product = b.getAttribute('data-product');
      view = 0;
      paintStyleOptions();
      guidePinned = false;
      var gbox = document.getElementById('tmSizeGuide');
      if (gbox) { gbox.style.display = 'none'; gbox.innerHTML = ''; }
      var ms0 = productById(product).models || [];
      for (var mi = 0; mi < ms0.length; mi++) if (ms0[mi].flat) loadModel(modelSrc(ms0[mi]));
      paintProductButtons(); updatePrice(); updateZoomUI(); updateSpecs(); render();
      loadPalette(product);
      loadDesc(product);
      loadTemplate(product, 'front');
      if (twoSided()) loadTemplate(product, 'back');
    });
  });
  /* The hover target is the words themselves, not the row they sit on. A short grace
     period lets the pointer travel from the link into the panel to read or scroll it. */
  var gbtn = document.getElementById('tmSizeGuideBtn');
  var gb = document.getElementById('tmSizeGuide');
  var guideTimer = null;
  function showGuide() {
    if (guideTimer) { clearTimeout(guideTimer); guideTimer = null; }
    loadSizeGuide();
    gb.style.display = 'block';
  }
  function hideGuide() {
    if (guidePinned) return;
    if (guideTimer) clearTimeout(guideTimer);
    guideTimer = setTimeout(function () { if (!guidePinned) gb.style.display = 'none'; }, 160);
  }
  gbtn.addEventListener('mouseenter', showGuide);
  gbtn.addEventListener('mouseleave', hideGuide);
  gb.addEventListener('mouseenter', function () { if (guideTimer) { clearTimeout(guideTimer); guideTimer = null; } });
  gb.addEventListener('mouseleave', hideGuide);
  gbtn.addEventListener('click', function () {
    guidePinned = !guidePinned;
    loadSizeGuide();
    gb.style.display = guidePinned ? 'block' : 'none';
  });

  sw.addEventListener('click', function (e) {
    var b = e.target.closest('.tm-size');
    if (!b) return;
    size = b.getAttribute('data-size');
    /* the mug's print area and its shape both depend on the size, so this is a real
       re-render now, not just a variant id swap */
    paintSizes(); updateVariant(); updateSpecs(); updatePrice(); paintStyleOptions(); render();
  });
  cw.addEventListener('click', function (e) {
    var b = e.target.closest('.tm-color');
    if (!b) return;
    var c = null, d = palettes[product];
    for (var i = 0; d && i < d.colors.length; i++) if (d.colors[i].name === b.getAttribute('data-color')) c = d.colors[i];
    if (!c) return;
    colorName = c.name;
    garment = c.code || garment;
    (productById(product).models || []).forEach(function (m) { if (m.byColor) loadModel(modelSrc(m)); });
    paintColors(); updateVariant(); syncInkSlider(); updateZoomUI(); render();
  });
  document.getElementById('printStyleSelect').addEventListener('change', function (e) {
    style = e.target.value;
    view = 0;
    if (twoSided()) loadTemplate(product, 'back');
    updateZoomUI(); updateSpecs(); updatePrice(); render();
  });

  function textUpdate() {
    showCA = document.getElementById('tmShowCA').checked;
    showTicker = document.getElementById('tmShowTicker').checked;
    textColor = spectrumHex(+document.getElementById('tmHue').value / 1000);
    if (!inkTouched) { textColor = inkColor(); syncInkSlider(); }
    textWeight = +document.getElementById('tmWeight').value;
    caFont = document.getElementById('tmCaFont').value;
    tickerFont = document.getElementById('tmTkFont').value;
    ensureFont(fontById(caFont));
    ensureFont(fontById(tickerFont));
    var f1 = fontById(caFont), f2 = fontById(tickerFont);
    var we1 = nearestWeight(f1, textWeight), we2 = nearestWeight(f2, textWeight);
    document.getElementById('tmWeightVal').innerText =
      (we1 === we2) ? String(we1) : ('CA ' + we1 + ' / $ ' + we2);
    /* a single-weight font cannot answer the slider, so say so rather than
       leaving a control that looks live and does nothing */
    var live = f1.weights.length > 1 || f2.weights.length > 1;
    document.getElementById('tmWeightRow').style.opacity = live ? '1' : '0.4';
    document.getElementById('tmWeight').disabled = !live;
    document.getElementById('tmColorHex').innerText = inkColor() + (inkTouched ? '' : ' auto');
    document.getElementById('tmColorSwatch').style.background = inkColor();
    document.getElementById('tmColorRow').style.opacity = (showCA || showTicker) ? '1' : '0.4';
    render();
  }
  var fontOpts = FONTS.map(function (f) { return '<option value="' + f.id + '">' + f.label + '</option>'; }).join('');
  document.getElementById('tmCaFont').innerHTML = fontOpts;
  document.getElementById('tmTkFont').innerHTML = fontOpts;
  document.getElementById('tmCaFont').value = caFont;
  document.getElementById('tmTkFont').value = tickerFont;

  ['tmShowCA', 'tmShowTicker', 'tmHue', 'tmWeight', 'tmCaFont', 'tmTkFont'].forEach(function (id) {
    var el = document.getElementById(id);
    /* moving the hue slider is the customer taking the wheel; everything else leaves
       the automatic choice in place */
    if (id === 'tmHue') el.addEventListener('input', function () { inkTouched = true; });
    el.addEventListener('input', textUpdate);
    el.addEventListener('change', textUpdate);
  });
  textUpdate();

  var rw = document.getElementById('tmRanges');
  if (rw) rw.addEventListener('click', function (e) {
    var b = e.target.closest('.tm-range');
    if (!b) return;
    chartRange = b.getAttribute('data-range');
    loadChart();
  });
  paintRangeButtons();

  var cnv = document.getElementById('tmChart');
  if (cnv) {
    cnv.addEventListener('mousemove', function (e) {
      var b = cnv.getBoundingClientRect();
      chartHoverX = (e.clientX - b.left) / b.width;
      drawChart();
    });
    cnv.addEventListener('mouseleave', function () { chartHoverX = -1; drawChart(); });
  }
  var rsz = null;
  window.addEventListener('resize', function () {
    clearTimeout(rsz);
    rsz = setTimeout(drawChart, 150);
  });

  document.getElementById('tmPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('tmNext').addEventListener('click', function () { step(1); });

  document.getElementById('fetchBtn').addEventListener('click', function () {
    var v = document.getElementById('caInput').value.trim();
    if (v) fetchToken(v); else alert('Paste a Solana contract address first.');
  });
  document.getElementById('caInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') document.getElementById('fetchBtn').click();
  });
  document.getElementById('pasteBtn').addEventListener('click', function () {
    navigator.clipboard.readText().then(function (t) {
      document.getElementById('caInput').value = t;
    }).catch(function () { alert('Your browser blocked clipboard access. Paste with Ctrl+V instead.'); });
  });

  /* the architecture modal has no trigger in the header any more; the markup and
     these handlers stay so it can be opened from anywhere later */
  var arch = document.getElementById('archModal');
  var archBtn = document.getElementById('showArchBtn');
  if (archBtn) archBtn.addEventListener('click', function () {
    arch.classList.remove('hidden'); arch.classList.add('flex');
  });
  document.getElementById('closeArchBtn').addEventListener('click', function () {
    arch.classList.add('hidden'); arch.classList.remove('flex');
  });

  /* Printing guidelines. A panel rather than a page: there is one route into this
     app and adding a second Shopify page for it would mean another template, another
     Custom Liquid block and a navigation item, for something read once. */
  var legal = document.getElementById('tmLegalModal');
  function legalOpen(on) {
    legal.classList.toggle('hidden', !on);
    legal.classList.toggle('flex', on);
    /* the panel scrolls inside itself, so stop the page behind it scrolling too */
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) legal.scrollTop = 0;
  }
  document.getElementById('tmLegalBtn').addEventListener('click', function () { legalOpen(true); });
  document.getElementById('tmLegalClose').addEventListener('click', function () { legalOpen(false); });
  /* clicking the backdrop closes it; clicking the panel does not */
  legal.addEventListener('click', function (e) { if (e.target === legal) legalOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !legal.classList.contains('hidden')) legalOpen(false);
  });

  document.getElementById('tmAddBtn').addEventListener('click', addToCart);
  document.getElementById('tmCart').addEventListener('click', function (e) {
    var b = e.target.closest('#tmEmptyBtn');
    if (b) { e.preventDefault(); emptyCart(b); }
  });

  document.getElementById('tmCheckoutBtn').addEventListener('click', function () {
    if (cartState.ready && cartState.count > 0) window.location.href = '/pages/cart';
  });
  seedCart();
  refreshCart();
  preloadPrices();
}

/* Ten small fetches, fired once at startup so the panel is right on its first paint
   rather than correcting itself a moment later. loadVariants caches, so the add-to-cart
   path finds them already there. */
function preloadPrices() {
  if (!onShopify()) return;
  PRODUCTS.forEach(function (pr) {
    loadVariants(pr, function () {
      if (pr.id !== product) return;
      updatePrice();
      paintStyleOptions();   /* the back-print upcharge is only known once prices land */
    });
  });
}

/* ---------------- Shopify cart ----------------

   The storefront serves this page, so the cart is Shopify's own AJAX cart on the same
   origin: no Storefront API token, no CORS, no second source of truth for what is in it.
   /cart/add.js takes the line, /cart.js reports the count and the total, /checkout hands
   over to Shopify's hosted checkout, which is where the address and the card are entered.
   That page cannot be ours -- a non-Plus plan does not let anyone else take the payment,
   and it should not.

   One Shopify product per slot, one variant per size, and everything else -- colour,
   token, placement, fonts, the print file -- rides along as line item properties. The
   ones the customer should read are named plainly; the ones only the fulfiller needs
   start with an underscore, which hides them from the cart and the confirmation while
   keeping them on the order.

   `_design` is the whole resolved snapshot, the same object the print renderer is handed.
   That is print-path step 2: what the customer approved is recorded on the order rather
   than re-derived later from inputs that may have moved. */

var cartState = { count: 0, total: 0, ready: false };
var shopVariants = {};   /* handle -> { normalised size -> variant id } | null */

function onShopify() { return !!(window.Shopify && window.Shopify.shop); }
function shopHandle(p) { return p.shopHandle || ('tokenmerch-' + p.id); }
/* '11 oz', '2XL', '11″×14″' -- Shopify will not always keep the typography,
   so sizes are matched on letters and digits alone. */
function sizeKey(z) { return String(z || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

function cartMsg(t) {
  var el = document.getElementById('tmCartMsg');
  if (!el) return;
  el.innerText = t || '';
  el.style.display = t ? 'block' : 'none';
}

function money(cents) { return '$' + (Math.round(cents) / 100).toFixed(2); }

function paintCart() {
  var n = document.getElementById('tmCartCount');
  var t = document.getElementById('tmCartTotal');
  var b = document.getElementById('tmCheckoutBtn');
  if (!n || !t || !b) return;
  n.innerText = !cartState.ready ? 'PREVIEW'
    : cartState.count === 0 ? 'EMPTY'
    : cartState.count + (cartState.count === 1 ? ' ITEM' : ' ITEMS');
  t.innerText = money(cartState.total);
  var live = cartState.ready && cartState.count > 0;
  b.disabled = !live;
  b.className = 'w-full font-extrabold py-3 rounded-xl transition-all flex items-center justify-between px-4 text-sm ' +
    (live ? 'bg-white text-slate-950 hover:opacity-90 shadow-lg'
          : 'border border-brand-border bg-brand-bg text-slate-500 cursor-not-allowed');
}

function applyCart(c) {
  cartState.ready = true;
  cartState.count = c.item_count || 0;
  cartState.total = c.total_price || 0;
  paintCart();
  renderCart(c);
  renderCartPage(c);
}

/* The two bars are correct on FIRST PAINT when Liquid has put the cart in the page,
   rather than after a round trip. Measured on a reload with three items: the html
   lands at ~350 ms, app.js at ~520, and /cart.js does not answer until ~830 -- so the
   checkout bar sat reading EMPTY / $0.00 with its button greyed out for about half a
   second after the page was already on screen, then popped. Nothing was wrong; it is
   just that the cart was being asked for over the network when the page that rendered
   it already knew.

   To use it, in the Custom Liquid block that loads this script:

     <script>window.TM_CART = {{ cart | json }};</script>

   Entirely optional -- without it this behaves exactly as it did. refreshCart() still
   runs either way, because the seed is only as fresh as the page render and the cart
   may have changed in another tab since. */
function seedCart() {
  var seed = window.TM_CART;
  if (!seed || !seed.items || !onShopify()) return false;
  applyCart(seed);
  return true;
}

function refreshCart() {
  if (!onShopify()) { cartState.ready = false; paintCart(); return; }
  getJson('/cart.js').then(applyCart)
    .catch(function () {
      /* A seeded cart is still better than falling back to PREVIEW, so only blank the
         bars if nothing has populated them. */
      if (!cartState.ready) { cartState.ready = false; paintCart(); }
    });
}

/* The thumbnail is the PRINT FILE, not a second drawing of it. `_print_file` renders the
   artwork the order will actually be made from, so the cart cannot drift from the preview
   the way a separately-built thumbnail could.

   It is asked for at a lower resolution than the print: w, h and dpi are all multiplied by
   the same factor, which leaves inW = w / dpi / scale -- and therefore every inch-based
   measurement in the layout -- untouched. Only the pixel count changes. 72 dpi is the
   renderer's floor, so that sets the factor. /api/print caches for a day at the edge. */
function thumbUrl(line) {
  var raw = (line.properties || {})._print_file;
  if (!raw) return '';
  try {
    var u = new URL(raw), q = u.searchParams;
    var dpi = parseFloat(q.get('dpi')) || 150;
    var f = Math.min(1, 72 / dpi);
    if (f >= 1) return raw;
    ['w', 'h'].forEach(function (k) {
      var v = parseFloat(q.get(k));
      if (v) q.set(k, String(Math.round(v * f)));
    });
    q.set('dpi', String(Math.round(dpi * f)));
    return u.toString();
  } catch (e) { return raw; }
}

/* The strip on the customiser: one tile per line, the artwork on the colour it is printed
   on, with a badge when a line is more than one. It is a link, not a list -- the controls
   are on the cart page, where there is room for them. */
function renderCart(c) {
  var el = document.getElementById('tmCart');
  if (!el) return;
  var items = (c && c.items) || [];
  if (!items.length) { el.style.display = 'none'; el.innerHTML = ''; return; }
  el.style.display = 'block';
  el.innerHTML =
    '<div class="flex items-center gap-2 bg-brand-bg rounded-xl border border-brand-border p-2">' +
    '<a href="/pages/cart" class="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto" style="scrollbar-width:none">' +
    items.map(function (it) {
      var pr = it.properties || {};
      var src = thumbUrl(it);
      return '<span class="relative shrink-0 rounded-lg overflow-hidden flex items-center justify-center" ' +
          'style="width:40px;height:40px;background:' + (pr._hex || '#1b1b1c') + '" title="' +
          escapeHtml((it.product_title || '') + ' ' + (it.variant_title || '')) + '">' +
        (src ? '<img src="' + src + '" alt="" loading="lazy" style="max-width:100%;max-height:100%;object-fit:contain">' : '') +
        (it.quantity > 1 ? '<span class="absolute text-[9px] font-mono font-bold text-slate-950 bg-white rounded-full" ' +
          'style="right:1px;bottom:1px;padding:0 3px;line-height:12px">' + it.quantity + '</span>' : '') +
      '</span>';
    }).join('') +
    '</a>' +
    '<div class="shrink-0 flex items-center gap-1.5">' +
      '<a href="/pages/cart" class="tm-cartbtn">VIEW CART</a>' +
      '<button id="tmEmptyBtn" class="tm-cartbtn tm-cartbtn--warn" data-armed="0">EMPTY CART</button>' +
    '</div>' +
    '</div>';
}

/* Emptying throws away designs that cannot be got back by clicking again, so it asks -- but
   with the button itself rather than a browser dialog, which on a storefront reads as a fault.
   The second click inside four seconds is the one that counts. */
function emptyCart(btn) {
  if (btn.getAttribute('data-armed') !== '1') {
    btn.setAttribute('data-armed', '1');
    btn.innerText = 'SURE?';
    setTimeout(function () {
      if (btn.getAttribute('data-armed') === '1') { btn.setAttribute('data-armed', '0'); btn.innerText = 'EMPTY CART'; }
    }, 4000);
    return;
  }
  btn.innerText = 'EMPTYING';
  fetch('/cart/clear.js', { method: 'POST', headers: { 'Accept': 'application/json' } })
    .then(function (r) { return r.json(); })
    .then(applyCart)
    .catch(function () { cartMsg('Could not empty the cart.'); refreshCart(); });
}

/* ---------------- page two: the cart ----------------

   A real page, not a drawer: /pages/cart is a Shopify page whose only content is the same
   two-line loader the storefront uses, so this file renders it. Three pages in all --
   customise, check what you are buying, pay -- and the middle one is the only place that can
   show the artwork at a readable size and let the quantity change, because Shopify's checkout
   does neither. */

function onCartPage() { return /\/pages\/cart(\/|$|\?)/.test(location.pathname + (location.search ? '?' : '')); }

var CART_MARKUP = [
'<header class="border-b border-brand-border/80 bg-brand-bg/90 sticky top-0 z-40 backdrop-blur-md">',
'<div class="max-w-3xl mx-auto px-4 sm:px-6 h-20 flex items-center gap-4">',
'<a href="/" class="shrink-0 block w-14 h-14 rounded-xl overflow-hidden bg-brand-card border border-brand-border/70"><img src="' + LOGO_SRC + '" alt="TokenMerch" width="56" height="56" class="w-full h-full object-cover"></a>',
'<a href="/" class="tm-wordmark text-xl sm:text-2xl text-white whitespace-nowrap">tokenmerch<span class="text-brand-accent">.xyz</span></a>',
'</div></header>',
'<main class="max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full flex-grow">',
'<h1 class="text-2xl font-extrabold text-white">Your cart</h1>',
'<p class="text-xs font-mono text-slate-400 mt-1 mb-6">these are the items in your cart, please review carefully before payment</p>',
'<div id="tmLines" class="space-y-3"></div>',
'<div id="tmEmpty" class="glass-panel rounded-2xl p-10 text-center" style="display:none">',
'<p class="text-sm text-slate-300 mb-5">Nothing in the cart yet.</p>',
'<a href="/" class="inline-block bg-gradient-to-r from-brand-solana via-emerald-400 to-brand-cyber text-slate-950 font-extrabold px-6 py-3 rounded-xl text-sm">START A DESIGN</a>',
'</div>',
'<div id="tmSummary" class="glass-panel rounded-2xl p-5 mt-6 space-y-4" style="display:none">',
'<div class="flex items-end justify-between">',
'<span class="text-[10px] font-mono text-slate-400 uppercase">Subtotal</span>',
'<span id="tmSubtotal" class="text-2xl font-black text-white font-mono">$0.00</span>',
'</div>',
/* The shipping-and-tax sentence lived here. The button says where you are going now,
   which is the same promise in the place a person is already looking. */
'<button id="tmPayBtn" class="w-full bg-gradient-to-r from-brand-solana via-emerald-400 to-brand-cyber hover:opacity-95 text-slate-950 font-extrabold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"><i class="fa-solid fa-lock text-xs"></i><span>CONTINUE TO PAYMENT &amp; SHIPPING</span></button>',
'<a href="/" class="tm-keep block text-center text-[11px] font-mono transition-colors">KEEP CUSTOMISING</a>',
'<div id="tmCartMsg" class="text-[10px] font-mono text-slate-400 text-center" style="display:none"></div>',
'</div>',
'</main>',
'<footer class="border-t border-brand-border/60 py-6 text-center text-[10px] font-mono text-slate-500">TokenMerch \u00b7 powered by Solana and Printful</footer>'
].join('');

function renderCartPage(c) {
  var wrap = document.getElementById('tmLines');
  if (!wrap) return;
  var items = (c && c.items) || [];
  var empty = document.getElementById('tmEmpty');
  var summary = document.getElementById('tmSummary');
  if (empty) empty.style.display = items.length ? 'none' : 'block';
  if (summary) summary.style.display = items.length ? 'block' : 'none';
  var sub = document.getElementById('tmSubtotal');
  if (sub) sub.innerText = money((c && c.total_price) || 0);
  wrap.innerHTML = items.map(function (it, i) {
    var pr = it.properties || {};
    var src = thumbUrl(it);
    return '<div class="glass-panel rounded-2xl p-4 flex gap-4">' +
      '<div id="tmArt' + i + '" class="shrink-0 rounded-xl overflow-hidden flex items-center justify-center" ' +
        'style="width:96px;height:96px;background:' + (pr._hex || '#1b1b1c') + '">' +
        (src ? '<img src="' + src + '" alt="" loading="lazy" style="max-width:100%;max-height:100%;object-fit:contain">' : '') +
      '</div>' +
      '<div class="flex-1 min-w-0">' +
        '<div class="flex items-start justify-between gap-3">' +
          '<div class="min-w-0">' +
            '<div class="text-sm font-bold text-white truncate">' + escapeHtml(it.product_title || it.title || '') + '</div>' +
            '<div class="text-[11px] font-mono text-slate-400 mt-0.5">' +
              escapeHtml([it.variant_title || '', pr.Colour || ''].filter(Boolean).join(' \u00b7 ')) + '</div>' +
            '<div class="text-[11px] font-mono text-slate-500">' + escapeHtml(pr.Placement || '') + '</div>' +
            '<div class="text-[10px] font-mono text-slate-500 truncate mt-1">' + escapeHtml(pr.Token || '') + '</div>' +
          '</div>' +
          '<button class="tm-rm text-slate-500 hover:text-white shrink-0" data-key="' + it.key + '" title="Remove">\u00d7</button>' +
        '</div>' +
        '<div class="flex items-center justify-between mt-3">' +
          '<div class="flex items-center gap-1.5">' +
            '<button class="tm-qty" data-key="' + it.key + '" data-q="' + (it.quantity - 1) + '" aria-label="One fewer">\u2212</button>' +
            '<span class="text-xs font-mono text-white text-center" style="width:22px">' + it.quantity + '</span>' +
            '<button class="tm-qty" data-key="' + it.key + '" data-q="' + (it.quantity + 1) + '" aria-label="One more">+</button>' +
            '<span class="text-[10px] font-mono text-slate-500 ml-2">' + money(it.price) + ' each</span>' +
          '</div>' +
          '<span class="text-sm font-mono font-bold text-white">' + money(it.line_price) + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
  items.forEach(function (it, i) { lineArt(it, document.getElementById('tmArt' + i)); });
}

/* The cart shows the GARMENT, not the print area on its own -- the print file dropped into the
   template's print rectangle and the ghost laid over it, which is the same three steps the
   customiser's preview takes. Everything it needs is already on the line: the Printful product
   and variant, the placement, and the colour.

   Products with no template -- the mug, the poster, the stickers -- keep the flat artwork that
   is already in the box, because for a poster or a sheet of stickers that IS the product. */
function lineArt(it, box) {
  if (!box) return;
  var pr = it.properties || {};
  var P = productById(pr._slot);
  var src = thumbUrl(it);
  if (!src || !P || P.noTpl || !pr._printful_product || !pr._printful_variant) return;
  getJson(API + '/api/template?product=' + encodeURIComponent(pr._printful_product) +
    '&variant=' + encodeURIComponent(pr._printful_variant) +
    '&placement=' + encodeURIComponent(pr._placement || 'front')).then(function (t) {
    if (!t || !t.image_url) return;
    var tpl = new Image(), art = new Image(), left = 2;
    function draw() {
      if (--left) return;
      var C = 192, c = document.createElement('canvas');
      c.width = C; c.height = C;
      c.style.width = '100%'; c.style.height = '100%';
      var g = c.getContext('2d'), k = C / t.template_width;
      g.fillStyle = pr._hex || '#1b1b1c';
      g.fillRect(0, 0, C, C);
      g.drawImage(art, t.print_area_left * k, t.print_area_top * k,
        t.print_area_width * k, t.print_area_height * k);
      g.drawImage(tpl, 0, 0, C, C);
      box.innerHTML = '';
      box.appendChild(c);
    }
    tpl.onload = draw; art.onload = draw;
    tpl.onerror = function () { left = 99; }; art.onerror = function () { left = 99; };
    tpl.src = t.image_url;
    art.src = src;
  }).catch(function () { /* the flat artwork already in the box stays */ });
}

function startCartPage() {
  /* Horizon gives a page its own title and a padded, light panel to sit in. Here the panel
     IS the page, so the chrome is removed rather than decorated around. */
  var root = document.getElementById('tokenmerch-root');
  var h1 = document.querySelector('#MainContent h1');
  if (h1 && !root.contains(h1)) h1.style.display = 'none';
  var sec = document.querySelector('#MainContent .section');
  if (sec) { sec.style.background = 'transparent'; sec.style.padding = '0'; sec.style.maxWidth = 'none'; }
  document.getElementById('tmLines').addEventListener('click', cartClick);
  document.getElementById('tmPayBtn').addEventListener('click', function () {
    window.location.href = '/checkout';
  });
  /* Same two steps as the storefront: draw from the page's own copy of the cart if
     Liquid left one, then confirm over the network. This page is nothing BUT the cart,
     so the round trip is the whole wait here. */
  seedCart();
  refreshCart();
}

/* Quantity and removal are cart operations, which is exactly why they live here: Shopify's
   checkout renders the quantity as a number and offers no way to change it. The line KEY is
   used rather than the variant id, because two lines can share a variant and differ only in
   their design. */
function cartClick(e) {
  var q = e.target.closest('.tm-qty'), r = e.target.closest('.tm-rm');
  if (q) changeLine(q.getAttribute('data-key'), parseInt(q.getAttribute('data-q'), 10));
  else if (r) changeLine(r.getAttribute('data-key'), 0);
}

function changeLine(key, qty) {
  if (!onShopify() || !key) return;
  cartMsg('');
  fetch('/cart/change.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ id: key, quantity: Math.max(0, qty) })
  }).then(function (r) { return r.json(); })
    .then(function (c) {
      if (c && c.status && c.status !== 200) throw new Error(c.description || c.message || 'Shopify said no');
      applyCart(c);
    })
    .catch(function (e) { cartMsg(e.message || 'Could not update the cart.'); refreshCart(); });
}

function loadVariants(p, cb) {
  var h = shopHandle(p);
  if (shopVariants[h] !== undefined) { cb(shopVariants[h]); return; }
  getJson('/products/' + h + '.js').then(function (d) {
    var m = {}, pz = { byKey: {}, min: null };
    (d.variants || []).forEach(function (v) {
      /* option2 is the Print option where there is one; absent, every variant is a
         front-only one, which is what the FRONT fallbacks then find. */
      var k = sizeKey(v.option1 || v.title) +
              (/back/i.test(String(v.option2 || '')) ? '|BACK' : '|FRONT');
      m[k] = v.id;
      var c = +v.price;
      if (c > 0) {
        pz.byKey[k] = c;
        if (pz.min === null || c < pz.min) pz.min = c;
      }
    });
    shopVariants[h] = m;
    shopPrices[h] = pz;
    cb(m);
  }).catch(function () { shopVariants[h] = null; shopPrices[h] = null; cb(null); });
}

/* Same three shapes as priceCents: the exact size+side variant, else the front-only one
   for a product with no Print option, else the single variant of a product with neither. */
function variantFor(m, p) {
  if (!m) return 0;
  var hit = m[varKey(p, size)];
  if (hit) return hit;
  var front = m[sizeKey(size) + '|FRONT'];
  if (front) return front;
  var keys = Object.keys(m);
  return keys.length === 1 ? m[keys[0]] : 0;
}

function shortCa(ca) {
  var t = String(ca || '');
  return t.length > 12 ? t.slice(0, 4) + '…' + t.slice(-4) : t;
}

function styleLabel(p, v) {
  var lbl = (p.styleLabels || {})[v];
  if (lbl) return lbl;
  for (var i = 0; i < STYLE_OPTS.length; i++) if (STYLE_OPTS[i][0] === v) return STYLE_OPTS[i][1];
  return v;
}

function cartProps(p) {
  var props = {
    'Token': (token.ticker ? '$' + cleanTicker(token.ticker) + '  ' : '') + shortCa(token.ca),
    'Placement': styleLabel(p, style),
    'Colour': (colorName && colorName !== 'Default') ? colorName : (p.color ? 'White' : '')
  };
  props['_ca'] = token.ca || '';
  props['_slot'] = p.id;
  props['_size'] = size || '';
  props['_printful_product'] = String(p.pid);
  props['_printful_variant'] = String(curVariant || p.vid);
  props['_placement'] = (printFor(p) || {}).placement || '';
  props['_hex'] = substrateHex();
  props['_print_file'] = printUrl(p, 'front');
  if (twoSided() && p.backPrint) props['_print_file_back'] = printUrl(p, 'back');
  props['_design'] = JSON.stringify(printParams(p, 'front'));
  return props;
}

function addToCart() {
  var p = productById(product);
  var btn = document.getElementById('tmAddBtn');
  var lbl = document.getElementById('tmAddLabel');
  if (!onShopify()) { cartMsg('The cart only works on the shop itself, not this preview.'); return; }
  if (!token.ca) { cartMsg('Paste a contract address first.'); return; }
  cartMsg('');
  loadVariants(p, function (m) {
    var vid = variantFor(m, p);
    if (!vid) {
      cartMsg('“' + p.label + '” is not set up in Shopify yet, so it cannot be added.');
      return;
    }
    addBusy = true;
    if (btn) btn.disabled = true;
    if (lbl) lbl.innerText = 'ADDING…';
    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ items: [{ id: vid, quantity: 1, properties: cartProps(p) }] })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.status && d.status !== 200) throw new Error(d.description || d.message || 'Shopify said no');
      if (lbl) lbl.innerText = 'ADDED';
      setTimeout(function () { addBusy = false; paintAddGate(); }, 1400);
      refreshCart();
    }).catch(function (e) {
      addBusy = false;
      if (lbl) lbl.innerText = 'ADD TO CART';
      cartMsg(e.message || 'Could not add that to the cart.');
    }).then(function () { if (btn) btn.disabled = false; paintAddGate(); });
  });
}

/* ---------------- price chart ----------------
   Candles come from GeckoTerminal's public API: no key, no account and
   no cost. The pool address is the one DexScreener already gave us, so
   finding the pool costs no extra request. One ~3 KB JSON per refresh.

   The buttons are candle sizes, finest first, the way DexScreener's are.
   24 hours is the longest view, so 1-hour candles across a day IS the
   24H view. If the chosen size has no history yet, which is normal for a
   token minted minutes ago, loadChart steps down to the next finer size
   until something draws, so the chart always populates. */

var RANGES = [
  { key: 'm1', label: '1M', path: 'minute', aggregate: 1, limit: 60 },
  { key: 'm5', label: '5M', path: 'minute', aggregate: 5, limit: 60 },
  { key: 'm15', label: '15M', path: 'minute', aggregate: 15, limit: 60 },
  { key: 'h1', label: '24H', path: 'hour', aggregate: 1, limit: 24 }
];

function rangeIndex(key) {
  for (var i = 0; i < RANGES.length; i++) if (RANGES[i].key === key) return i;
  return RANGES.length - 1;
}

function chartMsg(text) {
  var el = document.getElementById('tmChartMsg');
  if (el) el.innerText = text || '';
}

function paintRangeButtons() {
  var wrap = document.getElementById('tmRanges');
  if (!wrap) return;
  var active = chartShown || chartRange;
  wrap.innerHTML = RANGES.map(function (r) {
    var on = r.key === active;
    return '<button data-range="' + r.key + '" class="tm-range text-[10px] font-mono px-1.5 py-0.5 rounded border transition-all ' +
      (on ? 'border-brand-accent bg-brand-accent/20 text-white'
          : 'border-brand-border text-slate-400 hover:text-white') +
      '">' + r.label + '</button>';
  }).join('');
}

/* The canvas bitmap is sized from its box every draw, so the chart can
   change height (96 px on phones, 200 px from large up) without the
   picture stretching, and stays sharp on high-density screens. */
function fitCanvas(c) {
  var box = c.parentElement.getBoundingClientRect();
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var w = Math.max(240, Math.round(box.width * dpr));
  var h = Math.max(80, Math.round(box.height * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return dpr;
}

var TICK_SECONDS = [60, 300, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400];

function hhmm(ts) {
  var d = new Date(ts * 1000);
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
}

/* a round step (1, 2, 2.5 or 5 x 10^n) near range/target, so the price
   gridlines land on numbers a person would actually choose */
function niceStep(range, target) {
  var raw = range / Math.max(1, target);
  if (!(raw > 0) || !isFinite(raw)) return 1;
  var mag = Math.pow(10, Math.floor(Math.log10(raw)));
  var n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}

function axisPrice(v, step) {
  if (chartSupply()) {
    var u = v >= 1e9 ? [1e9, 'B'] : v >= 1e6 ? [1e6, 'M'] : v >= 1e3 ? [1e3, 'K'] : [1, ''];
    var s = step / u[0];
    return (v / u[0]).toFixed(s >= 1 ? 0 : s >= 0.1 ? 1 : 2) + u[1];
  }
  var d = Math.max(0, Math.min(12, -Math.floor(Math.log10(step))));
  return v.toFixed(d);
}

function drawChart() {
  var c = document.getElementById('tmChart');
  if (!c) return;
  var S = fitCanvas(c);                 /* S: CSS px -> canvas px */
  var g = c.getContext('2d');
  var W = c.width, H = c.height, i;
  g.clearRect(0, 0, W, H);
  var rows = chartData;
  if (!rows || !rows.length) return;

  var last = rows[rows.length - 1];
  var lo = Infinity, hi = -Infinity, vmax = 0;
  for (i = 0; i < rows.length; i++) {
    if (rows[i].l < lo) lo = rows[i].l;
    if (rows[i].h > hi) hi = rows[i].h;
    if (rows[i].v > vmax) vmax = rows[i].v;
  }
  var flat = (hi === lo);
  if (flat) { hi = lo * 1.0005 || 1; lo = lo * 0.9995; }

  var roomy = H >= 150 * S;             /* volume and the time axis need height */
  var AXIS = '500 ' + (10 * S) + 'px "JetBrains Mono", monospace';
  var TAGF = '500 ' + (11 * S) + 'px "JetBrains Mono", monospace';

  /* the price axis is only as wide as the digits need: a sub-cent
     memecoin writes out far more of them than a dollar token */
  var step = niceStep(hi - lo, Math.max(2, Math.round(H / (46 * S))));
  g.font = TAGF;
  var tagTxt = fmtChartVal(last.c);
  var tagW = g.measureText(tagTxt).width + 10 * S;
  g.font = AXIS;
  var gridW = Math.max(g.measureText(axisPrice(hi, step)).width,
                       g.measureText(axisPrice(lo, step)).width);

  var padT = 10 * S, padL = 4 * S, padB = 6 * S;
  var padR = Math.max(tagW + 6 * S, gridW + 12 * S);
  var axisH = roomy ? 15 * S : 0;
  var plotW = W - padL - padR;
  var volH = roomy ? (H - padT - padB - axisH) * 0.20 : 0;
  var gap = volH ? 5 * S : 0;
  var plotH = H - padT - padB - axisH - volH - gap;
  var volBase = padT + plotH + gap + volH;
  var Y = function (v) { return padT + plotH * (1 - (v - lo) / (hi - lo)); };

  var cw = plotW / rows.length;
  var bodyW = Math.max(1 * S, Math.min(cw * 0.66, 12 * S));
  var wick = Math.max(1, Math.min(cw * 0.14, 1.6 * S));
  var GRID = 'rgba(148,163,184,0.17)';

  var hoverI = -1;
  if (chartHoverX >= 0) {
    var hx = chartHoverX * W;
    if (hx >= padL && hx <= padL + plotW) {
      hoverI = Math.floor((hx - padL) / cw);
      if (hoverI < 0) hoverI = 0;
      if (hoverI > rows.length - 1) hoverI = rows.length - 1;
    }
  }

  /* horizontal gridlines, labels drawn later so the tag can mask them */
  var marks = [];
  g.lineWidth = 1;
  g.strokeStyle = GRID;
  for (var v = Math.ceil(lo / step) * step; v <= hi + step * 0.001; v += step) {
    var gy = Y(v);
    if (gy < padT - 1 || gy > padT + plotH + 1) continue;
    g.beginPath();
    g.moveTo(padL, gy);
    g.lineTo(padL + plotW, gy);
    g.stroke();
    marks.push({ y: gy, text: axisPrice(v, step) });
  }

  /* vertical gridlines on round clock times, with the times underneath */
  if (roomy && rows.length > 1) {
    var tz = new Date().getTimezoneOffset() * 60;
    var span = Math.max(1, last.t - rows[0].t);
    var maxLabels = Math.max(2, Math.floor(plotW / (76 * S)));
    var tick = TICK_SECONDS[TICK_SECONDS.length - 1];
    for (i = 0; i < TICK_SECONDS.length; i++) {
      if (span / TICK_SECONDS[i] <= maxLabels) { tick = TICK_SECONDS[i]; break; }
    }
    g.font = AXIS;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    for (i = 1; i < rows.length; i++) {
      if (Math.floor((rows[i - 1].t - tz) / tick) === Math.floor((rows[i].t - tz) / tick)) continue;
      var gx = padL + cw * (i + 0.5);
      if (gx < padL + 16 * S || gx > padL + plotW - 16 * S) continue;
      g.strokeStyle = GRID;
      g.beginPath();
      g.moveTo(gx, padT);
      g.lineTo(gx, volBase);
      g.stroke();
      g.fillStyle = 'rgba(148,163,184,0.6)';
      g.fillText(hhmm(rows[i].t), gx, H - axisH + 2 * S);
    }
  }

  /* volume */
  if (volH && vmax > 0) {
    g.globalAlpha = 0.3;
    for (i = 0; i < rows.length; i++) {
      var rv = rows[i];
      g.fillStyle = (rv.c >= rv.o) ? '#14F195' : '#FB7185';
      var vh = Math.max(1, (rv.v / vmax) * volH);
      g.fillRect(padL + cw * (i + 0.5) - bodyW / 2, volBase - vh, bodyW, vh);
    }
    g.globalAlpha = 1;
  }

  /* candles */
  for (i = 0; i < rows.length; i++) {
    var r = rows[i];
    var x = padL + cw * (i + 0.5);
    var col = (r.c >= r.o) ? '#14F195' : '#FB7185';
    g.strokeStyle = col;
    g.fillStyle = col;
    g.lineWidth = wick;
    g.beginPath();
    g.moveTo(x, Y(r.h));
    g.lineTo(x, Y(r.l));
    g.stroke();
    var yo = Y(r.o), yc = Y(r.c);
    g.fillRect(x - bodyW / 2, Math.min(yo, yc), bodyW, Math.max(Math.abs(yc - yo), 1 * S));
  }

  /* last price: a dashed line across and a tag on the axis */
  var lastCol = (last.c >= last.o) ? '#14F195' : '#FB7185';
  var ly = Y(last.c);
  g.save();
  g.strokeStyle = lastCol;
  g.globalAlpha = 0.45;
  g.lineWidth = 1 * S;
  g.setLineDash([4 * S, 4 * S]);
  g.beginPath();
  g.moveTo(padL, ly);
  g.lineTo(padL + plotW, ly);
  g.stroke();
  g.restore();

  var tagH = 15 * S;
  var tagY = Math.max(tagH / 2 + 1, Math.min(padT + plotH - tagH / 2, ly));

  /* price labels, skipping any the tag sits on */
  g.font = AXIS;
  g.fillStyle = 'rgba(148,163,184,0.62)';
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (i = 0; i < marks.length; i++) {
    if (Math.abs(marks[i].y - tagY) < tagH * 0.95) continue;
    g.fillText(marks[i].text, W - 5 * S, marks[i].y);
  }

  g.fillStyle = lastCol;
  g.beginPath();
  g.roundRect(W - tagW - 2 * S, tagY - tagH / 2, tagW, tagH, 3 * S);
  g.fill();
  g.font = TAGF;
  g.fillStyle = '#0d0f17';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(tagTxt, W - tagW / 2 - 2 * S, tagY);

  /* crosshair and the hovered candle's numbers */
  if (hoverI >= 0) {
    var hr = rows[hoverI];
    var hxp = padL + cw * (hoverI + 0.5);
    g.save();
    g.strokeStyle = 'rgba(226,232,240,0.32)';
    g.lineWidth = 1 * S;
    g.setLineDash([3 * S, 3 * S]);
    g.beginPath();
    g.moveTo(hxp, padT);
    g.lineTo(hxp, volBase);
    g.stroke();
    g.restore();

    g.font = AXIS;
    var lines = [hhmm(hr.t), 'O ' + fmtChartVal(hr.o), 'H ' + fmtChartVal(hr.h),
                 'L ' + fmtChartVal(hr.l), 'C ' + fmtChartVal(hr.c)];
    var bw = 0;
    for (i = 0; i < lines.length; i++) bw = Math.max(bw, g.measureText(lines[i]).width);
    bw += 12 * S;
    var lh = 12 * S, bh = lines.length * lh + 8 * S;
    var bx = (hxp > W / 2) ? hxp - bw - 8 * S : hxp + 8 * S;
    bx = Math.max(2 * S, Math.min(W - bw - 2 * S, bx));
    var by = Math.min(padT + 2 * S, H - bh - 2 * S);
    g.fillStyle = 'rgba(13,15,23,0.93)';
    g.strokeStyle = 'rgba(148,163,184,0.25)';
    g.lineWidth = 1 * S;
    g.beginPath();
    g.roundRect(bx, by, bw, bh, 4 * S);
    g.fill();
    g.stroke();
    g.textAlign = 'left';
    g.textBaseline = 'top';
    for (i = 0; i < lines.length; i++) {
      g.fillStyle = i === 0 ? 'rgba(148,163,184,0.75)' : '#E2E8F0';
      g.fillText(lines[i], bx + 6 * S, by + 4 * S + i * lh);
    }
  }
}

/* Everything the chart draws comes through here, so this is the one place the price
   series becomes a market-cap series. Volume is already in dollars and is left alone.

   Worth being clear about what this does and does not fix: supply is a constant, so
   every candle moves by the same factor and the SHAPE of the chart is identical. This
   is a readability change -- $541K instead of 0.0005572 -- not a data-quality one. */
function chartSupply() { return token.supply > 0 ? token.supply : 0; }

function toCandles(list) {
  var k = chartSupply() || 1;
  return list.slice().reverse().map(function (row) {
    return { t: row[0], o: row[1] * k, h: row[2] * k, l: row[3] * k, c: row[4] * k, v: row[5] };
  });
}

/* $541K rather than $540,703: nobody in this market quotes a market cap to the dollar,
   and the axis has about forty pixels to say it in. */
function fmtCap(v) {
  if (!isFinite(v) || v <= 0) return '-';
  if (v >= 1e9) return '$' + (v / 1e9).toFixed(2) + 'B';
  if (v >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M';
  if (v >= 1e3) return '$' + (v / 1e3).toFixed(1) + 'K';
  return '$' + v.toFixed(0);
}

function fmtChartVal(v) { return chartSupply() ? fmtCap(v) : fmtPrice(v); }

function showCandles(key, rows) {
  chartShown = key;
  chartData = rows;
  var lab = document.getElementById('tmChartLabel');
  if (lab) lab.innerText = chartSupply() ? 'Market cap' : 'Price chart';
  chartMsg('');
  paintRangeButtons();
  drawChart();
}

/* Which pool the chart is currently asking about: index into token.pools, advanced
   when a pool turns out to have no candles. */
var poolIdx = 0, poolIdxCa = '';
function chartPool() {
  var ps = token.pools || [];
  return ps[poolIdx] || token.pair || '';
}

function loadChart(stepKey) {
  var key = stepKey || chartRange;
  if (!stepKey) {
    chartData = null;
    chartShown = null;
    /* only rewind on a NEW token: the 30 s refresh calls through here too, and
       re-walking past a dead pool every cycle just spends rate limit */
    if (poolIdxCa !== token.ca) { poolIdx = 0; poolIdxCa = token.ca; }
    drawChart();
    paintRangeButtons();
    if (!token.pair) { chartMsg('No pool for this token yet'); return; }
    chartMsg('Loading chart...');
  }
  var pool = chartPool();
  if (!pool) return;
  var r = RANGES[rangeIndex(key)];
  var ck = pool + '|' + r.key;

  /* GeckoTerminal edge-caches these for 30 s, so re-asking inside that
     window only spends rate limit. Toggling between sizes is free. */
  var hit = chartCache[ck];
  if (hit && Date.now() - hit.t < CHART_TTL) { showCandles(r.key, hit.rows); return; }
  /* still inside a back-off: asking again only deepens it */
  if (Date.now() < chartBlockedUntil) {
    if (!chartData) chartMsg('Chart busy, one moment');
    return;
  }
  if (chartPending[ck]) return;                 /* already asking for this one */
  chartPending[ck] = true;

  var url = 'https://api.geckoterminal.com/api/v2/networks/solana/pools/' + pool +
    '/ohlcv/' + r.path + '?aggregate=' + r.aggregate + '&limit=' + r.limit + '&currency=usd';
  var want = pool + '|' + chartRange;
  getJson(url).then(function (d) {
    delete chartPending[ck];
    if (want !== chartPool() + '|' + chartRange) return;   /* a newer request won */
    var list = (d && d.data && d.data.attributes && d.data.attributes.ohlcv_list) || [];
    if (list.length < 2) {
      var i = rangeIndex(key);
      if (i > 0) { loadChart(RANGES[i - 1].key); return; }  /* step to a finer candle */
      if (list.length === 1) { showCandles(r.key, toCandles(list)); return; }
      /* this pool has nothing at any candle size -- try the next one down the list */
      if (poolIdx + 1 < (token.pools || []).length) {
        poolIdx++;
        loadChart(chartRange);
        return;
      }
      /* Out of pools. "No trades yet" is only true if nobody is trading it: a pool
         quoted in something exotic (ZILLIONS/ZEC, say) can carry real volume that
         GeckoTerminal has simply never indexed, and telling that owner their token is
         dead is worse than admitting the chart is missing. */
      chartMsg(token.vol24 > 0 ? 'Chart unavailable for this pool' : 'No trades yet');
      return;
    }
    var rows = toCandles(list);
    chartCache[ck] = { t: Date.now(), rows: rows };
    showCandles(r.key, rows);
  }).catch(function (e) {
    delete chartPending[ck];
    if (chartThrottled(e)) {
      /* Rate limited, or blocked in a way that looks like it. Stepping to a finer
         candle or on to the next pool would only spend more calls, so stop and sit
         out the cool-down. */
      chartBlockedUntil = Date.now() + CHART_COOLDOWN;
      if (!chartData) chartMsg('Chart busy, one moment');
      return;
    }
    var i = rangeIndex(key);
    if (i > 0) { loadChart(RANGES[i - 1].key); return; }   /* a hiccup: try a finer one */
    console.warn('Chart unavailable:', e.message);
    chartMsg('Chart unavailable');
  });
}

/* ---------------- the live tick ----------------
   GeckoTerminal is the candle source and it edge-caches for 30 s, so the candles
   themselves cannot be fresher than that however often we ask. The CURRENT price can:
   Jupiter answers in about 150 ms, keyless, from the same host the token lookup already
   uses. So the candles come on the slow loop and this moves the newest one between
   them, which is the part a person is actually watching.

   Keyless Jupiter is 30 requests a minute. Every 5 s spends 12 of them, and the budget
   is per visitor rather than per store because the call leaves their browser, not ours.
   That is the whole reason this works: an API key would turn thousands of independent
   per-visitor allowances into one shared account quota, and put the key in a file
   anybody can read. More traffic makes a keyless client-side feed safer, not riskier.

   Measured against the same token at the same moment: Jupiter 0.00072234, GeckoTerminal's
   latest close 0.00071542 -- under 1% apart, so the live value sits on the candles
   rather than stepping off them. */
var LIVE_MS = 5000, liveTimer = null, liveBlockedUntil = 0;

function startLiveTick() {
  if (liveTimer) clearInterval(liveTimer);
  liveTimer = setInterval(liveTick, LIVE_MS);
}

function liveTick() {
  if (document.hidden || !token.ca || !chartData || !chartData.length) return;
  if (Date.now() < liveBlockedUntil) return;
  var ca = token.ca;
  getJson('https://lite-api.jup.ag/price/v3?ids=' + encodeURIComponent(ca)).then(function (d) {
    var row = d && d[ca];
    var px = row && +row.usdPrice;
    /* token.ca is re-checked because a customer can paste a new address mid-flight */
    if (!(px > 0) || ca !== token.ca) return;
    applyLivePrice(px * (chartSupply() || 1));
  }).catch(function (e) {
    /* A rate limit here must not take the chart with it: the candles are a different
       host on a different budget, so this just sits out a minute. */
    if (chartThrottled(e)) liveBlockedUntil = Date.now() + 60000;
  });
}

/* Only the newest candle is still open, so it is the only one that may move. The guard
   is against a decimals glitch rather than volatility -- these tokens really do move
   60% in a candle, and clamping that would be lying about the chart. */
function applyLivePrice(v) {
  if (!chartData || !chartData.length || !(v > 0)) return;
  var last = chartData[chartData.length - 1];
  if (!last || v === last.c) return;
  if (v > last.c * 10 || v < last.c / 10) return;
  last.c = v;
  if (v > last.h) last.h = v;
  if (v < last.l) last.l = v;
  drawChart();
}

function startChartPolling() {
  if (chartTimer) clearInterval(chartTimer);
  /* 30 s, which is the floor worth asking for: GeckoTerminal edge-caches on-chain data
     for 30 s, so polling faster returns the same candles. One visitor's chart costs
     about two calls a minute against a public limit of 30 per minute, and the calls go
     straight from their browser rather than from us, so the budget is per visitor
     rather than shared across the store. */
  chartTimer = setInterval(function () {
    if (!document.hidden && token.pair) loadChart();
  }, 30000);
}

/* ---------------- Printful garment template ---------------- */

/* Templates are per product AND per side. Note the mockup generator has no DTF
   templates: asking for back_dtf silently returns the front one, so the preview
   always asks for the plain placement and the technique only affects the order. */
/* Which Printful placement this view needs. Normally the side -- front or back -- but a
   product whose placements are a property of the STYLE rather than the side (the joggers:
   left leg and right leg are two templates of the same flat photo) names them itself. */
function tplSide(p, side) {
  if (p && p.placementByStyle && p.placementByStyle[style]) return p.placementByStyle[style];
  return side === 'back' ? 'back' : 'front';
}

/* A ghost template is one file for every colour, so the product and the placement name it.
   A photo template is a different file per colour, so the swatch is part of the key. */
function tplKey(p, side) {
  return p.id + '|' + tplSide(p, side) + (p.tplByColor ? '|' + (colorName || '') : '');
}

function tplGet(side) {
  return tplCache[tplKey(productById(product), side)] || null;
}

/* A product whose flat laydown we made ourselves (the joggers; see pants/blanks.js) has no
   Printful template to fetch. The photo and the print rectangle come out of that file, which
   is pulled in the first time the product is opened, and a template object is built from them
   in the shape the renderer already expects. */
var blanksPending = false;
function loadBlankTemplate(p, pl, key) {
  var cfg = p.blankTpl;
  var set = window[cfg.global];
  if (!set) {
    if (!blanksPending) {
      blanksPending = true;
      var sc = document.createElement('script');
      sc.src = API + cfg.js;
      sc.onload = function () { blanksPending = false; render(); };
      sc.onerror = function () { blanksPending = false; tplFailed[key] = true; render(); };
      document.head.appendChild(sc);
    }
    return;   /* the onload calls render(), which comes straight back here */
  }
  var src = set.img[slugify(colorName)];
  var r = set.rect[pl];
  if (!src || !r) { tplFailed[key] = true; return; }
  tplPending[key] = true;
  var img = new Image();
  img.onload = function () {
    tplPending[key] = false;
    tplCache[key] = { img: img, t: {
      image_url: src, background_color: null,
      template_width: set.size, template_height: set.size,
      print_area_left: r[0], print_area_top: r[1],
      print_area_width: r[2], print_area_height: r[3]
    } };
    if (product === p.id) render();
  };
  img.onerror = function () { tplPending[key] = false; tplFailed[key] = true; render(); };
  img.src = src;
}

function loadTemplate(id, side) {
  var p = productById(id || product);
  var pl = tplSide(p, side);
  var key = tplKey(p, side);
  /* Printful only returns a real product photo for the DTG garments; the mug and any
     all-over product come back as flat pattern guides, so those use the drawn one. */
  if (p.noTpl) return;
  /* A per-colour photo template has to be asked for by the variant the customer is
     actually looking at. `curVariant` is not it: the colour list arrives over the network
     after the product switch, so for the first frames it still holds the PREVIOUS
     product's variant -- which is how a black jogger came back as the navy photograph.
     Resolve it from the loaded palette instead, and if that has not arrived yet, do
     nothing: applyPalette() ends in render(), which calls straight back here. */
  var vid = p.vid;
  if (p.tplByColor) {
    if (p.id !== product || !palettes[p.id]) return;
    var ce = colorEntry();
    vid = (ce && (ce.ids[size] || ce.ids[Object.keys(ce.ids)[0]])) || p.vid;
  }
  if (tplCache[key]) { if (product === p.id) render(); return; }
  /* render() calls this whenever the template is missing, and the spinner keeps rendering,
     so without this guard one product switch fires a burst of identical requests. */
  if (tplPending[key]) return;
  if (p.blankTpl) { loadBlankTemplate(p, pl, key); return; }
  tplPending[key] = true;
  function give_up(why) {
    tplPending[key] = false;
    tplFailed[key] = true;           /* stops the spinner; render() falls back to the drawn garment */
    console.warn('No Printful template for ' + key + ', using the drawn fallback:', why);
    if (product === p.id) render();
  }
  getJson(API + '/api/template?product=' + p.pid + '&variant=' + vid + '&placement=' + pl).then(function (t) {
    if (!t || !t.image_url) throw new Error((t && t.error) || 'no template');
    var img = new Image();
    img.onload = function () {
      tplPending[key] = false;
      tplCache[key] = { t: t, img: img };
      if (product === p.id) render();
    };
    img.onerror = function () { give_up('image failed to load'); };
    img.src = t.image_url;
  }).catch(function (e) { give_up(e.message); });
}

/* ---------------- boot ---------------- */

function start() {
  var root = document.getElementById('tokenmerch-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'tokenmerch-root';
    document.body.appendChild(root);
  }
  root.className = 'min-h-screen flex flex-col justify-between selection:bg-brand-accent selection:text-white';
  if (revealed) root.classList.add('tm-ready');
  if (onCartPage()) { root.innerHTML = CART_MARKUP; startCartPage(); return; }
  root.innerHTML = MARKUP;
  canvas = document.getElementById('mockupCanvas');
  ctx = canvas.getContext('2d');
  buildControls();
  loadTemplate(product, 'front');
  /* No demo token. The page opens on its empty state -- the crate in the token slot
     and "awaiting ca" beside it -- so the one thing a visitor is meant to do is the
     only thing on offer. It also means a cold page load no longer spends a screening
     call on a token nobody asked for. */
  paintTokenSlot('idle');
  startChartPolling();
  startLiveTick();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
}

/* ---------------- first paint ----------------
   The markup is 223 Tailwind utility attributes and it goes into the page the moment
   app.js finishes, at about 570 ms. cdn.tailwindcss.com does not answer until about
   1040 ms and then still has to compile; Font Awesome and the web fonts land around
   900 ms. So for roughly half a second the entire page sat on screen with none of its
   styling: stacked text, unsized images, square icons where the glyphs should be.

   The root is therefore held at opacity 0 until the CSS that gives it meaning exists,
   which leaves the dark background and nothing else -- which is what was asked for.
   REVEAL_MAX is the backstop: if a CDN never answers, an ugly page is still better
   than a blank one, so the content appears regardless. */
var REVEAL_MAX = 2600;   /* ms, absolute longest the page may stay blank */
var FONT_GRACE = 700;    /* ms, how long fonts may hold a page that is otherwise ready */
var revealed = false;

function reveal() {
  if (revealed) return;
  revealed = true;
  var root = document.getElementById('tokenmerch-root');
  if (root) root.classList.add('tm-ready');
}

/* Tailwind is in. Give the web fonts a moment so the type does not reflow in front of
   the customer, but never let them hold the page on their own. */
function revealWhenDressed() {
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(reveal);
    setTimeout(reveal, FONT_GRACE);
  } else {
    reveal();
  }
}

function boot() {
  addHead();
  addTailwind(revealWhenDressed);
  start();
  setTimeout(reveal, REVEAL_MAX);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

})();
