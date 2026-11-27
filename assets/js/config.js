/* ============================================================
   config.js — semua pengaturan website di satu tempat:
   jumlah partikel tiap layar, warna tiap figur, kecepatan
   morph, dan ukuran titik. Ubah angka di sini saja.
   ============================================================ */
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* visibleRect: the VISIBLE box of a photo element, as
   opposed to its raw getBoundingClientRect. Photo imgs
   are zoomed with CSS transforms (the work photo and
   the biodata band at a static scale(1.14), the hobby
   photos with the kenburns scale/translate animation),
   so an img's own rect swells well past the photo the
   reader actually sees, and a particle frame measured
   from it floated tens of pixels off the photo edge.
   The visible box is the clipping figure's own box:
   for a figure with a caption under the photo (the
   work photo) it is the figure's top portion, as tall
   as the img's layout height; for a captionless figure
   (the hobby photos) the figure box IS the photo box.
   Non-img elements (the sticker's .frame, the biodata
   band figure itself) already measure correctly and
   are returned as they are. Every frame measurement
   in the engine goes through this helper, so every
   ring hugs its photo at the planned ~5px. */
function visibleRect(el){
  var r = el.getBoundingClientRect();
  var out = {left:r.left, top:r.top, width:r.width, height:r.height, right:r.right, bottom:r.bottom};
  if (!el || el.tagName !== "IMG") return out;
  var fig = el.closest ? el.closest("figure") : null;
  if (fig){
    var fr = fig.getBoundingClientRect();
    if (fig.querySelector("figcaption")){
      var ih = el.offsetHeight || fr.height;
      return {left:fr.left, top:fr.top, width:fr.width, height:ih, right:fr.left + fr.width, bottom:fr.top + ih};
    }
    return {left:fr.left, top:fr.top, width:fr.width, height:fr.height, right:fr.right, bottom:fr.bottom};
  }
  var w = el.offsetWidth || r.width, h = el.offsetHeight || r.height;
  var cx = r.left + r.width/2, cy = r.top + r.height/2;
  return {left:cx - w/2, top:cy - h/2, width:w, height:h, right:cx + w/2, bottom:cy + h/2};
}

/* Adaptive pool size: there is no fixed particle count.
   Each figure declares how many dots it needs to read
   clearly (FIG_NEED, desktop values): the wireframe globe
   is the densest, the network and the trail
   ridge are medium-dense, the mesh, the identity card, the cup and the summit
   need fewer, the orb fewer still, and the three code
   brackets are simple strokes that need only a few. The
   photo frames add their own need on top, measured from
   the real photo perimeters. setShape recomputes COUNT
   for every screen, so a screen can end up well above or
   well below 750 depending on what it shows. */
var FIG_NEED = {globe:700, orb:420, mesh:640, bookopen:640, idcard:330, network:1120, cup:560, trail:240, peak:240, code:300, mountain:480};
/* trail (Lari): the figure IS one single switchback
   trail built from particles (see shapeTrail) — 240
   dots for the one thin climbing path and its summit
   flag, plus the frame dots for the two run photos on
   top. The count dropped from 560 (?v=50): the S-trail
   was sampled at ~4px spacing, a dense band, and now
   reads as one thin line at the </> spacing (~18px) */
/* peak (Hiking): 240, down from 500 (?v=50): the snow
   caps and rock faces were filled patches at ~5px
   spacing, a dense band, and now read as sparse
   patches at the </> spacing; the skyline keeps the
   larger share */
/* mesh (Tentang, legacy flat mesh): 640, down from 820
   (?v=50): a quarter of its dots used to settle into
   the node discs as clumps; the settle share is cut
   to 8% below, so the strands read as thin lines */
/* cup (Kopi): 560, down from 660 (?v=50): a modest
   thinning of the body surface so it reads as a faint
   dotted volume at the </> spacing, never a band */
var COUNT = 750;
/* HARD CAPS, so no screen can get heavy: the reader asked
   for the Pekerjaan cluster stretched tall and filled
   with small elements, but with the MAXIMUM number of
   components limited so the page stays light. Three
   ceilings enforce that, and the tall network meets its
   brief by REALLOCATING its existing budget (fewer dots
   on links and balls, the freed share spent on small
   satellites and fine dust — see networkData), never by
   growing the pool:
     MAX_COUNT          — total particles alive at once
                          (figure + photo frames), any
                          screen: 900, clamped in
                          desiredCount() below;
     MAX_NODES_NETWORK  — balls in the 3D network: 42
                          (30 originals + 12 small ones);
     MAX_LINKS_NETWORK  — 3D links between them: 120.
   On phones the figure budget already scales to 60%,
   so the same caps land far below the ceilings there. */
var MAX_COUNT = 900;
var MAX_NODES_NETWORK = 42;
var MAX_LINKS_NETWORK = 120;

/* ONE SHARED PALETTE — the </> style, everywhere.
   Every figure on every screen draws from the SAME
   five warm colours as the code symbol
   (#ff6b35, #ffc61f, #e64a19, #ffd23f, #ff8c42):
   vivid terracotta and vivid gold only. No green,
   no brown, no cream anywhere — the old per-screen
   palettes (olive green on trail/peak/network/book,
   coffee brown and cream on the cup, cream on the
   card) are gone, so the whole site reads as one
   consistent faint warm constellation behind the
   text. The photo frames take their colours from the
   screen palette, so they follow automatically.
   Per screen (all identical now):
     globe, bookopen, idcard, network, cup, trail,
     peak, code, orb, mesh, mountain — terracotta
     + emas, the code palette */
var GOLD = "#ffc61f";
var palettes = {
  orb:     ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  globe:   ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  mesh:    ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  bookopen:["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  idcard:  ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  network: ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  cup:     ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  mountain:["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  trail:   ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  peak:    ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
  code:    ["#ff6b35","#ffc61f","#e64a19","#ffd23f","#ff8c42"],
};

/* particle shapes: particles are NOT always round. Each
   particle carries a shape, 0 bulat (circle), 1 daimon
   (diamond), 2 kotak (square), 3 segitiga (triangle),
   4 bintang (four-point sparkle), and each screen mixes
   them in its own proportions (SHAPE_MIX): network nodes
   lean square and diamond, the summit leans triangle,
   the identity card leans square, the mesh leans
   square and diamond, the globe keeps mostly
   circles with diamond and sparkle hubs, and so on.
   A shape is stored as the boundary radius at 12 angles
   (every 30 degrees), so any two shapes share the same
   12 vertices and one can MORPH into the other: when a
   screen change hands a particle a new shape, the draw
   loop interpolates every radius from the old shape to
   the new one with an ease and a slight spin, so a circle
   visibly melts into a diamond instead of popping. */
var SHAPE_RADII = [
  [1,1,1,1,1,1,1,1,1,1,1,1],
  [1.00,0.83,0.91,1.45,0.91,0.83,1.00,0.83,0.91,1.45,0.91,0.83],
  [0.88,1.02,1.02,0.88,1.02,1.02,0.88,1.02,1.02,0.88,1.02,1.02],
  [0.85,1.05,0.87,0.78,0.87,1.05,0.85,0.55,0.55,1.30,0.55,0.55],
  [1.45,0.48,0.48,1.45,0.48,0.48,1.45,0.48,0.48,1.45,0.48,0.48]
];
var SHAPE_SIZE = [1, 1.18, 1.04, 1.18, 1.30];
/* shape mix: EVERY figure mixes all five glyphs in
   EQUAL shares — bulat (circle) 20, daimon (diamond)
   20, kotak (square) 20, segitiga (triangle) 20,
   bintang (four-point sparkle) 20 — spread evenly
   through every screen's figure, not just the globe,
   so no figure reads as a field of plain round dots
   and every screen's constellation feels alive and
   varied in the same way */
var EVEN_MIX = [[0,20],[1,20],[2,20],[3,20],[4,20]];
var SHAPE_MIX = {
  globe:   EVEN_MIX,
  orb:     EVEN_MIX,
  mesh:    EVEN_MIX,
  bookopen:EVEN_MIX,
  idcard:  EVEN_MIX, /* LIVELY CARD: the same five-glyph mix as every other screen — bulat, daimon, kotak, segitiga, bintang — so the card feels alive like the other figures, not a stiff row of plain round dots */
  network: EVEN_MIX,
  cup:     EVEN_MIX,
  trail:   EVEN_MIX,
  peak:    EVEN_MIX,
  mountain:EVEN_MIX,
  code:    EVEN_MIX
};

var MORPH_MS = 800;        /* DELTA-TIME morph clock: the transition lasts 800 MILLISECONDS of real time, the SAME for every pair of shapes with no exceptions and on EVERY display — 30Hz, 60Hz, 120Hz or any other refresh rate. The draw loop advances the clock by (elapsed ms since the previous frame) / MORPH_MS each frame, never by a fixed per-frame step, so the wall-clock duration is always 0.8s even though the number of frames differs per screen. EVERY particle, text lines included, runs the full clock on its own path from shape A to shape B, its speed proportional to its path length, so the whole figure leaves together and lands together, nothing arrives late or is left behind */
var MORPH_MAX_DT_MS = 50;  /* delta clamp: one frame may advance the morph clock by at most 50ms, so a tab that was hidden or a long hitch cannot make the morph jump straight to its end when frames resume */
var MORPH_FRAMES = 48;     /* legacy nominal frame count (800ms at 60fps), kept only for the explanatory comments that reference it — the clock itself no longer counts frames, it counts milliseconds (see MORPH_MS and morphStep in draw) */
var MORPH_TEXT_DUR = 1;    /* kept for compatibility: text lines run on the same shared clock as everything else, flying with the figure instead of dissolving */

/* ALIGNED globe/book motion pattern: both 3D figures
   follow their live projection with the SAME stiffness
   (this constant), share easeInOutCubic and the one
   delta-time MORPH_MS clock above — only the direction of the
   idle motion differs (globe rotates, book floats and
   sways), never the easing or the morph speed */
var FIGURE_EZ = 0.41;
