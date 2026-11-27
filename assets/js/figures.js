/* ============================================================
   figures.js — bentuk tiap figur partikel: globe, buku
   terbuka, topologi jaringan, cangkir kopi, jalur
   trail, puncak, kartu identitas, dan kurung kode.
   ============================================================ */
/* Layout: every figure is fitted into the EMPTY zone of
   its own screen, never centred over the content. ONE
   SIZE: every figure is fitted at the hero globe's own
   scale (see the SG box in fitTargets) — the flat
   figures scale until their long side matches the
   globe's diameter, the book fills its measured zone
   edge to edge, and the identity card fills its own
   enlarged zone — so all nine screens carry a figure
   of the same visual weight and none reads small.
   The hero
   globe anchors right, clear of the name; the open book
   on Tentang is the bold exception in size only: it FILLS
   the whole empty top-right zone, from just under the top
   edge down to just above the profile photo and from just
   right of the heading to just inside the right edge, its
   pose measured live from the heading and photo rects in
   bookFrame(), so a clear band of empty paper still
   separates it from the heading beside it and from the
   photo and its frame below it, which it never touches;
   the
   identity card sits top-LEFT on Biodata, beside the title
   (which now sits on the right) and above the ledger rows; the NOC network topology sits ONLY in the
   open stage Pekerjaan leaves empty, top-right beside
   the title and lead and in the strip right of the
   photo (see networkZones), never behind the photo,
   so the hubs and spokes read as a network in open space;
   the coffee cup and the summit fill a big zone that
   runs behind their paragraph now (?v=50, like the
   trail), dimmed so the words stay readable, and
   still never touch a photo; the trail ridge is the
   exception among the hobby figures (?v=49) — it fills a bigger zone
   that runs behind the Lari paragraph itself, kept
   readable by the text halo, and still never touches
   a photo; the code brackets on Keahlian
   are the exception: they span almost the whole screen
   as a faint background watermark behind the heading,
   lead and skill rows (see shapeCodeTargets), dimmed
   so the text stays readable. On phones, where the
   layout stacks into one column and no zone is truly
   empty, figures shrink into a faint centred watermark
   (see alphaMul in setShape). */
/* DECLUMP: relaxation passes that push apart any two
   points closer than minD, so dots spread evenly across
   a figure instead of piling into knots where strokes
   cross, where sampled layers overlap, or where a fill
   was scattered at random. Movement per pass is capped,
   so a figure's drawn lines stay intact — the pass only
   evens the spacing along and around them, and thins
   the densest spots by pushing their surplus outward.
   spread2 works in screen space (flat figures, after
   fitTargets has placed them); spread3 works in a 3D
   figure's own model space, optionally holding every
   point on its original radius (the globe's sphere and
   its lifted route arcs). */
function spread2(pts, minD, passes, cap){
  var n = pts.length, i, j, pass, k;
  var cell = Math.max(minD, 1), minD2 = minD*minD;
  for (pass=0; pass<passes; pass++){
    var grid = {};
    for (i=0;i<n;i++){
      var key = Math.floor(pts[i].x/cell)+","+Math.floor(pts[i].y/cell);
      (grid[key] || (grid[key]=[])).push(i);
    }
    var moved = false;
    for (i=0;i<n;i++){
      var p = pts[i], cx = Math.floor(p.x/cell), cy = Math.floor(p.y/cell), gx, gy;
      for (gx=cx-1; gx<=cx+1; gx++){
        for (gy=cy-1; gy<=cy+1; gy++){
          var lst = grid[gx+","+gy];
          if (!lst) continue;
          for (j=0;j<lst.length;j++){
            k = lst[j]; if (k<=i) continue;
            var q = pts[k], dx = q.x-p.x, dy = q.y-p.y;
            var d2 = dx*dx+dy*dy;
            if (d2 >= minD2) continue;
            var d = Math.sqrt(d2), ux, uy;
            if (d < 1e-6){ ux = Math.random()-0.5; uy = Math.random()-0.5; var ul = Math.sqrt(ux*ux+uy*uy)||1; ux/=ul; uy/=ul; d = 0; }
            else { ux = dx/d; uy = dy/d; }
            var push = Math.min((minD-d)/2, cap);
            p.x -= ux*push; p.y -= uy*push;
            q.x += ux*push; q.y += uy*push;
            moved = true;
          }
        }
      }
    }
    if (!moved) break;
  }
  return pts;
}
function spread3(pts, minD, passes, cap, keepRadius){
  var n = pts.length, i, j, pass, k;
  var lens = null;
  if (keepRadius){
    lens = [];
    for (i=0;i<n;i++) lens.push(Math.sqrt(pts[i].x*pts[i].x + pts[i].y*pts[i].y + pts[i].z*pts[i].z) || 1);
  }
  var cell = Math.max(minD, 0.001), minD2 = minD*minD;
  for (pass=0; pass<passes; pass++){
    var grid = {};
    for (i=0;i<n;i++){
      var key = Math.floor(pts[i].x/cell)+","+Math.floor(pts[i].y/cell)+","+Math.floor(pts[i].z/cell);
      (grid[key] || (grid[key]=[])).push(i);
    }
    var moved = false;
    for (i=0;i<n;i++){
      var p = pts[i];
      var cx = Math.floor(p.x/cell), cy = Math.floor(p.y/cell), cz = Math.floor(p.z/cell), gx, gy, gz;
      for (gx=cx-1; gx<=cx+1; gx++){
        for (gy=cy-1; gy<=cy+1; gy++){
          for (gz=cz-1; gz<=cz+1; gz++){
            var lst = grid[gx+","+gy+","+gz];
            if (!lst) continue;
            for (j=0;j<lst.length;j++){
              k = lst[j]; if (k<=i) continue;
              var q = pts[k], dx = q.x-p.x, dy = q.y-p.y, dz = q.z-p.z;
              var d2 = dx*dx+dy*dy+dz*dz;
              if (d2 >= minD2) continue;
              var d = Math.sqrt(d2), ux, uy, uz;
              if (d < 1e-6){ ux = Math.random()-0.5; uy = Math.random()-0.5; uz = Math.random()-0.5; var ul = Math.sqrt(ux*ux+uy*uy+uz*uz)||1; ux/=ul; uy/=ul; uz/=ul; d = 0; }
              else { ux = dx/d; uy = dy/d; uz = dz/d; }
              var push = Math.min((minD-d)/2, cap);
              p.x -= ux*push; p.y -= uy*push; p.z -= uz*push;
              q.x += ux*push; q.y += uy*push; q.z += uz*push;
              moved = true;
            }
          }
        }
      }
    }
    if (keepRadius){
      for (i=0;i<n;i++){
        var p2 = pts[i], m = Math.sqrt(p2.x*p2.x + p2.y*p2.y + p2.z*p2.z) || 1, f = lens[i]/m;
        p2.x *= f; p2.y *= f; p2.z *= f;
      }
    }
    if (!moved) break;
  }
  return pts;
}
function fitTargets(pts, name){
  var minx=1e9, miny=1e9, maxx=-1e9, maxy=-1e9, i, p;
  for (i=0;i<pts.length;i++){
    p=pts[i];
    if (p.x<minx) minx=p.x;
    if (p.x>maxx) maxx=p.x;
    if (p.y<miny) miny=p.y;
    if (p.y>maxy) maxy=p.y;
  }
  var bw=(maxx-minx)||1, bh=(maxy-miny)||1, tw, th, cx, cy;
  /* ONE SIZE FOR EVERY FIGURE: SG is the hero globe's
     own diameter, and on desktop every figure is fitted
     into that same SG square — the network, the cup, the
     ridge, the summit and the brackets all scale until
     their long side matches the globe's, so no screen's
     figure reads small next to another and each one
     fills the empty zone of its screen at the globe's
     scale. Only each figure's centre stays its own,
     parked in its screen's open area, and the centre is
     clamped so the SG box always stays on screen. */
  var SG = Math.min(W,H) * (W<680 ? 0.80 : 0.74);
  if (name==="globe"){
    tw=SG; th=SG;
    cx = W<680 ? W/2 : W*0.71;
    cy = W<680 ? H*0.30 : H*0.40;
  } else if (name==="orb"){
    /* the closing orb is parked UP AND RIGHT, away
       from the centred closing text block, and fitted
       almost at the globe's own size (?v=50: SG*0.95,
       was SG*0.82), so it fills its screen up to
       behind the closing words like every other
       figure — dimmed to 0.35, the text stays readable */
    tw=SG*0.95; th=SG*0.95;
    cx = W*0.76; cy = H*0.30;
    cx = Math.max(tw/2 + 6, Math.min(W - tw/2 - 6, cx));
    cy = Math.max(th/2 + 6, Math.min(H - th/2 - 6, cy));
  } else if (W < 760){
    /* phones: the same square at the mobile globe's
       size, centred as a watermark behind the stack */
    tw = SG; th = SG;
    cx = W/2; cy = H*0.50;
  } else if (name==="bookopen"){
    /* the open book's live pose never comes from this
       table: its particles are projected in 3D through
       bookFrame(), which fills the measured top-right
       zone. These numbers only mirror bookFrame()'s
       fallback pose, kept here so the table stays
       complete if it is ever read for this shape. */
    tw = Math.min(W*0.30, 440); th = Math.min(H*0.38, 350);
    cx = W*0.86; cy = H*0.185;
  } else if (name==="idcard"){
    /* the identity card's live pose never comes from this
       table either: its particles are projected in 3D
       through idcardFrame(), which parks the card BIG
       flush in the top-LEFT corner, beside the title
       (now on the right) and fully above the ledger, so
       it is the focal point of the top-left, clear of
       the top-right corner, and still never covers the
       Nama row. These numbers only mirror
       idcardFrame()'s fallback pose. */
    tw = Math.min(W*0.40, 520); th = Math.min(H*0.38, 380);
    cx = W*0.185; cy = H*0.165;
  } else {
    tw = SG; th = SG;
    /* FAR-APART PLACEMENT (particle-flow-morph, jarak jauh):
       every figure's centre is pushed FAR toward the far
       edge of its screen's measured empty side — the cup,
       ridge and summit sit far LEFT and low, well clear of
       the hobby photos on the right and well below the
       hobby text above them; the code brackets span the
       whole screen as a background watermark instead
       (see shapeCodeTargets); the mesh
       and the network fallback sit far RIGHT and high.
       Because consecutive screens park their figures on
       alternating far sides (right, right, left, right,
       left, left-low, left-low, right, centre), a morph
       between screens runs a LONG visible path across the
       stage instead of a short local shuffle, and within
       a screen the figure stands far from both the text
       block and the photo frame. The clamp below still
       keeps the whole SG box on screen, and setShape's
       photo-avoidance clamp keeps every point out of the
       photo rects, so the distance never pushes a point
       behind a photo. */
    if (name==="mesh"){ cx = W*0.80; cy = H*0.30; }
    else if (name==="network"){ cx = W*0.80; cy = H*0.30; }
    else if (name==="cup"){ cx = W*0.25; cy = H*0.70; }
    else if (name==="trail"){ cx = W*0.26; cy = H*0.76; }
    else if (name==="peak"){ cx = W*0.25; cy = H*0.74; }
    else if (name==="code"){ /* fallback only (the live
       pose comes from shapeCodeTargets): the same
       top background watermark as shapeCodeTargets
       (?v=47 zone: x 27.5%..100%, y 0..70%, centre
       63.75% wide, 35% high), so a fallback never
       drops the brackets back into a centred
       full-screen box. The cy clamp below may nudge
       the centre a little lower on wide screens,
       still in the top area. */
      tw = W*0.72; th = H*0.68; cx = W*0.6375; cy = H*0.35; }
    else { cx = W/2; cy = H*0.48; }
    cx = Math.max(SG/2 + 6, Math.min(W - SG/2 - 6, cx));
    cy = Math.max(SG/2 + 6, Math.min(H - SG/2 - 6, cy));
  }
  var sc = Math.min(tw/bw, th/bh);
  var ox = cx-(minx+bw/2)*sc, oy = cy-(miny+bh/2)*sc;
  var out=[];
  for (i=0;i<pts.length;i++){
    var fo = {x:pts[i].x*sc+ox, y:pts[i].y*sc+oy};
    if (pts[i].txt) fo.txt = true;
    if (pts[i].c) fo.c = pts[i].c;
    out.push(fo);
  }
  /* SPREAD: a minimum-distance pass (about 6px) over the
     placed targets, so dots that landed on top of each
     other — at stroke crossings, doubled outlines, dense
     corners — are pushed apart and the whole figure
     breathes evenly instead of clumping */
  if (name!=="globe") spread2(out, 6, 3, 2.5);
  return out;
}
/* Colour (?v=50, the </> style): EVERY figure on every
   screen draws from ONE shared warm palette — the code
   symbol's five colours (#ff6b35, #ffc61f, #e64a19,
   #ffd23f, #ff8c42), terracotta and gold only. No green,
   no brown, no cream anywhere: the old per-screen
   families (olive green, coffee brown, cream pages)
   are gone, and so are the baked ramps that carried
   them (gradColor, bookGrad, cupGrad, cardGrad all run
   the same five warm stops now). Because the photo
   frames are drawn from this same pool, the frame
   around each photo wears the same warm constellation.
   Small dots, no halo, thin lines, dimmed to 0.35:
   calm and pleasant behind the words. */

/* shape generators: return array of {x,y} in CSS pixels */
function shapeOrb(){
  /* SPARSE ORB: dots live only on a few concentric
     RINGS (an annulus with a hollow centre), spread
     over a wide area instead of a filled disc — the
     same particle count covers far more space, so the
     orb reads airy and loose, and its hollow middle
     leaves the closing words clear */
  var cx = W>900 ? W*0.7 : W/2, cy=H*0.4, R=Math.min(W,H)*0.21, out=[];
  for (var i=0;i<COUNT;i++){
    var a=Math.random()*Math.PI*2;
    var ring = 0.52 + 0.48*((Math.random()*3)|0)/2 + rand(-0.05,0.05);
    var r=R*ring;
    out.push({x:cx+Math.cos(a)*r*1.3, y:cy+Math.sin(a)*r*0.95});
  }
  return out;
}
/* TENTANG: a BOLD network mesh, big and unmistakable:
   a field of nodes spread across the whole zone, each
   tied to its neighbours by straight strands, three of
   them ringed double as hubs. No centre, no radiating
   arcs, nothing that reads as an icon or a logo: just
   the web of connections itself, the way a network map
   looks. This screen introduces the person behind the
   network, "Kerja di balik jaringan", so the figure is
   the mesh his work keeps alive, drawn as a map. */
function shapeMesh(){
  /* nodes spread FAR apart (88px columns, 118px rows,
     widened from 70/95) so the mesh's own groups stand
     well away from each other and a morph into or out
     of this figure travels long strands */
  var cols=[-176,-88,0,88,176], rows=[-118,0,118];
  var nodes=[], byKey={}, i, j, nd;
  for (j=0;j<rows.length;j++){
    for (i=0;i<cols.length;i++){
      if ((j===0 && i===4) || (j===2 && i===0)) continue;
      nd = {gx:i, gy:j,
            x:cols[i] + (j===1 ? 24 : 0) + rand(-12,12),
            y:rows[j] + rand(-12,12),
            hub:(i===2 && j===1) || (i===0 && j===0) || (i===4 && j===2)};
      nodes.push(nd); byKey[i+","+j]=nd;
    }
  }
  var paths=[];
  function link(a, b, w){ if (a && b) paths.push({pts:[[a.x,a.y],[b.x,b.y]], w:w}); }
  nodes.forEach(function(n){
    link(n, byKey[(n.gx+1)+","+n.gy], 1.0);
    link(n, byKey[n.gx+","+(n.gy+1)], 1.0);
    if ((n.gx + n.gy) % 2 === 0) link(n, byKey[(n.gx+1)+","+(n.gy+1)], 0.55);
    if (n.hub){
      paths.push({arc:{cx:n.x, cy:n.y, rx:10, ry:10, a0:0, a1:6.2832}, w:2.0});
      paths.push({arc:{cx:n.x, cy:n.y, rx:5.5, ry:5.5, a0:0, a1:6.2832}, w:1.6});
    } else {
      paths.push({arc:{cx:n.x, cy:n.y, rx:4.6, ry:4.6, a0:0, a1:6.2832}, w:1.5});
    }
  });
  var out = samplePaths(paths, 0.9);
  /* some dots settle onto the nodes themselves, so each
     junction reads as a knot in the mesh, not just a
     crossing of two strands — but only a small share
     (?v=50: 6%, was 18%), so the knots never pile into
     dense clumps on the junctions and the strands stay
     thin like the </> */
  for (i=0;i<out.length;i++){
    if (Math.random() < 0.06){
      nd = nodes[(Math.random()*nodes.length)|0];
      out[i] = {x:nd.x + gauss()*9, y:nd.y + gauss()*9};
    }
  }
  return out;
}
/* TENTANG: an OPEN BOOK in 3D, tilted and bold — the
   general symbol for "Tentang Saya", now drawn like a
   real book lying open and seen from slightly above
   and to the side, not a flat icon. The spine slants
   diagonally (top tipped right, bottom tipped left),
   the right page is foreshortened wider than the left
   so the book reads as turned in space, every page
   edge is a true curve — top edges bow up, bottom
   edges bow down, outer edges bulge out — the cover
   sticks out beyond the pages with a visible thickness
   underneath, a second inner page follows each curve
   inside, the text lines themselves bend with the
   page curvature, the top corner of the right page
   curls over, and a ribbon bookmark hangs from the
   spine. One single book, nothing combined. Fitted
   smaller than its zone (380x310, see fitTargets) and
   parked in the far top-right corner with a clear
   band of empty paper around it, so it stays well
   away from the heading text and never touches the
   profile photo or its frame below. 860 particles. */
function shapeBookOpen(){
  /* quadratic bezier sampler: returns n+1 points along
     the curve from (x0,y0) via control (cx,cy) to (x1,y1),
     so page edges are genuinely curved, not polyline kinks */
  function q(x0,y0,cx,cy,x1,y1,n){
    var a=[], i, t, u;
    for (i=0;i<=n;i++){ t=i/n; u=1-t; a.push([u*u*x0+2*u*t*cx+t*t*x1, u*u*y0+2*u*t*cy+t*t*y1]); }
    return a;
  }
  function join(){
    var a=[], i, j, s;
    for (i=0;i<arguments.length;i++){ s=arguments[i]; for (j=0;j<s.length;j++){ if (a.length && j===0) continue; a.push(s[j]); } }
    return a;
  }
  /* tilted spine: top pushed right, bottom pushed left,
     so the whole book leans in 3D instead of standing flat */
  var STx=16, STy=-72, SBx=-10, SBy=72;
  var paths=[
    /* --- cover, seen in perspective: it overhangs the
       pages on every side, wider on the near (right) side --- */
    {pts:join(
      q(STx,STy-2, -62,-96, -158,-40, 10),
      q(-158,-40, -168,6, -148,64, 8),
      q(-148,64, -76,94, SBx,SBy+14, 10),
      q(SBx,SBy+14, 66,88, 156,56, 10),
      q(156,56, 172,2, 168,-54, 8),
      q(168,-54, 88,-92, STx,STy-2, 10)
    ), w:3.3},
    /* cover thickness: the underside edge, offset down,
       joined at both outer corners — this is what makes
       the book read as a solid 3D object, not a sheet */
    {pts:join(
      q(-148,64, -76,94, SBx,SBy+14, 10),
      q(SBx,SBy+14, 66,88, 156,56, 10)
    ), w:1.0},
    {pts:[[-148,64],[-144,76],[-72,104],[SBx+2,SBy+24]], w:1.15},
    {pts:[[156,56],[152,68],[66,96],[SBx+2,SBy+24]], w:1.15},
    {pts:join(
      q(-144,76, -72,104, SBx+2,SBy+24, 10),
      q(SBx+2,SBy+24, 66,96, 152,68, 10)
    ), w:1.5},
    /* --- left page: narrower (far side, foreshortened),
       top edge bowing high, bottom edge sagging low --- */
    {pts:join(
      q(STx,STy, -58,-94, -146,-30, 10),
      q(-146,-30, -154,10, -136,54, 7),
      q(-136,54, -70,82, SBx,SBy, 10),
      q(SBx,SBy, 4,6, STx,STy, 8)
    ), w:2.5},
    /* --- right page: wider (near side), same deep curves,
       so the pair reads as one surface bending at the spine --- */
    {pts:join(
      q(STx,STy, 86,-100, 158,-58, 10),
      q(158,-58, 164,-4, 144,46, 7),
      q(144,46, 68,76, SBx,SBy, 10)
    ), w:2.5},
    /* spine valley: a second curve just beside the spine,
       the shadow line where the two pages dive down and meet */
    {pts:q(SBx,SBy, 10,2, STx,STy, 8), w:1.9},
    {pts:q(SBx-7,SBy-2, -1,0, STx-8,STy+3, 8), w:0.8},
    {pts:q(SBx+8,SBy-3, 19,0, STx+9,STy+2, 8), w:0.8},
    /* --- inner pages: a second sheet inside each page,
       following the same curvature, inset from the edge --- */
    {pts:join(
      q(STx-3,STy+13, -54,-76, -130,-22, 9),
      q(-130,-22, -136,8, -121,44, 6),
      q(-121,44, -64,66, SBx-2,SBy-12, 9)
    ), w:1.05},
    {pts:join(
      q(STx+3,STy+13, 78,-82, 142,-48, 9),
      q(142,-48, 147,-6, 130,38, 6),
      q(130,38, 62,60, SBx+2,SBy-12, 9)
    ), w:1.05},
    /* page stack: two thin lines under each bottom curve,
       the layered edges of the closed sheets beneath */
    {pts:q(-136,60, -70,88, SBx,SBy+6, 9), w:0.7},
    {pts:q(144,52, 68,82, SBx,SBy+6, 9), w:0.7},
    /* --- curled corner: the top corner of the right page
       lifts and folds over, a small triangle with a curved
       fold line — the classic sign of a page being read --- */
    {pts:[[158,-58],[128,-50],[146,-28]], w:1.25},
    {pts:q(128,-50, 140,-44, 146,-28, 6), w:1.0},
    /* --- ribbon bookmark: drops from the spine valley,
       swings slightly right as it hangs below the book,
       and ends in a clean V notch --- */
    {pts:[[2,68],[16,96],[18,132],[10,118],[2,134],[-4,94],[-6,70]], w:1.9},
    {pts:[[2,68],[4,96],[5,124]], w:0.7},
    /* --- text lines, bent WITH the pages: each line is a
       shallow curve whose bow follows its page, rising
       toward the outer edge on the left page and toward
       the spine dip on the right, never straight --- */
    {pts:q(-118,-14, -72,-28, -28,-18, 7), w:0.62},
    {pts:q(-116,4, -70,-8, -27,0, 7), w:0.62},
    {pts:q(-112,22, -68,12, -26,18, 7), w:0.62},
    {pts:q(-106,38, -64,30, -25,34, 7), w:0.5},
    {pts:q(38,-30, 82,-42, 124,-32, 7), w:0.62},
    {pts:q(37,-11, 81,-22, 126,-12, 7), w:0.62},
    {pts:q(36,8, 79,-1, 122,6, 7), w:0.62},
    {pts:q(35,25, 76,18, 114,22, 7), w:0.5}
  ];
  return samplePaths(paths, 0.85);
}
/* BIODATA: an identity card, because this screen lists
   personal data in rows: card outline, a small photo
   box with a landscape glyph inside it on the left, and
   the data lines on the right, mirroring the ledger
   below. */
function shapeIdCard(){
  var paths=[
    {pts:[[-92,-56],[92,-56],[92,56],[-92,56],[-92,-56]], w:2.4},
    {pts:[[-74,-34],[-36,-34],[-36,14],[-74,14],[-74,-34]], w:1.1},
    {arc:{cx:-64, cy:-24, rx:3.2, ry:3.2, a0:0, a1:6.2832}, w:0.7},
    {pts:[[-74,10],[-63,-4],[-55,4],[-48,-2],[-36,10]], w:0.9},
    {pts:[[-20,-30],[70,-30]], w:1.1},
    {pts:[[-20,-9],[70,-9]], w:1.1},
    {pts:[[-20,12],[50,12]], w:1.1},
    {pts:[[-74,38],[70,38]], w:0.6}
  ];
  return samplePaths(paths, 1.0);
}
/* sample COUNT points along weighted paths. A path is a polyline
   {pts:[[x,y],...], w} or an ellipse arc {arc:{cx,cy,rx,ry,a0,a1}, w}.
   Content shapes (cup, network, trail, peak, code, globe) are
   drawn with this so the particles literally trace the object. */
function samplePaths(paths, jitter, n){
  var total=0, i, k, s;
  paths.forEach(function(p){
    if (p.arc){ p.len = Math.abs(p.arc.a1-p.arc.a0)*(p.arc.rx+p.arc.ry)/2; }
    else { p.len=0; for (s=0;s<p.pts.length-1;s++){ var dx=p.pts[s+1][0]-p.pts[s][0], dy=p.pts[s+1][1]-p.pts[s][1]; p.len+=Math.sqrt(dx*dx+dy*dy); } }
    p.wl = p.len*(p.w||1); total += p.wl;
  });
  var out=[];
  for (i=0;i<(n||COUNT);i++){
    var r=Math.random()*total, p=null;
    for (k=0;k<paths.length;k++){ r-=paths[k].wl; if (r<=0){ p=paths[k]; break; } }
    if (!p) p=paths[paths.length-1];
    var x, y;
    if (p.arc){
      var a=p.arc.a0 + Math.random()*(p.arc.a1-p.arc.a0);
      x=p.arc.cx+Math.cos(a)*p.arc.rx; y=p.arc.cy+Math.sin(a)*p.arc.ry;
    } else {
      var d=Math.random()*p.len;
      x=p.pts[0][0]; y=p.pts[0][1];
      for (s=0;s<p.pts.length-1;s++){
        var x1=p.pts[s][0], y1=p.pts[s][1], x2=p.pts[s+1][0], y2=p.pts[s+1][1];
        var seg=Math.sqrt((x2-x1)*(x2-x1)+(y2-y1)*(y2-y1));
        if (d<=seg){ var t=seg? d/seg : 0; x=x1+(x2-x1)*t; y=y1+(y2-y1)*t; break; }
        d-=seg; x=x2; y=y2;
      }
    }
    var spt = {x:x+gauss()*jitter, y:y+gauss()*jitter};
    if (p.txt) spt.txt = true;
    /* a path may pin its dots to one fixed colour; the
       tag rides through the fits untouched and
       morph.js honours it over the random palette
       pick, so a pinned element keeps its own tone */
    if (p.c) spt.c = p.c;
    out.push(spt);
  }
  return out;
}
/* PEKERJAAN — BOLD ORGANIC MESH (shared layout):
   NOT a tidy symmetric diagram any more. The reader
   pointed at a chunky patch-style network — big filled
   discs of uneven sizes, joined by thick straight bars
   into an irregular triangulated web — and asked for
   MORE of it and BOLDER. So the network is now ONE
   hand-scattered layout of NINETEEN nodes (normalised
   0..1 positions, deliberately uneven: no rows, no
   columns, no centre hub), in three size tiers — three
   big hubs, six medium, ten small. Links are computed
   as a nearest-neighbour triangulation: every node
   joins its three closest neighbours (four for the big
   hubs) within a generous reach, so the web fills with
   triangles and long bold diagonals like the reference,
   yet links only ever run between nearby nodes, so it
   never degenerates into the old random starburst.
   Each node is drawn as a chunky DISC, not a thin ring:
   an outer ring, a second "stitched" ring at 0.6 of the
   radius (the reference discs wear a stitched seam),
   and a filled centre of dots scattered inside it.
   Both the desktop cluster (networkCluster) and the
   phone/fallback figure (shapeNetwork) build from this
   one layout, so the mesh looks the same everywhere. */
var MESH_LAYOUT = [
  [0.07,0.16,2],[0.29,0.05,1],[0.52,0.15,3],[0.75,0.06,1],[0.94,0.30,3],
  [0.18,0.44,1],[0.40,0.40,2],[0.63,0.36,1],[0.85,0.57,2],
  [0.03,0.68,2],[0.23,0.70,1],[0.48,0.65,2],[0.70,0.74,1],[0.93,0.90,1],
  [0.14,0.93,1],[0.42,0.95,3],[0.65,0.93,2],
  [0.33,0.23,1],[0.58,0.52,1]
];
/* turn placed nodes ([{x,y,r,tier}] in pixels) into the
   weighted path list samplePaths consumes: bold links
   (hub links denser still) plus the two rings per node */
function boldMeshPaths(nodes, maxLen){
  var paths = [], seen = {}, links = [], i, j;
  function addLink(a, b){
    if (a === b) return;
    var k = a < b ? a + "_" + b : b + "_" + a;
    if (seen[k]) return;
    seen[k] = 1; links.push([a, b]);
  }
  for (i=0;i<nodes.length;i++){
    var ds = [];
    for (j=0;j<nodes.length;j++){
      if (j === i) continue;
      var dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y;
      ds.push([dx*dx + dy*dy, j]);
    }
    ds.sort(function(a, b){ return a[0] - b[0]; });
    var deg = nodes[i].tier === 3 ? 4 : 3;
    for (var t=0; t<deg && t<ds.length; t++){
      if (Math.sqrt(ds[t][0]) <= maxLen) addLink(i, ds[t][1]);
    }
  }
  /* a node the reach left nearly isolated still gets
     its single nearest neighbour, so no disc floats
     unconnected in the web */
  var degCount = nodes.map(function(){ return 0; });
  links.forEach(function(l){ degCount[l[0]]++; degCount[l[1]]++; });
  for (i=0;i<nodes.length;i++){
    if (degCount[i] >= 2) continue;
    var bd = 1e18, bj = -1;
    for (j=0;j<nodes.length;j++){
      if (j === i) continue;
      var dx2 = nodes[j].x - nodes[i].x, dy2 = nodes[j].y - nodes[i].y, d2 = dx2*dx2 + dy2*dy2;
      if (d2 < bd){ bd = d2; bj = j; }
    }
    if (bj >= 0){
      var before = links.length;
      addLink(i, bj);
      if (links.length > before){ degCount[i]++; degCount[bj]++; }
    }
  }
  links.forEach(function(l){
    var a = nodes[l[0]], b = nodes[l[1]];
    paths.push({pts:[[a.x, a.y],[b.x, b.y]], w: (a.tier === 3 || b.tier === 3) ? 1.9 : 1.35});
  });
  nodes.forEach(function(n){
    paths.push({arc:{cx:n.x, cy:n.y, rx:n.r, ry:n.r, a0:0, a1:6.2832}, w: n.tier === 3 ? 2.2 : (n.tier === 2 ? 1.8 : 1.4)});
    paths.push({arc:{cx:n.x, cy:n.y, rx:n.r*0.6, ry:n.r*0.6, a0:0, a1:6.2832}, w: 1.0});
  });
  return paths;
}
/* sample the mesh, then settle a SMALL share of the
   dots INTO the node discs (weighted toward the big
   hubs), so each node reads as a filled chunky disc
   with a dotted seam, not an empty ring. ?v=50: the
   share is 8%, was 24% — the old quarter settled into
   the small discs as dense clumps, and the strands
   read as bands, not thin lines like the </> */
function sampleBoldMesh(nodes, maxLen, n, jitter){
  var out = samplePaths(boldMeshPaths(nodes, maxLen), jitter, n);
  var pool = [];
  nodes.forEach(function(nd){
    var c = nd.tier === 3 ? 3 : (nd.tier === 2 ? 2 : 1);
    for (var k=0;k<c;k++) pool.push(nd);
  });
  for (var i=0;i<out.length;i++){
    if (Math.random() < 0.08){
      var nd = pool[(Math.random()*pool.length)|0];
      out[i] = {x: nd.x + gauss()*nd.r*0.34, y: nd.y + gauss()*nd.r*0.34};
    }
  }
  return out;
}
/* place the shared layout into a pixel box (x0,y0,w,h)
   with radii scaled off the box's short side */
function meshNodesIn(x0, y0, w, h, rBig){
  return MESH_LAYOUT.map(function(m){
    var r = m[2] === 3 ? rBig : (m[2] === 2 ? rBig*0.68 : rBig*0.44);
    return {x: x0 + m[0]*w, y: y0 + m[1]*h, r: r, tier: m[2]};
  });
}
/* PEKERJAAN — BOLD ORGANIC MESH (fallback / phone
   watermark): the same nineteen-node mesh as
   networkCluster, in local coordinates */
function shapeNetwork(){
  var nodes = meshNodesIn(-168, -128, 336, 256, 15);
  return sampleBoldMesh(nodes, 256*1.05, COUNT, 0.7);
}
/* PEKERJAAN, PLACEMENT: the network is ONE bold mesh
   in ONE measured zone — the open dark space top-right of
   the heading and lead, above the photo. The old second
   zone (the narrow strip right of the photo) and the bridge
   joining the two are gone: they produced the tall tangled
   column down the photo's right edge. The zone is MEASURED
   from the live layout, never guessed from viewport
   fractions: its left edge is the right edge of the heading
   and lead TEXT itself (measured with a Range, so it is the
   words' real end, not their block box), and its bottom is
   held above the photo's visible top edge. Every generated
   point is clamped inside the zone, so by construction no
   network particle can sit behind the photo or beside it.
   If the zone is too small to hold a readable diagram this
   returns null and the centred watermark fit applies, as
   on phones (stacked layout, no truly empty zone). */
var netEls = null;
function netTextRight(el){
  if (!el) return 0;
  try {
    var rg = document.createRange();
    rg.selectNodeContents(el);
    var rs = rg.getClientRects(), m = 0, i;
    for (i=0;i<rs.length;i++) if (rs[i].right > m) m = rs[i].right;
    return m;
  } catch(e){ return 0; }
}
function networkZones(){
  if (W < 760) return null;
  var sec = document.getElementById("pekerjaan");
  if (!sec) return null;
  if (!netEls) netEls = {
    h2: sec.querySelector("h2"),
    lead: sec.querySelector(".lead"),
    img: sec.querySelector(".work-photo img"),
    task: sec.querySelector(".task-strip")
  };
  if (!netEls.img) return null;
  var pr = visibleRect(netEls.img);
  if (pr.width < 40 || pr.height < 40) return null;
  /* zone A's bottom keeps a generous 72px clear of the
     photo's measured top: setShape runs the moment the
     screen becomes active, while its entrance transform
     (translateY(56px) settling to none) can still inflate
     the measured top by up to ~56px, and the extra margin
     guarantees the zone stays clear of the real, settled
     photo edge in either case */
  /* the zone is pulled IN from the top edge (y0 40) so no
     node or spoke tip can touch or cross the screen's top */
  /* SINGLE ZONE ONLY: the old second zone — the narrow strip
     right of the photo — produced a tall tangled column that
     spilled down the photo's edge. It is removed entirely.
     The one clean diagram lives in the open space top-right
     of the heading/lead, well clear of the photo below it.
     The zone is also capped in width and centred in that open
     space, so the diagram never stretches into a wide sprawl. */
  var a = {
    x0: Math.max(netTextRight(netEls.h2), netTextRight(netEls.lead)) + 18,
    x1: W - 12,
    y0: 14,
    y1: pr.top - 30
  };
  if (a.x1 - a.x0 > 700){
    var midX = (a.x0 + a.x1) / 2;
    a.x0 = midX - 350; a.x1 = midX + 350;
  }
  if (a.x1 - a.x0 < 240 || a.y1 - a.y0 < 120) return null;
  return [{r:a, share:1}];
}
/* PEKERJAAN — BOLD ORGANIC MESH inside the zone: the
   shared nineteen-node layout (see MESH_LAYOUT above)
   scaled into the measured zone. The nodes stand
   irregularly — big chunky discs up to ~18px across,
   medium and small ones scattered between them — and
   the nearest-neighbour triangulation joins them into
   a dense web of triangles and bold diagonals, the way
   the reader's reference patch is sewn together. It is
   deliberately NOT symmetrical and NOT a tidy diagram:
   the boldness comes from the filled double-ringed
   discs, the heavier hub links and the sheer number of
   nodes, while the nearest-neighbour rule keeps every
   link local so the web stays legible instead of
   dissolving into the old tangled starburst. Every
   point is clamped inside the measured zone, as before. */
function networkCluster(rect, n){
  var w = rect.x1 - rect.x0, h = rect.y1 - rect.y0;
  var rBig = Math.max(12, Math.min(18, Math.min(w, h)*0.065));
  var nodes = meshNodesIn(rect.x0 + 4, rect.y0 + 4, w - 8, h - 8, rBig);
  var out = sampleBoldMesh(nodes, Math.min(w, h)*1.05, n, 0.7);
  for (var i=0;i<out.length;i++){
    out[i].x = Math.max(rect.x0 + 3, Math.min(rect.x1 - 3, out[i].x));
    out[i].y = Math.max(rect.y0 + 3, Math.min(rect.y1 - 3, out[i].y));
  }
  return out;
}
function shapeNetworkTargets(){
  var zones = networkZones();
  if (!zones) return null;
  var pts = networkCluster(zones[0].r, FIG_NEED.network);
  return pts.length ? pts : null;
}
/* KOPI: a coffee cup drawn in LOCAL coordinates (about
   360 wide, 330 tall, origin at its centre), then fitted
   whole into the measured empty zone below-left of the
   Kopi text by shapeCupTargets — never through the old
   generic globe-sized fit, which parked a tilted U across
   the paragraph. The drawing itself is unambiguous: a
   WIDE rim ellipse on top, a body that tapers from the
   rim down to a narrower base, a clear curved HANDLE
   bulging out on the right, a foot line, a SAUCER under
   the cup (two lines, the wider one on top), and THREE
   steam wisps that start just above the rim, inside the
   cup's own width, and curl upward — steam belongs to
   the cup, so it rises from the rim itself instead of
   floating as separate thin strokes off to the side. */
function shapeCup(){
  /* REAL CUP, wide and low so it fits the shallow empty
     zone under the Kopi text: steam wisps START on the
     rim line itself and curl upward in an S, the rim is
     a wide flat ellipse, the body tapers smoothly from
     the rim to a narrow base, the handle is a clear
     closed loop whose two ends land ON the body's right
     edge, the foot sits directly under the base, and
     ONE single saucer line runs whole under the foot,
     touching it — no split saucer, no stray strokes */
  function steam(dx, ph){
    var pts=[];
    for (var s=0;s<=6;s++){
      var t=s/6;
      pts.push([dx + Math.sin(t*5.2+ph)*11*(0.25+t*0.75), -54 - t*64]);
    }
    return {pts:pts, w:1.0};
  }
  var paths=[
    /* body: wide at the rim, tapering to the base */
    {pts:[[-150,-52],[150,-52],[104,62],[-104,62],[-150,-52]], w:2.8},
    /* rim: the wide mouth of the cup, one clear ellipse */
    {arc:{cx:0, cy:-52, rx:150, ry:16, a0:0, a1:6.2832}, w:1.3},
    /* coffee surface inside the rim */
    {arc:{cx:0, cy:-52, rx:118, ry:10, a0:0, a1:6.2832}, w:0.65},
    /* handle: a closed loop on the right, both ends
       landing on the body's own tapered edge */
    {pts:[[143,-34],[166,-30],[180,-12],[182,6],[172,28],[152,42],[124,46],[146,24],[150,2],[146,-18],[143,-34]], w:1.15},
    {pts:[[143,-34],[168,-26],[178,-4],[170,24],[148,38]], w:1.9},
    /* foot: a short trapezoid directly under the base */
    {pts:[[-56,62],[56,62],[48,84],[-48,84],[-56,62]], w:0.9},
    /* saucer: ONE whole line under the cup, meeting
       the foot (foot bottom 84, saucer at 88) */
    {pts:[[-172,88],[172,88]], w:1.5},
    steam(-68, 0), steam(0, 2.2), steam(68, 4.1)
  ];
  return samplePaths(paths, 1.0);
}
/* fit a local-coords point list whole into a measured
   zone rect, preserving aspect, centred, with padding —
   used by the cup, the summit and the code brackets so
   each figure is guaranteed complete inside its zone:
   nothing crosses the zone's edge, so nothing is cut */
/* the transform of the most recent fitIntoZone call,
   kept so a caller that needs its figure's own drawn
   lines in screen space (the Lari trail's flow path)
   can map them through the very same fit */
var lastZoneFit = null;
function fitIntoZone(pts, zone, pad){
  var minx=1e9, miny=1e9, maxx=-1e9, maxy=-1e9, i, p;
  for (i=0;i<pts.length;i++){
    p=pts[i];
    if (p.x<minx) minx=p.x;
    if (p.x>maxx) maxx=p.x;
    if (p.y<miny) miny=p.y;
    if (p.y>maxy) maxy=p.y;
  }
  var bw=(maxx-minx)||1, bh=(maxy-miny)||1;
  var zw=zone.x1-zone.x0, zh=zone.y1-zone.y0;
  var sc=Math.min((zw-pad*2)/bw, (zh-pad*2)/bh);
  var cx=zone.x0+zw/2, cy=zone.y0+zh/2;
  var ox=cx-(minx+bw/2)*sc, oy=cy-(miny+bh/2)*sc, out=[];
  lastZoneFit = {sc:sc, ox:ox, oy:oy};
  for (i=0;i<pts.length;i++){
    var fp = {x:pts[i].x*sc+ox, y:pts[i].y*sc+oy};
    /* a point's place along its own path (the Lari
       trail's fu) rides through the fit untouched */
    if (pts[i].fu!==undefined) fp.fu = pts[i].fu;
    /* a point's pinned colour, when it carries one,
       rides through the fit too */
    if (pts[i].c) fp.c = pts[i].c;
    out.push(fp);
  }
  return out;
}
/* the zone a hobby figure fills (?v=50): from 120px left
   of the text's own left edge to just left of its photo,
   and from 32px above the text block's top down to above
   the deck controls — the figure runs behind its own
   paragraph on purpose, like the Lari trail's zone,
   dimmed to 0.35 so the words stay readable. Measured from SETTLED layout rects
   (settledRectOf), never from getBoundingClientRect —
   exactly like shapeTrailTargets for Lari (?v=37):
   at setShape time the screen's entrance transform
   (translateY 56px) and the text block's own rise
   animation (46px) still inflate the live rect by
   ~100px, so a live bottom starts the zone ~100px too
   low, cuts ~100px off its height, and the fitted
   figure comes out small and low — and different on
   refresh (transforms still running) than on scroll
   (screen already settled). The photo rect comes from
   settledRectOf(fig) too: the hobby figures carry no
   figcaption, so it is the same box visibleRect used
   to return, minus the transform inflation. Returns
   null on phones or when the zone is too small, and
   the generic fitted watermark applies there as
   before. */
function hobbyZone(secId){
  if (W < 760) return null;
  var sec = document.getElementById(secId);
  if (!sec) return null;
  var body = sec.querySelector(".hobby .body");
  var fig = sec.querySelector(".hobby figure");
  if (!body || !fig) return null;
  var br = settledRectOf(body);
  var pr = settledRectOf(fig);
  if (br.width < 40 || pr.width < 40) return null;
  var zone = { x0: Math.max(24, br.left - 120), x1: pr.left - 24, y0: br.top - 32, y1: H - 72 };
  /* (?v=50, the </> style): the zone now starts 32px
     ABOVE the text block's top and reaches 120px left
     of the text's own left edge, exactly like the Lari
     trail's zone — the cup and the summit grow to fill
     the screen up to behind their paragraph instead of
     staying small below it. Readability comes from the
     dim alpha (0.35) and the text halo, and the
     text-avoidance clamp for these figures is gone
     (see morph.js), so the enlargement is not pushed
     back out. The zone still ends 24px before the
     photo's left edge and 72px above the stage's
     bottom edge, still clear of the deck controls —
     and the photo clamp in morph.js (14px) still
     keeps every dot out from behind a photo. */
  /* the old 210px minimum height made this zone fail on
     ordinary laptop heights, and the figure then fell
     back to the huge centred watermark that covered the
     paragraph — the wide, low figures (cup, summit,
     trail) read clearly at 130px of height, so the
     threshold is 130 and the zone almost always exists */
  if (zone.x1 - zone.x0 < 230 || zone.y1 - zone.y0 < 130) return null;
  return zone;
}
function shapeCupTargets(){
  var zone = hobbyZone("hobi");
  if (!zone) return null;
  return fitIntoZone(shapeCup(), zone, 8);
}
function shapeMountain(){
  var pts=[[0.04,0.74],[0.26,0.40],[0.38,0.55],[0.55,0.26],[0.68,0.50],[0.82,0.38],[0.96,0.70]];
  var bw=W*0.8, bh=H*0.52, ox=W/2-bw/2, oy=H/2-bh/2, out=[];
  for (var i=0;i<COUNT;i++){
    if (Math.random()<0.14){
      var sa=Math.random()*Math.PI*2, sr=Math.min(W,H)*0.045*Math.sqrt(Math.random());
      out.push({x:ox+bw*0.82+Math.cos(sa)*sr, y:oy+bh*0.16+Math.sin(sa)*sr});
      continue;
    }
    var s=(Math.random()*(pts.length-1))|0, tt=Math.random();
    var x=pts[s][0]+(pts[s+1][0]-pts[s][0])*tt, y=pts[s][1]+(pts[s+1][1]-pts[s][1])*tt;
    out.push({x:ox+x*bw+gauss()*2.5, y:oy+y*bh+gauss()*2.5});
  }
  return out;
}
/* a smooth curve through a list of control points
   (Catmull-Rom), returned as a dense polyline of
   [x,y] pairs: used ONLY by the Lari figure, so its
   climbing trail bends softly in an S instead of
   running as straight segments between sharp
   corners — the mountain itself is drawn with
   straight segments on purpose (see shapeTrail) */
function smoothThrough(ctrl, per){
  var P=[ctrl[0]].concat(ctrl,[ctrl[ctrl.length-1]]), pts=[], i, s, t, t2, t3;
  for (i=0;i<P.length-3;i++){
    var p0=P[i], p1=P[i+1], p2=P[i+2], p3=P[i+3];
    for (s=0;s<per;s++){
      t=s/per; t2=t*t; t3=t2*t;
      pts.push([
        0.5*(2*p1[0] + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2 + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
        0.5*(2*p1[1] + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2 + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)
      ]);
    }
  }
  pts.push([ctrl[ctrl.length-1][0], ctrl[ctrl.length-1][1]]);
  return pts;
}
/* the Lari trail's live path in SCREEN space, rebuilt
   by shapeTrailTargets on every activation: the fitted
   polyline the trail particles stream up along (see
   the draw loop in particles.js), its cumulative arc
   lengths, and the figure's own centre, around which
   the whole figure breathes. Null whenever the trail
   is not placed in its measured zone (phones, the
   fallback watermark), where no flow or breathing runs */
var trailLineLocal = null, trailPathPts = null, trailPathCum = null, trailPathLen = 0, trailFigCx = 0, trailFigCy = 0;
/* point at arc-length fraction u along the fitted
   trail (0 = the start ring at the foot, 1 = the
   summit flag), wrapping around the ends */
function trailPointAt(u){
  if (!trailPathPts || trailPathPts.length < 2) return {x:0, y:0};
  var d = (((u % 1) + 1) % 1) * trailPathLen, i = 1;
  while (i < trailPathCum.length-1 && trailPathCum[i] < d) i++;
  var d0 = trailPathCum[i-1], d1 = trailPathCum[i], f = d1 > d0 ? (d-d0)/(d1-d0) : 0;
  return {x: trailPathPts[i-1].x + (trailPathPts[i].x - trailPathPts[i-1].x)*f,
          y: trailPathPts[i-1].y + (trailPathPts[i].y - trailPathPts[i-1].y)*f};
}
/* TRAIL RUN + LARI: A PLAIN TRIANGLE WITH ONE
   CLIMBING TRAIL, in local coordinates. The figure
   is now deliberately as simple as it gets: ONE
   clean triangle — a sharp peak where two straight,
   steep slopes meet at one point, down to one flat
   base — and nothing else around it. The second
   back ridge and the zigzag snow cap are GONE: the
   ridge kept throwing a line of dots outside the
   triangle's left slope, so both were removed
   outright, and every sampled point of the figure
   is clamped into the triangle (see clampTri in
   shapeTrail), so not one dot can sit outside it —
   the only points above the slopes are the summit
   flag's own, standing on the peak itself. Cut
   into the triangle's face is ONE single continuous
   trail, and nothing else: it starts at a small
   ring at the foot and climbs the face as a smooth
   S-curve — sweeping right, bending back left,
   sweeping right again, each sweep shorter as the
   triangle narrows — and finishes exactly on the
   peak, where a small flag stands. There is a
   clear start at the foot, one unbroken path, and
   a flag at the top.
   THE FIGURE IS AS WIDE AS ITS ZONE: the measured
   zone under the Lari text is a wide, low strip —
   from the text's own left edge to just before the
   photos, from under the text block down to above
   the deck controls — so the triangle is drawn wide
   and low to match it, 660 units across against 350
   tall (flag included), and fitted whole into the
   zone by shapeTrailTargets, filling it edge to
   edge, left to right and top to bottom.
   The triangle and the trail are drawn THIN on
   purpose, like the </> symbol on Keahlian: ONE
   narrow band of small dots hugging each line, no
   wide shoulder band, so every stroke reads as a
   thin line instead of a chunky outline (the dots
   themselves are drawn smaller too, see the trail
   roleMul in particles.js, which matches the code
   symbol's). Each element is sampled with its own
   fixed share of the pool — triangle, trail, flag,
   start ring — so every part of the figure always
   earns enough dots to read, and everything keeps
   the screen's warm terracotta-and-gold palette.
   Every trail dot also carries its place along the
   path (fu, 0 at the foot, 1 at the summit): the
   draw loop streams the whole dotted route slowly
   upward along its own line, foot to peak, looping,
   while the whole figure breathes gently around its
   centre — three slow, light motions, this screen
   only (see particles.js). */
function shapeTrail(){
  /* the triangle: ONE plain silhouette — a sharp
     peak where two straight, steep slopes meet at
     one point (0,-168), down to one flat base. No
     snow cap, no back ridge, nothing else around
     it: just the clean triangle, drawn with
     straight segments on purpose */
  var mountPaths=[ {pts:[[-330,148],[0,-168],[330,148],[-330,148]], w:1.0} ];
  /* hard containment: pull any point back inside
     the triangle — apex (0,-168), base y=148, the
     half-width shrinking linearly from 330 at the
     base to 0 at the peak — so sampling jitter can
     never leave a dot outside the slopes. Applied
     to the outline, the trail and the start ring,
     never to the flag, which stands ON the peak */
  function clampTri(p){
    var y = p.y;
    if (y > 148) y = 148;
    if (y < -168) y = -168;
    var hw = 330 * (y + 168) / 316;
    if (p.x > hw) p.x = hw;
    if (p.x < -hw) p.x = -hw;
    p.y = y;
    return p;
  }
  /* the one trail: a single unbroken SMOOTH path from
     the foot to the peak — a soft S-curve whose bends
     are rounded by the same smooth curve instead of
     the old sharp zigzag corners. The dense polyline
     is kept in trailLineLocal: fitted into the zone
     by shapeTrailTargets it becomes the very line the
     trail's particles stream up along */
  var trailLine = smoothThrough([
    [-205,136],[40,108],[192,74],[168,40],[20,8],[-120,-4],[-96,-40],[36,-76],[28,-108],[0,-168]
  ], 16);
  trailLineLocal = trailLine;
  /* cumulative arc lengths of the local line, so the
     trail's dots can be spread evenly along the path
     by its length and each keeps its place (fu) */
  var cum=[0], tl=0, i;
  for (i=1;i<trailLine.length;i++){
    var dx=trailLine[i][0]-trailLine[i-1][0], dy=trailLine[i][1]-trailLine[i-1][1];
    tl += Math.sqrt(dx*dx+dy*dy); cum.push(tl);
  }
  function atU(u){
    var d = u*tl, j=1;
    while (j<cum.length-1 && cum[j]<d) j++;
    var d0=cum[j-1], d1=cum[j], f = d1>d0 ? (d-d0)/(d1-d0) : 0;
    return [trailLine[j-1][0] + (trailLine[j][0]-trailLine[j-1][0])*f,
            trailLine[j-1][1] + (trailLine[j][1]-trailLine[j-1][1])*f];
  }
  function tanU(u){
    var a=atU(Math.max(0,u-0.01)), b=atU(Math.min(1,u+0.01));
    var vx=b[0]-a[0], vy=b[1]-a[1], l=Math.sqrt(vx*vx+vy*vy)||1;
    return [vx/l, vy/l];
  }
  /* the summit flag where the trail ends, on the
     peak itself: a short pole, a small cloth flying
     right — weighted up so its few strokes still
     earn enough dots to read as a flag */
  var flagPaths=[
    {pts:[[0,-168],[0,-202]], w:1.0},
    {pts:[[0,-202],[34,-194],[0,-186]], w:1.6}
  ];
  /* the start ring at the foot of the mountain: a
     small circle marking where the route begins */
  var startPaths=[
    {arc:{cx:-205, cy:136, rx:11, ry:11, a0:0, a1:6.2832}, w:1.0}
  ];
  var nFlag = 12, nStart = 8;
  /* SPARSE (?v=50, the </> style): the triangle outline
     takes 55% of the pool and the trail the rest, so at
     FIG_NEED 240 the outline reads at ~18px spacing and
     the S-trail at ~19px — the old 38% outline / ~62%
     trail split at 560 dots packed the trail at ~4px,
     a dense band, not a thin line */
  var nMount = Math.round(COUNT*0.55);
  var nTrail = Math.max(0, COUNT - nMount - nFlag - nStart);
  /* the silhouette: ONE thin line per edge, like the
     </> strokes — a single narrow band hugging the
     ideal triangle edges (jitter 1.0, so dots sit
     within ~1 local unit of the edge), no wide
     shoulder band any more. Every outline dot is
     then clamped into the triangle, so the jitter
     hugs the slopes from inside instead of fuzzing
     out past them */
  var mount = samplePaths(mountPaths, 1.0, nMount);
  mount.forEach(clampTri);
  /* the trail: the same thin treatment — a tight core
     on the path plus a NARROW band around the SAME
     single path, the core spread evenly by arc
     length with a whisper of jitter, the band offset
     along the path's own normal by only ~1.8 units —
     so every trail dot belongs to the one route, on
     the path or just beside it, never scattered
     loose, and every one carries its fu */
  var tCore = Math.round(nTrail*0.70), trail = [], k, u, pp, tn;
  for (k=0;k<tCore;k++){
    u = (k + 0.5 + rand(-0.35, 0.35)) / tCore;
    if (u<0) u=0; if (u>1) u=1;
    pp = atU(u);
    trail.push({x:pp[0]+gauss()*1.2, y:pp[1]+gauss()*1.2, fu:u});
  }
  for (k=tCore;k<nTrail;k++){
    u = Math.random();
    pp = atU(u); tn = tanU(u);
    var off = gauss()*1.8, offT = gauss()*1.5;
    trail.push({x:pp[0] - tn[1]*off + tn[0]*offT, y:pp[1] + tn[0]*off + tn[1]*offT, fu:u});
  }
  /* the trail's dots and the start ring are clamped
     into the triangle too: the whole figure, trail
     included, lives inside the one triangle */
  trail.forEach(clampTri);
  var flag = samplePaths(flagPaths, 1.0, nFlag);
  var start = samplePaths(startPaths, 0.8, nStart);
  start.forEach(clampTri);
  return mount.concat(trail, flag, start);
}
/* SETTLED (transform-free) viewport rect of an element
   inside a deck screen: offsetLeft/offsetTop summed up
   the offsetParent chain to the screen, added to the
   deck's own rect. getBoundingClientRect cannot be
   trusted at setShape time — the screen's entrance
   transform (translateY 56px) and the text block's own
   rise animation (46px) still inflate it by ~100px —
   while offset values are pure layout and never move.
   Used by the Lari trail, by hobbyZone (Kopi cup and
   Hiking summit), and by the text-avoidance clamp in
   morph.js for cup/trail/peak: zone and clamp both
   measure through this helper, so they agree on the
   same settled layout */
function settledRectOf(el){
  var sec = el.closest ? el.closest(".screen") : null;
  var deckEl = document.getElementById("deck");
  if (!sec || !deckEl) return el.getBoundingClientRect();
  var dr = deckEl.getBoundingClientRect();
  var x=0, y=0, n=el;
  while (n && n!==sec){ x += n.offsetLeft||0; y += n.offsetTop||0; n = n.offsetParent; }
  var left = dr.left + x - (sec.scrollLeft||0), top = dr.top + y - (sec.scrollTop||0);
  return {left:left, top:top, right:left + el.offsetWidth, bottom:top + el.offsetHeight, width:el.offsetWidth, height:el.offsetHeight};
}
function shapeTrailTargets(){
  /* the published flow path belongs to THIS placement
     only: clear it first, so a fallback placement (or
     another screen) never streams along a stale line */
  trailPathPts = null; trailPathCum = null; trailPathLen = 0;
  if (W < 760) return null;
  var sec = document.getElementById("hobi-lari");
  if (!sec) return null;
  var body = sec.querySelector(".hobby .body");
  if (!body) return null;
  /* the zone is measured from SETTLED layout rects
     (settledRectOf), never from getBoundingClientRect:
     at activation the entrance transforms inflate the
     text block's measured bottom by ~100px, which used
     to start the zone ~100px too low, cut a third off
     its height, and shrink the fitted trail into the
     small hook the reader kept flagging */
  var br = settledRectOf(body);
  if (br.width < 40) return null;
  /* the zone the trail fills (?v=49): BIG, and
     allowed BEHIND the Lari text now — the old zone
     stopped 14px below the text block, which capped
     the figure small; the new zone starts 32px ABOVE
     the text block's top edge, so the peak and the
     upper slopes rise behind the paragraph itself,
     and it reaches 120px left of the text's own left
     edge into the screen's empty left gutter (never
     past 24px from the screen edge), so the figure
     grows wide as well as tall. It still ends 24px
     before the first photo's left edge and 72px
     above the stage's bottom edge, still clear of
     the deck controls — and the photo clamp in
     morph.js (14px) still keeps every dot out from
     behind a photo. The text stays readable behind
     the figure: the words sit above the canvas and
     already carry the soft dark halo in style.css
     (#hobi h2, .hobby h3/p/.num/.tag2), the same
     halo that keeps the Kopi cup readable where it
     passes behind its own text, and the trail's
     dots are thin and sparse, so no line of text is
     ever covered solid */
  var x1 = br.right;
  var fig = sec.querySelector(".hobby figure");
  if (fig){
    var pr = settledRectOf(fig);
    if (pr.width >= 40) x1 = pr.left - 24;
  }
  var zone = { x0: Math.max(24, br.left - 120), x1: x1, y0: br.top - 32, y1: H - 72 };
  if (zone.x1 - zone.x0 < 260 || zone.y1 - zone.y0 < 150) return null;
  var fitted = fitIntoZone(shapeTrail(), zone, 6);
  /* publish the fitted trail line and the figure's
     centre for the draw loop's Lari animations: the
     trail's dots stream along trailPathPts from the
     foot to the summit, and the whole figure breathes
     around (trailFigCx, trailFigCy). The line is the
     local trail mapped through the very transform
     fitIntoZone just used, so the flow runs exactly
     along the drawn route */
  if (trailLineLocal && lastZoneFit){
    trailPathPts = [];
    var li, lj;
    for (li=0; li<trailLineLocal.length; li++){
      trailPathPts.push({x: trailLineLocal[li][0]*lastZoneFit.sc + lastZoneFit.ox,
                         y: trailLineLocal[li][1]*lastZoneFit.sc + lastZoneFit.oy});
    }
    trailPathCum = [0]; trailPathLen = 0;
    for (lj=1; lj<trailPathPts.length; lj++){
      var ldx = trailPathPts[lj].x - trailPathPts[lj-1].x, ldy = trailPathPts[lj].y - trailPathPts[lj-1].y;
      trailPathLen += Math.sqrt(ldx*ldx + ldy*ldy); trailPathCum.push(trailPathLen);
    }
    var bx0=1e9, by0=1e9, bx1=-1e9, by1=-1e9, bi;
    for (bi=0; bi<fitted.length; bi++){
      if (fitted[bi].x<bx0) bx0=fitted[bi].x;
      if (fitted[bi].x>bx1) bx1=fitted[bi].x;
      if (fitted[bi].y<by0) by0=fitted[bi].y;
      if (fitted[bi].y>by1) by1=fitted[bi].y;
    }
    trailFigCx = (bx0+bx1)/2; trailFigCy = (by0+by1)/2;
  }
  return fitted;
}
/* HIKING: a MOUNTAIN RANGE rebuilt from the classic
   logo reference the reader sent: three sharp peaks
   with white facet shapes cutting into them — but with
   NO filled silhouette any more. The deep-green fill
   mass is GONE: on the dark stage it read as a dark
   blob that swallowed the drawing, so what remains is
   the clean linework itself — ONE continuous skyline
   (three sharp summits, the main peak tallest in the
   centre, a lower peak on each side, valleys dipping
   between them, straight steep slopes), ONE flat base
   whose dots stand EVENLY spaced on a single straight
   line, the gold snow caps and rock-face facets
   (#ffd23f) filled under and below the peaks like the
   reference's gold cuts, and the terracotta ridge
   lines between them. Drawn in local coordinates (600
   wide, 290 tall) and fitted whole into the measured
   zone behind and below the Hiking text by
   shapePeakTargets, big enough to fill that zone.
   Every sampled point still passes clampRange, so no
   dot can sit outside the range's own outline */
function shapePeak(){
  /* the ONE skyline of the whole range: a single
     polyline — left foot, left peak, valley, main peak,
     valley, right peak, right foot. Steeper than
     before: every slope is one straight segment, the
     outer slopes rise 210 over a run of 100 and the
     main slopes 195 over 110, so every summit is a
     sharp point. Because x increases monotonically
     along it, the skyline is a function y_top(x):
     exactly one top edge for every x, which is what
     makes the hard containment below a simple clamp.
     The base is NOT part of this path any more: it is
     sampled on its own below, evenly spaced on the
     straight base line */
  var SKY=[[-300,140],[-200,-70],[-110,45],[0,-150],[110,45],[200,-70],[300,140]];
  var skyPaths=[
    {pts:SKY, w:3.0}
  ];
  /* snow caps: FILLED jagged caps under all three
     peaks, not a zigzag line — each one a polygon with
     the summit as its tip and a toothed lower edge, so
     the gold reads as snow sitting on the peak, as in
     the reference. Every vertex was checked against
     yTop below: each cap stays inside its own slopes */
  var SNOW=[
    [[0,-150],[-42,-72],[-28,-94],[-12,-70],[0,-90],[12,-70],[28,-94],[42,-72]],
    [[-200,-70],[-222,-20],[-212,-40],[-200,-54],[-188,-40],[-178,-20]],
    [[200,-70],[178,-20],[188,-40],[200,-54],[212,-40],[222,-20]]
  ];
  /* rock faces: FILLED angular gold diamonds cutting
     into the silhouette on the slopes, the white facet
     shapes of the reference — one on each side of the
     main peak, one on each side peak, all strictly
     inside the skyline */
  var FACETS=[
    [[-62,-30],[-34,6],[-52,52],[-80,20]],
    [[62,-30],[80,20],[52,52],[34,6]],
    [[-186,-28],[-158,2],[-172,38],[-196,12]],
    [[186,-28],[196,12],[172,38],[158,2]]
  ];
  /* terracotta accents kept between the gold facets:
     ridge lines falling from the main peak and out of
     the two valleys, pinned to terracotta */
  var ridgePaths=[
    {pts:[[0,-150],[38,-62],[72,38]], w:0.8, c:"#ff6b35"},
    {pts:[[-110,45],[-78,78],[-48,110]], w:0.8, c:"#e64a19"},
    {pts:[[110,45],[78,78],[48,110]], w:0.8, c:"#e64a19"}
  ];
  /* hard containment, the clampRange twin of shapeTrail's
     clampTri: clamp x into the frame, find the skyline's
     y_top at that x by linear interpolation on the
     segment that holds it, then clamp y into
     [y_top(x), 140] — so sampling jitter can never leave
     a dot outside the range, whatever group it came from */
  function yTop(x){
    for (var s=0;s<SKY.length-1;s++){
      var x1=SKY[s][0], y1=SKY[s][1], x2=SKY[s+1][0], y2=SKY[s+1][1];
      if (x>=x1 && x<=x2) return y1 + (y2-y1)*((x-x1)/(x2-x1));
    }
    return 140;
  }
  function clampRange(p){
    if (p.x < -300) p.x = -300;
    if (p.x > 300) p.x = 300;
    var yt = yTop(p.x);
    if (p.y < yt) p.y = yt;
    if (p.y > 140) p.y = 140;
    return p;
  }
  /* point-in-polygon (ray casting) and a filled-polygon
     sampler: rejection sampling inside the polygon's
     bounding box, keeping only points inside it, so a
     snow cap or a rock face fills as a solid patch of
     dots instead of a traced outline. Every sampled
     point still passes clampRange, so jitter can never
     push a dot outside the skyline */
  function inPoly(poly, x, y){
    var inside = false, i, j;
    for (i=0, j=poly.length-1; i<poly.length; j=i++){
      var xi=poly[i][0], yi=poly[i][1], xj=poly[j][0], yj=poly[j][1];
      if (((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/(yj-yi)+xi)) inside = !inside;
    }
    return inside;
  }
  function sampleFill(poly, n, colour){
    var minx=1e9, miny=1e9, maxx=-1e9, maxy=-1e9, i;
    for (i=0;i<poly.length;i++){
      if (poly[i][0]<minx) minx=poly[i][0];
      if (poly[i][0]>maxx) maxx=poly[i][0];
      if (poly[i][1]<miny) miny=poly[i][1];
      if (poly[i][1]>maxy) maxy=poly[i][1];
    }
    var out=[], tries=0;
    while (out.length<n && tries<n*60){
      tries++;
      var p={x:minx+Math.random()*(maxx-minx), y:miny+Math.random()*(maxy-miny)};
      if (!inPoly(poly, p.x, p.y)) continue;
      p.x+=gauss()*0.9; p.y+=gauss()*0.9;
      clampRange(p);
      if (colour) p.c=colour;
      out.push(p);
    }
    /* a thin facet must never come back short: top up
       from its own centroid, which is inside it by
       construction for these convex-ish shapes */
    var cx=0, cy=0;
    for (i=0;i<poly.length;i++){ cx+=poly[i][0]; cy+=poly[i][1]; }
    cx/=poly.length; cy/=poly.length;
    while (out.length<n){
      var q={x:cx+gauss()*2, y:cy+gauss()*2};
      clampRange(q);
      if (colour) q.c=colour;
      out.push(q);
    }
    return out;
  }
  /* SPARSE shares (?v=50, the </> style): the dense
     fills are cut back so no part is a dense band —
     the skyline plus the base 58% (a crisp core plus a
     narrow shoulder on the skyline, like the trail
     figure, and an evenly spaced row on the base), the
     gold snow caps 10%, the gold rock faces 12%, the
     terracotta ridges the rest (~20%). At FIG_NEED 240
     the skyline reads at ~16px spacing, like the </> */
  var nEdge = Math.round(COUNT*0.58);
  var nSnow = Math.round(COUNT*0.10);
  var nFacet = Math.round(COUNT*0.12);
  var nRidge = Math.max(0, COUNT - nEdge - nSnow - nFacet);
  /* the base: a fixed slice of the edge share, its dots
     placed one per even cell along the straight base
     line with NO jitter at all — the old base was
     sampled at random along two overlapping paths (the
     closed skyline and a second base stroke) and
     jittered like the slopes, so its dots clumped into
     knots and scattered off the line; these stand in
     one even row exactly on y=140, on the silhouette's
     own boundary by construction */
  var nBase = Math.round(nEdge*0.18);
  var nSky = Math.max(0, nEdge - nBase);
  var sCore = Math.round(nSky*0.75);
  var edge = samplePaths(skyPaths, 0.9, sCore)
    .concat(samplePaths(skyPaths, 3.4, Math.max(0, nSky - sCore)));
  edge.forEach(clampRange);
  var base = [], bk;
  for (bk=0; bk<nBase; bk++){
    base.push({x:-300 + (bk + 0.5)*(600/nBase), y:140});
  }
  var snow = [];
  SNOW.forEach(function(cap, ci){
    snow = snow.concat(sampleFill(cap, Math.round(nSnow/SNOW.length) + (ci===0 ? nSnow - Math.round(nSnow/SNOW.length)*SNOW.length : 0), "#ffd23f"));
  });
  var facet = [];
  FACETS.forEach(function(f, fi){
    facet = facet.concat(sampleFill(f, Math.round(nFacet/FACETS.length) + (fi===0 ? nFacet - Math.round(nFacet/FACETS.length)*FACETS.length : 0), "#ffd23f"));
  });
  var ridge = samplePaths(ridgePaths, 1.0, nRidge);
  ridge.forEach(clampRange);
  return edge.concat(base, snow, facet, ridge);
}
function shapePeakTargets(){
  var zone = hobbyZone("hobi-hiking");
  if (!zone) return null;
  return fitIntoZone(shapePeak(), zone, 8);
}
/* KEAHLIAN WEB: the code symbol < / > in local
   coordinates (984 wide, 460 tall), left to right:
   a "<" bracket on the left, a "/" slash in the
   middle, a ">" bracket on the right. Each glyph is
   drawn as a DOUBLE stroke (a bold main stroke plus a
   parallel companion 32 units out, the same bold
   treatment the old single ">" wore) so the symbol
   reads big and firm instead of small and thin.
   shapeCodeTargets fits it whole into a TOP zone as a
   BACKGROUND watermark behind the heading, lead and
   skill rows — the "<" tip lands near the title /
   left skill rows, the "/" sits in the middle, the
   ">" lands near the right edge — and morph.js draws
   it dim (alphaMul 0.35) so the text stays clearly
   readable. No tip crosses the screen edge: the zone
   runs to the right edge but fitIntoZone pads it a
   further 10px, and the companion stroke (32 local
   units past each main tip) is what sets the fitted
   box, so the main tips stop just inside the screen.
   Particle count is unchanged: samplePaths defaults
   to COUNT, which setShape sets from FIG_NEED.code
   (300 desktop) */
function shapeCode(){
  var paths=[
    /* "<" — tip pointing left, arms to the right */
    {pts:[[-220,-230],[-460,0],[-220,230]], w:2.7},
    {pts:[[-252,-230],[-492,0],[-252,230]], w:1.0},
    /* "/" — bottom-left to top-right */
    {pts:[[-50,230],[50,-230]], w:2.7},
    {pts:[[-18,230],[82,-230]], w:1.0},
    /* ">" — tip pointing right, arms to the left */
    {pts:[[220,-230],[460,0],[220,230]], w:2.7},
    {pts:[[252,-230],[492,0],[252,230]], w:1.0}
  ];
  return samplePaths(paths, 1.2);
}
function shapeCodeTargets(){
  var sec = document.getElementById("keahlian");
  if (!sec) return null;
  /* TOP background zone (?v=47, from the user's red
     sketch on a 1919x945 screenshot): the symbol
     sits in the TOP of the screen, not centred —
     zone x 27.5%..100% of the width, y 0..70% of
     the height, so its centre is at 63.75% wide,
     35% high. The zone's left edge is at 27.5%,
     not 30%, because the companion stroke sticks
     32 local units past each main tip: with the
     fit that puts the "<" main tip at ~30.3% wide
     and the ">" main tip at ~97.2% wide, while the
     fitted box itself (companion tips included)
     stays inside the screen, x ~28%..99.5% and
     y ~1%..69% at 1919x945. The "<" arms reaching
     ~50% wide, close to the "/" in the middle, are
     the sketch as drawn — not re-centred for
     symmetry. Behind the text (the particle canvas
     sits under .inner, and morph.js skips the
     text-avoidance clamp for "code", so the symbol
     is allowed to sit behind the heading, lead and
     skill rows — dimmed, never covering them).
     No DOM rect is measured, so entrance transforms
     cannot shrink or shift the zone. */
  var zone = { x0: W * 0.275, x1: W, y0: 0, y1: H * 0.70 };
  if (zone.x1 - zone.x0 < 260 || zone.y1 - zone.y0 < 140) return null;
  return fitIntoZone(shapeCode(), zone, 10);
}
/* HERO: a detailed dotted globe for the network behind
   the name, and a TRUE 3D one: every globe particle
   carries a vector in earth coordinates (unit sphere,
   absolute longitude and latitude), and each frame the
   draw loop projects those vectors through a slowly
   turning rotation, so the continents, the graticule
   and the route arcs rotate rigidly like a real ball.
   Points that turn onto the far hemisphere fade out
   at the limb instead of showing through the ball.
   Three layers, from the one pool: a graticule of
   meridians and parallels drawn on the sphere itself;
   the continents as fields of dots sampled inside
   simplified coastline polygons (LAND, [lon,lat]
   pairs); and hub cities ringed with dots and joined
   by lifted route arcs, the way an ISP backbone map
   is drawn. */
var LAND = [
  /* ===== REAL-MAP COASTLINES, [lon,lat] =====
     Every continent and its islands are separate
     polygons traced along their real coasts, so the
     dotted land reads as an actual world map as the
     ball turns: the Americas (missing before), a
     detailed Eurasia and Africa, and island groups
     on every continent drawn island by island. */
  /* Eurasia mainland: Iberia, Scandinavia, Siberia,
     Korea, China, Indochina, the Malay Peninsula,
     India, Arabia, the Levant and Anatolia */
  [[-9.5,36.9],[-9,38.8],[-8.9,41],[-9.3,43.5],[-7.5,43.8],[-4,48.4],[-1.5,46],[-1,49.5],[1.5,51],[3,53.3],[5,58],[7.5,57],[10,59],[18,56],[21,59.5],[24,59],[30,60],[28,66],[32,70],[45,68],[55,68.5],[66,69.5],[75,72.5],[85,73],[95,76],[105,77.5],[115,74],[125,72.5],[135,71.5],[145,71],[155,69.5],[165,69],[175,66],[178,65],[178,62],[170,60],[162,58],[158,52],[156,50],[150,45],[142,42],[141,39],[140,35.5],[137,34.8],[133,34],[129,33],[126.5,36],[126,38],[122.5,38.5],[122,31],[121,28],[118,25],[114,22.5],[110,20.5],[109,18.5],[108.5,14],[106.8,9],[104.5,8.5],[103.5,5.5],[101,3],[99,6],[98,10],[97.5,15],[95,16.5],[93,21],[91,22.5],[89,22],[86,20],[84,18.5],[80,15.5],[79,10],[77,8],[76,10.5],[74,15],[72,19],[69,22],[66,25],[61,25],[57,26.5],[54,26.5],[51,28],[49,30],[51,29],[55,26],[58,24],[59,22.5],[57,19],[55,17],[52,15],[49,13.5],[45,12.5],[43.5,12],[43,16],[40,20],[38,22],[36,24],[34.5,28],[34,31],[36,33],[36,36.5],[33,36],[30,36.3],[27,36.8],[23,36.5],[22,37],[23,38.5],[20,40],[19,42],[16,40],[15,38],[12,44],[10,44],[7.5,43.8],[3,42.5],[3,41.5],[0,39],[-2,36.8]],
  /* Italy, a separate boot */
  [[8,44],[10,44.2],[12,42.5],[14,41.2],[16,40.2],[18,40.5],[17.6,39.2],[16,38],[15.6,39.8],[13.5,41],[10.5,43.6],[8.4,44.1]],
  /* North America mainland, Alaska to Florida */
  [[-168,65.5],[-158,58.5],[-152,59],[-145,60],[-137,59],[-133,57],[-130,54],[-127,50],[-124,47],[-124,42],[-121,36],[-117,32.8],[-112,29],[-110,24],[-105,20],[-97,16.5],[-94,17.5],[-90,20],[-87,21.5],[-88,24],[-84,25],[-81,26],[-80,30],[-76,35],[-74,39.5],[-71,41],[-69,44],[-66,45],[-60,46],[-65,49],[-60,50],[-64,52],[-62,55],[-65,58],[-68,58.5],[-78,62],[-82,66],[-85,69],[-95,69],[-110,68],[-125,70],[-140,70],[-155,71],[-165,68]],
  /* Greenland */
  [[-45,60],[-42,62],[-40,65],[-32,68],[-22,70],[-20,73],[-25,76],[-35,78],[-50,77],[-58,74],[-55,70],[-53,65],[-52,61]],
  /* Newfoundland */
  [[-59,47],[-53,47.5],[-53,49.5],[-56,50],[-59,48.5]],
  /* Cuba and Hispaniola */
  [[-84.8,22],[-80,22.8],[-76,21.2],[-74.2,20.3],[-76,20.6],[-80,21.8],[-84.5,21.9]],
  [[-74.3,19.9],[-71.8,19.9],[-68.8,18.6],[-69.5,18.3],[-72,18.2],[-74.4,18.4]],
  /* South America */
  [[-79,9],[-77,7],[-80,5],[-80,0],[-81,-4],[-79,-7.5],[-76,-12],[-72,-17],[-70,-19],[-70,-24],[-70,-30],[-71,-35],[-73,-40],[-74,-46],[-74,-50],[-71,-54],[-68,-55],[-66,-52],[-68,-47],[-65,-42],[-62,-39],[-58,-35],[-52,-33],[-48,-28],[-41,-23],[-39,-18],[-39,-13],[-35,-8],[-38,-5],[-43,-2.5],[-50,0],[-54,3],[-58,7],[-62,10],[-68,11],[-72,12],[-76,10.5]],
  /* Africa mainland */
  [[-6,34.8],[-2,35],[3,36.8],[10,37.2],[11.2,33.9],[15,32.4],[20,32.2],[25,32],[30,31.3],[32.3,31],[34,27.8],[35.5,24],[37,22],[38.5,20],[39.5,15.5],[41,12],[43,11.8],[46,11],[51,11.8],[50.5,15],[48,14],[44,11.5],[42,7],[41,2],[40,-4],[39,-9],[38,-14],[36,-19],[35,-23],[33,-27],[31,-29.5],[28,-33],[25,-34],[20,-34.8],[18,-32.5],[17,-28],[15,-24],[13.5,-18],[12.5,-13],[13,-7],[11,-2],[9.5,3.5],[6,4.5],[2,6.3],[-3,5.2],[-7.5,4.4],[-11,6.8],[-13.5,7.8],[-16,12],[-17,14.8],[-16.5,19],[-16,23.5],[-15,27],[-13,29.5],[-9.8,31.5],[-8.8,33]],
  /* Madagascar */
  [[43.3,-16.2],[44.5,-16],[46.3,-15.3],[48,-13.5],[49.3,-14.2],[50.3,-15.9],[49.9,-18],[48.5,-20.5],[47.5,-22.5],[47,-24.3],[45.2,-25.5],[44,-24],[43.9,-21.5],[43.4,-19],[43.2,-17.3]],
  /* Britain and Ireland, separate islands */
  [[-5.7,50.1],[-3.5,50.7],[-1.8,50.8],[-0.9,50.8],[1.4,51.2],[1.3,52.9],[-0.5,54.5],[-2,57.6],[-4,58.6],[-5.2,58.3],[-7,57.3],[-8.2,55.2],[-6.5,55.2],[-5.6,54.4],[-4.7,53.3],[-5.3,51.9],[-5.1,50.1]],
  [[-10.4,51.7],[-8.3,51.6],[-6.2,52.2],[-5.6,53.4],[-6,54.2],[-8.2,54.3],[-10.1,54.2],[-10.3,53.5],[-10.2,52.1]],
  /* Iceland */
  [[-22.5,64],[-20,63.4],[-15.5,63.4],[-14,64.4],[-14.5,65.5],[-17,66.2],[-20,66.4],[-22.8,65.7],[-23.8,64.9]],
  /* Sardinia and Sicily */
  [[8.2,39],[9.5,39.2],[9.8,40.5],[9.2,41.2],[8.4,40.9],[8.1,39.9]],
  [[12.5,37.8],[13.8,37.6],[15.1,37.9],[15.7,38.2],[15.1,38.9],[13.9,38.1],[12.6,38.1]],
  /* Sri Lanka */
  [[79.8,9.4],[80.9,9.8],[81.9,8.6],[81.6,6.4],[80.9,5.9],[79.9,6],[79.7,7.5]],
  /* Sumatra: long diagonal island, pointed NW tip */
  [[95.3,5.6],[96.8,5.3],[98,4.2],[99.2,2.9],[100.4,1.6],[101.8,0.3],[103,-1.4],[104.3,-3],[105.3,-4.6],[105.8,-5.9],[104.9,-6.3],[103.4,-5.4],[101.6,-3.9],[100,-2.2],[98.6,-0.3],[97.3,1.7],[96,3.6],[95.2,4.9]],
  /* Borneo / Kalimantan: big round island */
  [[109.6,1.9],[109.2,3],[110.3,4.3],[112,4.9],[113.8,4.7],[116,5.9],[117.9,6.9],[119,5.1],[118.9,3.2],[118.3,1.2],[117.8,-1.2],[117.2,-3.3],[115.2,-3.9],[113,-3.4],[111,-2.9],[109.9,-1.6],[109.3,0.2]],
  /* Java: long thin island along the south of Borneo */
  [[105.4,-6.8],[107,-6.7],[108.6,-6.8],[110.3,-6.9],[112,-7.1],[113.6,-7.3],[114.6,-7.7],[114.4,-8.7],[112.6,-8.3],[110.5,-8],[108.3,-7.8],[106.5,-7.4],[105.6,-7.2]],
  /* Sulawesi, drawn as its four arms (K shape):
     north arm, south-east arm, south arm, centre */
  [[119.3,0.2],[120,1.2],[121.5,1.2],[123.5,0.7],[123,-0.2],[121.5,-0.3],[120.2,-0.6],[119.5,-0.3]],
  [[120.3,-1],[121.5,-1.8],[122.5,-3.2],[122.8,-4.5],[121.5,-5.2],[120.8,-3.8],[120.2,-2]],
  [[119.2,-1.5],[120,-2],[120.3,-4],[120.5,-5.6],[119.3,-5.5],[119,-3.5]],
  [[119.4,-0.5],[120.5,-0.8],[120.8,-2],[119.8,-2.2],[119.2,-1.2]],
  /* Bali, Lombok, Sumbawa, Flores, Sumba, Timor:
     the Lesser Sunda chain, island by island */
  [[114.4,-8.1],[115.1,-8],[115.7,-8.3],[115.3,-8.7],[114.5,-8.6]],
  [[116,-8.2],[116.6,-8.3],[116.5,-8.9],[115.9,-8.8]],
  [[116.9,-8.4],[118.8,-8.6],[119,-9.1],[117,-9]],
  [[119.3,-8.3],[121,-8.6],[122.8,-8.7],[122.5,-9.3],[120,-9.2],[119.2,-8.9]],
  [[118.9,-9.3],[120.5,-9.5],[120.3,-10.2],[119,-10.1]],
  [[123.5,-10.2],[125.5,-9.8],[127,-9.2],[128,-8.3],[127.3,-8.2],[125,-9.3],[123.8,-9.7]],
  /* Seram and Halmahera, the Maluku islands */
  [[128.2,-2.7],[130,-2.9],[129.8,-3.6],[128.3,-3.4]],
  [[127.5,0.8],[128.3,1.5],[128.6,0.5],[128.2,-0.5],[127.6,-0.2],[127.4,0.4]],
  /* Papua: main body and the Bird's Head, separate */
  [[132.5,-1.8],[136,-2.3],[139,-2.6],[142,-3],[145,-3.8],[147,-5.5],[149,-7.5],[150,-9.5],[150.5,-10.5],[147.5,-9.8],[144,-7.8],[140.5,-6.5],[137,-4.8],[134,-3.5],[132.8,-2.8]],
  [[130.3,-0.6],[131.5,-0.3],[132.6,-0.9],[132.4,-1.9],[131.2,-2.2],[130.2,-1.6],[129.8,-1]],
  /* Philippines, island by island: Luzon, Mindanao,
     Palawan, Panay, Negros-Cebu, Samar-Leyte */
  [[119.9,18.4],[120.7,18.3],[121.6,18.4],[122.2,17.2],[122.1,16.2],[121.6,14.5],[121.9,13.7],[121.2,13.6],[120.6,13.9],[120.9,14.6],[120.3,15.9],[119.9,16.8],[119.8,17.6]],
  [[122.1,7.8],[122.9,6.9],[124,6.9],[125.4,7.2],[126.2,7.4],[126.4,8.7],[126.3,9.7],[125.5,9.9],[124.6,9.2],[124.3,8.4],[123.7,8.9],[122.9,8.9],[122.2,8.4]],
  [[117,8.5],[118,9.5],[119.5,10.8],[120,11.8],[119.3,11.5],[118,10],[117.2,9]],
  [[122,10.5],[123,11.2],[122.8,11.8],[122,11.3]],
  [[122.8,9],[123.5,9.5],[124,10.5],[123.3,10.8],[122.9,9.8]],
  [[124.5,11],[125.5,12],[126,11.5],[125,10.5],[124.6,10.8]],
  /* Japan, island by island: Honshu, Kyushu,
     Hokkaido, Shikoku */
  [[130.9,32.7],[132,33.4],[133.3,34],[135,34.2],[136.8,34.6],[138.9,35],[140.3,35.7],[141,38],[141.5,40],[141.3,41.2],[140.4,40.9],[139.8,38.3],[139,37],[137.8,37.3],[136,35.5],[135.7,35.5],[133.3,35.5],[132.1,34.3],[130.9,33.9]],
  [[130,31],[130.7,31.4],[131.1,32.3],[131.9,33],[131.7,33.9],[130.8,33.7],[130.1,32.6],[129.9,31.6]],
  [[140.4,42.6],[141.7,42.3],[142.4,42],[143.7,42],[145.8,43.3],[145.4,44],[143.3,43.9],[141.9,44.4],[140.9,43.7],[140.3,43.3]],
  [[133.4,33.4],[134.2,33.4],[134.7,34],[134.2,34.2],[133.5,33.9]],
  /* Taiwan and Hainan */
  [[120,22.6],[121,25],[121.8,24],[121,22.8],[120.3,22.2]],
  [[108.8,18.3],[110.3,19.2],[110.5,20],[109,19.8]],
  /* Sakhalin and Kamchatka */
  [[142,46],[143,50],[142.5,54],[141.8,50],[141.9,46]],
  [[156,51],[159,55],[162,58],[160,60],[157,56],[156,52]],
  /* Australia mainland, detailed coast */
  [[113.5,-22],[113,-26],[115,-33.5],[115.5,-35],[118,-35],[122,-34],[126,-32.3],[129,-31.8],[132,-32],[135,-34.8],[137,-35.2],[138,-35.8],[139.5,-37],[141,-38.3],[144,-38.4],[146,-39],[149,-37.8],[150,-37],[151,-34],[153,-30.5],[153,-26],[152,-24],[150,-22.3],[149,-20],[147,-19],[146,-16],[144,-14],[142.5,-10.8],[142,-13.5],[142.2,-17],[141,-20.5],[140,-22],[139,-17.8],[136.8,-15],[136,-12],[135,-12.2],[132,-11.3],[130,-12.5],[127,-13.8],[124,-16.3],[122,-17],[119,-19.8],[117,-20.5],[114,-21.5]],
  /* Tasmania */
  [[145,-40.7],[147,-38.3],[148,-40.9],[146.8,-43.6],[145.3,-43.6],[144.7,-41.9]],
  /* New Zealand: North Island and South Island */
  [[173,-35.3],[174.8,-36.4],[175.9,-37],[178,-37.6],[178.3,-38.7],[176.9,-39.5],[176.3,-40.3],[174.8,-41.3],[174.3,-39.9],[173.9,-39],[173,-37.5],[172.7,-35.9]],
  [[167.5,-45.9],[168.4,-46.6],[169.8,-46.1],[171.2,-45.9],[172.7,-43.6],[173.9,-42.9],[174.3,-41.7],[173.1,-41.3],[171.6,-41.9],[169.2,-43.9],[167.9,-45.2],[166.6,-45.8]]
];
/* the globe's spin: globeRot grows a little every frame
   (see draw), one full turn in about forty seconds.
   globe3 holds the current hero pool's earth vectors. */
var globeRot = 0;
var globe3 = null;
/* where the ball sits on screen: the same anchor and
   size fitTargets gives the flat figures (right of the
   name on desktop, centred high on phones) */
function globeFrame(){
  var sg = Math.min(W,H) * (W<680 ? 0.80 : 0.74);
  return { cx: W<680 ? W/2 : W*0.71, cy: W<680 ? H*0.30 : H*0.40, R: sg/2 };
}
/* orthographic projection of an earth-frame vector:
   spin around the polar axis so the view centres on
   longitude 100E + globeRot (Asia and Indonesia start
   at the front, then the ball turns eastward), then
   the same 0.30 tilt the old flat equator ellipse
   used. Returns screen x/y plus z, the depth toward
   the viewer: z > 0 is the front hemisphere. */
function projectGlobe(v){
  var gf = globeFrame();
  var A = -(100*Math.PI/180 + globeRot);
  var cosA = Math.cos(A), sinA = Math.sin(A);
  var x1 = v.x*cosA + v.z*sinA;
  var z1 = -v.x*sinA + v.z*cosA;
  var sinT = 0.30, cosT = Math.sqrt(1-sinT*sinT);
  var y2 = v.y*cosT - z1*sinT;
  var z2 = v.y*sinT + z1*cosT;
  return { x: gf.cx + x1*gf.R, y: gf.cy - y2*gf.R, z: z2 };
}
/* TENTANG: the open book as a TRUE 3D ANIMATION, the
   same technique as the hero globe: every book particle
   carries a point in book space (x across the pages,
   y along the spine, z lifted by the page curvature),
   and each frame the draw loop projects those points
   through the book's live pose, so the whole book moves
   as one rigid object. The pose never sits still: the
   book floats up and down slowly, sways left and right
   (yaw), nods a little (pitch and roll), breathes —
   both pages swinging a few degrees open and closed
   around the spine on a slow six-second cycle (see
   projectBookPose) — and one loose
   page keeps turning from the right side over to the
   left and back again around the spine. Two colour
   techniques carry the form. GRADASI: each particle's
   colour is graded along a ramp from deep terracotta
   in the spine valley and at the cover edges, through
   the page's own terracotta, out to a warm light at
   the belly of each page where the light would catch,
   and the live projection shades by depth on top of
   that, so the pages read as curved volume, not flat
   shapes. KONTRAS: the cover outline and the spine are
   drawn in the darkest shade, the page interiors in
   the lightest, and the text lines in gold against
   those light pages, so the silhouette and the
   writing read at a glance against the dark stage. The cover also carries an underside
   offset, a real thickness that shows as the book
   sways, and the ribbon bookmark hangs below the
   spine, in the spine's own pure gold. */
var book3 = null;
/* BESAR PENUH DI KANAN ATAS: on desktop the book is
   sized to FILL the empty top-right zone of the Tentang
   screen — from just under the top edge down to just
   above the profile photo, and from just right of the
   heading to just inside the right edge — so it reads
   big and bold instead of floating in one corner of its
   zone. The zone is not guessed from viewport fractions:
   it is measured from the live rects of the heading and
   the photo frame, the same live-rect technique the
   photo frames themselves use, so the book fills
   whatever zone the real layout leaves empty at any
   window size and can never drift onto the heading, the
   photo or its particle ring. The divisors are the
   book's measured projected extents per unit of S
   (about 1.20 of S each side horizontally, 0.82 above
   centre and 0.88 below it, ribbon included), so the
   VISIBLE figure is what fills the zone, with a clear
   band of empty paper left on every side: 20px right of
   the heading, 14px inside the right edge, 12px under
   the top edge, and its lowest point held just above
   the photo's particle ring, which itself now rides
   just 5px above the frame. The pose is recomputed once per
   drawn frame and cached between the particles of that
   frame. On phones the centred watermark pose applies,
   and whenever the measured zone is too small to hold
   the book (stacked layouts, short windows) the pose
   falls back to the previous set-apart corner pose. */
var bookEls = null, bookFrameCache = null, bookFrameStamp = -1;
function bookFrame(){
  if (W < 760) return { cx: W/2, cy: H*0.50, S: Math.min(W*0.86/2.35, H*0.42/2.0) };
  if (bookFrameCache && bookFrameStamp === frame) return bookFrameCache;
  var out = null;
  if (!bookEls){
    var sec = document.getElementById("tentang");
    if (sec) bookEls = { head: sec.querySelector(".about-head h2"), photo: sec.querySelector(".sticker .frame") };
  }
  if (bookEls && bookEls.head && bookEls.photo){
    var hr = bookEls.head.getBoundingClientRect();
    var pr = bookEls.photo.getBoundingClientRect();
    if (hr.width > 40 && pr.width >= 40){
      var zl = hr.right + 20;
      var zr = W - 14;
      var zt = W < 1021 ? 68 : 12;
      var zb = pr.top - 22;
      var zw = zr - zl, zh = zb - zt;
      if (zw >= 240 && zh >= 170){
        var S = Math.min(zw/2.40, zh/1.70);
        out = {
          cx: zl + (zw - 2.40*S)/2 + 1.20*S,
          cy: zt + (zh - 1.70*S)/2 + 0.82*S,
          S: S
        };
      }
    }
  }
  if (!out){
    var tw = Math.min(W*0.26, 380), th = Math.min(H*0.34, 310);
    out = { cx: W*0.86, cy: H*0.19, S: Math.min(tw/2.35, th/2.0) };
  }
  bookFrameCache = out; bookFrameStamp = frame;
  return out;
}
/* project one book-space point through the live pose.
   Returns screen x/y plus zn, depth normalised 0..1
   (0 = far side, 1 = nearest the viewer), which the
   draw loop turns into shading and size. The pose
   math: the Tentang book floats, sways, nods and
   turns its loose page through bookFrame. */
function projectBookPose(v, bf){
  var x = v.x, y = v.y, z = v.z;
  /* BREATHING — the book opens and closes a little,
     like it is breathing: both pages swing slowly
     around the spine (the y axis at x=0) from fully
     open to slightly closed and back, on one smooth
     cosine cycle of about six seconds (360 frames at
     60fps, the same frame clock every other book
     motion uses). The swing is SMALL — at most about
     0.17 rad, under ten degrees — so the book never
     comes anywhere near closing, it just feels alive.
     Each page rotates RIGIDLY around the spine: the
     right page by +angle, the left page by -angle, so
     both outer edges lift toward the viewer together
     and settle back together. Because the rotation is
     applied HERE, in the one projection every book
     point passes through, and each point's travel
     grows with its distance from the spine, EVERYTHING
     drawn on a page travels with that page — cover
     outline and its underside, page outline, page
     interior, the four curved text lines and the loose
     turning page — while points on the spine itself
     (x near 0: the gold seam, the fold shadows, the
     ribbon) barely move, exactly as a real book's
     spine stays put while its pages breathe. The
     existing float, sway, nod and loose-page turn
     below are untouched and run on top of this. */
  var bAng = (0.5 - 0.5*Math.cos(frame*0.01745)) * 0.17;
  if (bAng > 0.0005 && x !== 0){
    var ba = x > 0 ? bAng : -bAng;
    var cB = Math.cos(ba), sB = Math.sin(ba);
    var bx = x*cB - z*sB, bz = x*sB + z*cB;
    x = bx; z = bz;
  }
  if (v.flip){
    /* the loose page turns around the spine (the y
       axis at x=0): a slow ping-pong, easing at both
       ends because it is driven by a cosine, with an
       extra curl that peaks mid-turn */
    var A = 0.42 * (0.5 - 0.5*Math.cos(frame*0.0085));
    var zn0 = A/0.42;
    z = z + Math.sin(zn0*Math.PI) * (v.u||0) * 0.10;
    var cA = Math.cos(A), sA = Math.sin(A);
    var fx = x*cA - z*sA, fz = x*sA + z*cA;
    x = fx; z = fz;
  }
  var yaw = Math.sin(frame*0.0075)*0.06;
  var cY = Math.cos(yaw), sY = Math.sin(yaw);
  var x1 = x*cY + z*sY, z1 = -x*sY + z*cY, y1 = y;
  var pitch = 0.16 + Math.sin(frame*0.0058 + 1.3)*0.03;
  var cP = Math.cos(pitch), sP = Math.sin(pitch);
  var y2 = y1*cP - z1*sP, z2 = y1*sP + z1*cP, x2 = x1;
  var roll = Math.sin(frame*0.0049)*0.018;
  var cR = Math.cos(roll), sR = Math.sin(roll);
  var x3 = x2*cR - y2*sR, y3 = x2*sR + y2*cR;
  var bob = Math.sin(frame*0.017)*7;
  var sway = Math.sin(frame*0.011)*4;
  /* depth normalised over the book's OWN z range (about
     -0.30 far to +0.38 near after the pose rotations),
     NOT over a globe-sized range: the old /1.95 window
     squeezed every book point into 0.36..0.62, so front
     and back dots shaded almost identically and the
     book read flat. Over its own range the belly of a
     page lands near 1 and the cover's back edge near 0,
     exactly the spread the globe gets from its sphere */
  var zn = (z2 + 0.30) / 0.68;
  if (zn < 0) zn = 0; if (zn > 1) zn = 1;
  return { x: bf.cx + x3*bf.S + sway, y: bf.cy - y3*bf.S + bob, z: zn };
}
function projectBook(v){ return projectBookPose(v, bookFrame()); }
/* the gradation ramp: deep terracotta in the shadowed
   places, warming through the accent, ending in the
   light warm shade of a page belly catching light */
function gradColor(g){
  /* BOLD Hero ramp: vivid terracotta running to a gold-lit
     highlight — the same five warm stops as the shared
     palette (?v=50), terracotta and gold only */
  var stops = [[0,"#e64a19"],[0.35,"#ff6b35"],[0.62,"#ff8c42"],[0.85,"#ffc61f"],[1,"#ffd23f"]];
  if (g < 0) g = 0; if (g > 1) g = 1;
  var a = stops[0], b = stops[stops.length-1], i;
  for (i=0;i<stops.length-1;i++){ if (g >= stops[i][0] && g <= stops[i+1][0]){ a = stops[i]; b = stops[i+1]; break; } }
  var t = (g - a[0]) / ((b[0]-a[0]) || 1);
  function ch(h, k){ return parseInt(h.substr(k, 2), 16); }
  var r = Math.round(ch(a[1],1) + (ch(b[1],1)-ch(a[1],1))*t);
  var gg = Math.round(ch(a[1],3) + (ch(b[1],3)-ch(a[1],3))*t);
  var bb = Math.round(ch(a[1],5) + (ch(b[1],5)-ch(a[1],5))*t);
  return "rgb("+r+","+gg+","+bb+")";
}
/* the BOOK's own ramp, tuned to the page it sits on:
   the cover end is a deep, saturated terracotta,
   warming through the site's terracotta accents and
   ending in the warm gold of the pages, so cover and
   pages contrast hard against each other while both
   stay in the site's own family: terracotta cover,
   gold pages, and the gold spine (GOLD, kept out of
   this ramp) between them */
function bookGrad(g){
  /* BOLD Tentang ramp: vivid terracotta warming to a
     gold highlight — the same five warm stops as the
     shared palette (?v=50), terracotta and gold only;
     olive and cream are gone, the spine seam and the
     ribbon stay GOLD */
  var stops = [[0,"#e64a19"],[0.28,"#ff6b35"],[0.52,"#ff8c42"],[0.76,"#ffc61f"],[1,"#ffd23f"]];
  if (g < 0) g = 0; if (g > 1) g = 1;
  var a = stops[0], b = stops[stops.length-1], i;
  for (i=0;i<stops.length-1;i++){ if (g >= stops[i][0] && g <= stops[i+1][0]){ a = stops[i]; b = stops[i+1]; break; } }
  var t = (g - a[0]) / ((b[0]-a[0]) || 1);
  function ch(h, k){ return parseInt(h.substr(k, 2), 16); }
  var r = Math.round(ch(a[1],1) + (ch(b[1],1)-ch(a[1],1))*t);
  var gg = Math.round(ch(a[1],3) + (ch(b[1],3)-ch(a[1],3))*t);
  var bb = Math.round(ch(a[1],5) + (ch(b[1],5)-ch(a[1],5))*t);
  return "rgb("+r+","+gg+","+bb+")";
}
function bookData(){
  var out = [];
  /* a point on one page's curved surface: u runs from
     the spine (0) to the outer edge (1), v from the
     bottom edge (-1) to the top edge (1); the surface
     lifts toward the viewer in a belly between the
     spine valley and the edge */
  /* page boundaries, like the simple open-book line
     drawing: each page SWEEPS UP toward its outer
     edge — the top edge rises clearly from the spine
     to the outer corner, the bottom edge lifts a
     little too — so the silhouette reads at once as
     two open pages, never as a rectangle. Left and
     right stay exact mirror images, spine upright
     at x=0. A point's y is interpolated between the
     two boundaries, so everything drawn on the page
     (text lines included) follows the same sweep. */
  function topY(u){ return 0.44 + 0.34*Math.pow(u, 1.35); }
  function botY(u){ return -0.46 + 0.20*u*u; }
  function pagePoint(side, u, v){
    var t = (v + 1) / 2;
    return {
      x: side * u * 1.02,
      y: botY(u) + t * (topY(u) - botY(u)),
      z: 0.085*Math.sin(u*Math.PI*0.5) * (1 - Math.abs(v)*0.22) - (1-u)*0.02
    };
  }
  function coverPoint(side, u, v){
    /* cover: the same swept outline as the pages,
       just a hair larger on every side and one flat
       depth behind them — thin and neat, a clean
       silhouette line, not a heavy frame */
    var t = (v + 1) / 2;
    return {
      x: side * u * 1.09,
      y: (botY(u) - 0.055) + t * ((topY(u) + 0.055) - (botY(u) - 0.055)),
      z: -0.05
    };
  }
  function push(p, c, flip, u, txt, sz){
    /* outline, text and spine dots sit on a TIGHTER
       jitter (0.004) than the rest, so their strokes
       stay crisp and tegas even at their larger size;
       interior and shadow dots keep the looser 0.007 */
    var jt = sz ? 0.004 : 0.007;
    p.x += gauss()*jt; p.y += gauss()*jt; p.z += gauss()*0.007;
    out.push({x:p.x, y:p.y, z:p.z, c:c, flip:!!flip, u:(u===undefined ? 0 : u), txt:!!txt, sz:(sz||1)});
  }
  /* trace one page outline (top, outer, bottom edges)
     at a given inset and colour grade; sz is the dot
     size factor for the stroke (bold outlines > 1) */
  function tracePage(side, inset, g, flip, total, sz){
    var n = Math.max(6, Math.round(total/3)), i, u, v;
    for (i=0;i<n;i++){ u = i/n; push(pagePoint(side, inset + (1-inset*2)*u, 1-inset), bookGrad(g), flip, u, false, sz); }
    for (i=0;i<n;i++){ v = 1 - i/n*2; push(pagePoint(side, 1-inset, v*(1-inset)), bookGrad(g), flip, 1, false, sz); }
    for (i=0;i<n;i++){ u = 1 - i/n; push(pagePoint(side, inset + (1-inset*2)*u, -(1-inset)), bookGrad(g), flip, u, false, sz); }
  }
  var i, k, side, u, v;
  /* --- cover outline: the deep terracotta shade, the
     silhouette everything else sits inside. BOLD: it
     takes a much larger share of the pool than before
     (0.19) and its dots are the biggest in the book
     (sz 1.55), packed tight along the outline, so the
     cover line reads thick and tegas at a glance --- */
  for (k=0;k<Math.round(COUNT*0.19);k++){
    side = Math.random() < 0.5 ? -1 : 1;
    var seg = Math.random();
    if (seg < 0.4){ u = Math.random(); push(coverPoint(side, u, 1), bookGrad(0), false, u, false, 1.55); }
    else if (seg < 0.65){ v = Math.random()*2-1; push(coverPoint(side, 1, v), bookGrad(0), false, 1, false, 1.55); }
    else { u = Math.random(); push(coverPoint(side, u, -1), bookGrad(0), false, u, false, 1.55); }
  }
  /* --- cover thickness AND the shadow beneath it:
     the underside line sits further down and further
     back than before and is drawn in the ramp's
     darkest shade, and under it a second, softer band
     of darkest dots spreads below the bottom edge —
     together they read as a thick, dark shadow under
     the cover, the depth cue that grounds the book
     the way the globe's dark limb grounds the ball --- */
  for (k=0;k<Math.round(COUNT*0.05);k++){
    side = Math.random() < 0.5 ? -1 : 1;
    var cp = coverPoint(side, Math.random(), -1);
    cp.y -= 0.045; cp.z -= 0.09;
    push(cp, bookGrad(0), false, 0, false, 1.3);
    if (Math.random() < 0.35){
      var cp2 = coverPoint(side, 1, Math.random()*2-1);
      cp2.x += side*0.014; cp2.z -= 0.09;
      push(cp2, bookGrad(0), false, 1, false, 1.3);
    }
  }
  for (k=0;k<Math.round(COUNT*0.04);k++){
    side = Math.random() < 0.5 ? -1 : 1;
    var sh = coverPoint(side, Math.random(), -1);
    sh.y -= 0.075 + Math.random()*0.055;
    sh.z -= 0.13;
    push(sh, bookGrad(0), false, 0, false, 1.2);
  }
  /* --- page outlines: ONE trace per page, in the
     deep terracotta grade (0.20) against the cover.
     BOLD like the cover: a larger share (0.115 per
     page) of bigger dots (sz 1.4), so the page edge
     is a thick, tegas line of its own. There is still
     deliberately no second inset trace inside it:
     cover line plus page line is exactly the double
     edge the simple line drawing shows, and a third
     parallel trace is what used to thicken the border
     into a heavy band that read as a solid frame --- */
  tracePage(-1, 0, 0.20, false, Math.round(COUNT*0.115), 1.4);
  tracePage(1, 0, 0.20, false, Math.round(COUNT*0.115), 1.4);
  /* --- page interiors: only a whisper of dots inside
     each page, graded to the gold end of the
     ramp (0.80..1.00) so the page surface itself
     reads warm gold against the terracotta cover,
     and the pages stay near-empty paper like the line
     drawing — the outline and the text lines alone
     carry the figure --- */
  for (k=0;k<Math.round(COUNT*0.010);k++){
    side = Math.random() < 0.5 ? -1 : 1;
    u = 0.08 + Math.random()*0.86; v = Math.random()*1.7 - 0.85;
    var g = 0.80 + 0.20*Math.sin(u*Math.PI*0.78) - Math.abs(v)*0.04;
    push(pagePoint(side, u, v), bookGrad(g), false, u, false, 0.85);
  }
  /* --- text lines: gold on the light pages
     (kontras), each line following the page curve.
     Flagged txt: in a morph these particles trail the
     cover and page particles and land last, so the
     lines never print before the book itself --- */
  /* exactly THREE text lines per page, spaced WIDE
     apart (0.48 of the page height between lines,
     against 0.33 when there were four); because
     pagePoint interpolates each line's height between
     the swept page boundaries, every line curves WITH
     its page, rising toward the outer edge just like
     the lines in the line drawing */
  /* FAR-APART lines: the three lines per page now stand
     0.54 of the page height apart (0.62 / 0.08 / -0.46,
     widened from 0.56 / 0.08 / -0.40), so the text-line
     group sits far from the page edges above and below
     it and morph paths between lines run longer, while
     every line still stays inside its page */
  var lineV = [0.62, 0.08, -0.46];
  /* SHORT, SPARSE, EVEN text lines: each line runs
     only from u 0.24 to u 0.74 (half the page width,
     against 0.70 before), and its dots are NOT thrown
     at random along it — each line gets the same fixed
     count of dots, one per equal slot along the line
     with only a whisper of jitter, so the dots march
     evenly spaced and can never pile into the tangled
     clumps (mruyel) that random sampling produced.
     Far fewer dots than before (9 per line, 54 in all,
     against a 0.235 share of the pool) and a touch
     smaller (sz 1.35), in the same bright gold
     (#ffd23f) that reads as print on the dark page */
  var TXT_U0 = 0.24, TXT_U1 = 0.74, TXT_PER = 9, li2, n2;
  for (side=-1; side<=1; side+=2){
    for (li2=0; li2<lineV.length; li2++){
      for (n2=0; n2<TXT_PER; n2++){
        u = TXT_U0 + (n2 + 0.5)/TXT_PER*(TXT_U1 - TXT_U0) + gauss()*0.005;
        v = lineV[li2] + gauss()*0.005;
        push(pagePoint(side, u, v), "#ffd23f", false, u, true, 1.35);
      }
    }
  }
  /* --- spine valley: a dark vertical seam where the
     pages dive and meet, plus its two shadow lines --- */
  for (k=0;k<Math.round(COUNT*0.115);k++){
    v = Math.random()*2 - 1;
    /* spine dead centre at x=0, upright and clear —
       and now WIDER and BRIGHTER: the gold is no
       longer a hairline of dots at exactly x=0 but a
       real band, its dots spread across ±0.042 with
       the biggest size in the book (sz 1.6) in the
       vivid GOLD, flanked by its two shadow lines
       pushed out to ±0.09 in the deepest terracotta,
       so the spine reads as a broad, glowing gold
       column down the middle of the book, top to
       bottom, standing proud of a deep fold shadow.
       It spans the full page height at the centre,
       from the bottom boundary (-0.46) to the top
       (0.44), exactly like the globe's axis. */
    var isGold = Math.random() < 0.80;
    var off = isGold ? (Math.random()*2-1)*0.056 : (Math.random() < 0.5 ? -1 : 1)*(0.082 + Math.random()*0.016);
    push({x:off, y:-0.01 + v*0.45, z:0.07 + Math.abs(off)*0.4}, isGold ? GOLD : bookGrad(0), false, 0, false, 1.8);
  }
  /* --- spine fold shadow: two wider, sunken lines
     flanking the seam, darkest shade and pushed back
     in z, so the fold where the pages dive into the
     spine reads as a deep groove and the gold seam
     between them stands proud of it --- */
  for (k=0;k<Math.round(COUNT*0.035);k++){
    v = Math.random()*2 - 1;
    side = Math.random() < 0.5 ? -1 : 1;
    /* fold shadow now in deep terracotta (#e64a19),
       flanking the gold seam */
    push({x:side*0.135, y:-0.01 + v*0.45, z:-0.035}, "#e64a19", false, 0, false, 1.3);
  }
  /* --- ribbon bookmark: a THIN, STRAIGHT ribbon
     hanging from the centre spine below the book, in
     the book's own GOLD, the exact colour of the spine
     seam above it, so it reads as the spine's own
     marker continuing below the book, never as a
     foreign green-yellow blob. The old ribbon failed
     three ways at once: its dots were thrown at random
     inside a wide band (±0.056, as wide as the whole
     gold spine), so they piled into a shapeless clump;
     its old greens clashed with the book; and its
     mixed glyphs at mixed sizes swelled unevenly.
     This one is a fixed lattice, laid out dot by dot
     with NO randomness at all: two straight columns
     only ±0.016 apart (a third of the old width), nine
     rows at one exact vertical step (0.030, wider than
     the spread pass's 0.024 minimum, so the spread
     cannot shove a dot out of line), every dot the
     same size factor (sz 1.0) flagged eq, which makes
     setShape give it one fixed size and one settled
     circle glyph instead of the random size band and
     the five-glyph mix. It is pushed straight into
     out, bypassing push(), so no jitter touches its
     spacing either. The bottom row leaves the centre
     out and drops its two corner dots one extra step,
     the clean V notch a ribbon ends in. --- */
  var RIB_X = 0.016, RIB_Y0 = -0.50, RIB_STEP = 0.030, RIB_ROWS = 9, ribRow, ribSide;
  for (ribRow=0; ribRow<RIB_ROWS; ribRow++){
    for (ribSide=-1; ribSide<=1; ribSide+=2){
      out.push({x:ribSide*RIB_X, y:RIB_Y0 - ribRow*RIB_STEP, z:0.09, c:GOLD, flip:false, u:0, txt:false, sz:1.0, eq:true});
    }
  }
  for (ribSide=-1; ribSide<=1; ribSide+=2){
    out.push({x:ribSide*RIB_X, y:RIB_Y0 - RIB_ROWS*RIB_STEP, z:0.09, c:GOLD, flip:false, u:0, txt:false, sz:1.0, eq:true});
  }
  /* --- the loose page that turns: outline, a light
     belly field and one text line, all flagged flip
     so projectBook swings them around the spine --- */
  tracePage(1, 0.02, 0.45, true, Math.round(COUNT*0.05), 1.3);
  for (k=0;k<Math.round(COUNT*0.005);k++){
    u = 0.08 + Math.random()*0.86; v = Math.random()*1.7 - 0.85;
    push(pagePoint(1, u, v), bookGrad(0.80 + 0.20*Math.sin(u*Math.PI*0.78)), true, u, false, 0.85);
  }
  /* the loose page's single line follows the same
     sparse, even pattern: seven dots, one per equal
     slot, at the middle line's height */
  for (k=0;k<7;k++){
    u = 0.26 + (k + 0.5)/7*0.46 + gauss()*0.005; v = lineV[1] + gauss()*0.005;
    push(pagePoint(1, u, v), "#ffd23f", true, u, true, 1.35);
  }
  /* top up along the OUTLINES, TEXT LINES and SPINE
     only — never with interior fill: any remaining
     particles reinforce the crisp silhouette, the
     curved text lines and the centre seam, so the
     pages stay light and empty inside no matter the
     pool size */
  var txtTop = 0;
  while (out.length < COUNT){
    side = Math.random() < 0.5 ? -1 : 1;
    var pick = Math.random();
    if (pick < 0.36){
      /* a point on a page outline: top, outer or bottom edge */
      var seg2 = Math.random();
      if (seg2 < 0.4){ u = Math.random(); push(pagePoint(side, u, 1), bookGrad(0.20), false, u, false, 1.4); }
      else if (seg2 < 0.65){ v = Math.random()*2-1; push(pagePoint(side, 1, v), bookGrad(0.20), false, 1, false, 1.4); }
      else { u = Math.random(); push(pagePoint(side, u, -1), bookGrad(0.20), false, u, false, 1.4); }
    } else if (pick < 0.58){
      /* a point on the cover outline */
      var seg3 = Math.random();
      if (seg3 < 0.4){ u = Math.random(); push(coverPoint(side, u, 1), bookGrad(0), false, u, false, 1.55); }
      else if (seg3 < 0.65){ v = Math.random()*2-1; push(coverPoint(side, 1, v), bookGrad(0), false, 1, false, 1.55); }
      else { u = Math.random(); push(coverPoint(side, u, -1), bookGrad(0), false, u, false, 1.55); }
    } else if (pick < 0.66){
      /* a point on one of the three curved text lines:
         only a small share of the top-up lands here, so
         the lines stay sparse, and a golden-ratio
         sequence spreads these extra dots evenly along
         the short line instead of letting them clump */
      v = lineV[(Math.random()*lineV.length)|0] + gauss()*0.005;
      u = TXT_U0 + ((txtTop*0.61803)%1)*(TXT_U1 - TXT_U0);
      txtTop++;
      push(pagePoint(side, u, v), "#ffd23f", false, u, true, 1.35);
    } else {
      /* a point on the widened gold spine band or its shadow lines */
      v = Math.random()*2 - 1;
      var isGold2 = Math.random() < 0.80;
      var off2 = isGold2 ? (Math.random()*2-1)*0.056 : (Math.random() < 0.5 ? -1 : 1)*(0.082 + Math.random()*0.016);
      push({x:off2, y:-0.01 + v*0.45, z:0.07 + Math.abs(off2)*0.4}, isGold2 ? GOLD : bookGrad(0), false, 0, false, 1.8);
    }
  }
  /* SPREAD: a gentle minimum-distance pass in book
     space, so dots that piled onto the same spot of an
     outline, a text line or the spine band are eased
     apart and every stroke reads evenly dotted */
  spread3(out, 0.024, 2, 0.010, false);
  return out;
}
/* BIODATA: the identity card as a TRUE 3D ANIMATION,
   the same technique as the globe and the book: every
   card particle carries a point in card space (x across
   the card, y up its face, z toward the viewer) and each
   frame the draw loop projects those points through the
   card's live pose, so the whole card moves as one solid
   object.
   LIVELY CARD (the current design): the card is drawn
   with the same five-glyph mix as every other screen —
   bulat, wajik, kotak, segitiga, bintang in equal
   shares (see SHAPE_MIX in config.js) — in near-uniform
   sizes with only a whisper of jitter, and the
   neighbour link web is ON for this screen but tuned
   thinner and sparser than the book's (see
   particles.js), so the strokes themselves stay the
   clear subject: one thin rounded frame, two tiny
   outline clips on the top edge, a person silhouette
   on the left drawn as a bare outline (a round head
   ring over a shoulder arc, no fill), THREE data lines
   on the right, each a SINGLE straight row of evenly
   spaced dots, and a slim base bar below the card. No
   back-thickness outline and no shadow band: extra
   layers only piled the strokes up.
   Colours stay graded as on the book: the frame and the
   base bar in the deepest terracotta, the silhouette in
   light terracotta, the data lines in bright gold
   and the clips in a calm muted gold, so the person and
   the writing read at a glance on the dark ground. The
   pose still floats and sways gently as one rigid
   object and the silhouette still breathes (see
   projectIdCardPose); because the motion is rigid, the
   straight lines stay straight while the card moves. */
var idcard3 = null;
/* PEKERJAAN: the network as a TRUE 3D CLUSTER, the same
   technique as the globe, the book and the card: every
   network particle carries a point in cluster space
   (x, y, z inside a unit ball) and each frame the draw
   loop projects those points through the cluster's live
   pose, so the whole web turns in space as one volume.
   The model follows the reader's 3D reference: BALLS of
   uneven sizes scattered through a roughly spherical
   volume — a dense core, mid balls around it, small
   balls and lone satellite dots at the rim — joined by
   thin straight links between near neighbours in 3D,
   never by screen-space chance. Depth does the 3D
   work: front balls project larger and brighter, back
   balls smaller and dimmer, with a gentle perspective
   swell, so the cluster reads as a ball of network,
   not a flat diagram. Colours stay in the site's warm
   family (the network palette: terracotta and gold) —
   only the FORM is borrowed from the reference. */
var network3 = null;
var networkRot = 0;
var networkFrameCache = null, networkFrameStamp = -1;
/* the cluster's stage pose: STRETCHED TALL AND NOW
   WIDE, as the reader marked with a red box on two
   Pekerjaan screenshots — the figure must run "sampai
   sini", all the way down the right side of the screen
   (from just under the top edge, ~2% of the height, to
   below the photo, level with the task strip, ~92%),
   and now also "sampai kesamping", all the way to the
   SIDES of that same box: from its left edge (~52% of
   the width) to the screen's right edge (~98%). The
   first fix stretched only the VERTICAL reach: the
   centre dropped to mid-screen (47.5% of the height)
   and projectNetwork stretches the projected Y by
   NET_YS, so the turning volume reads as a tall
   ellipsoid instead of a ball that ended three
   quarters of the way down. This fix adds the matching
   HORIZONTAL reach: the centre moves to the box's own
   centre (~75.5% of the width) and projectNetwork
   stretches the projected X by NET_XS (1.42 on
   desktop), so the web's bulk — not just its few
   extreme rim dots — fills the box side to side and
   the wide empty lane between the cluster and the
   right edge is gone. The base scale S shrinks a touch
   (R/1.12 -> R/1.16) and NET_YS rises (1.22 -> 1.26) to
   compensate, so the vertical reach the reader already
   approved stays exactly where it was while the width
   grows by roughly a third. The components did NOT
   grow with either stretch: the node radii in
   networkData stay in the same small cluster units as
   before (see networkData) — only the distances
   between the balls, and so the whole figure, are
   stretched. On phones the same idea applies softer
   (centre 40% high, stretches 1.25 tall / 1.18 wide),
   behind the stacked content as a watermark. */
var NET_YS = 1.26;
var NET_XS = 1.42;
function networkFrame(){
  if (networkFrameCache && networkFrameStamp === frame) return networkFrameCache;
  var gf = (typeof globeFrame === "function") ? globeFrame() : { cx: W*0.71, cy: H*0.40, R: Math.min(W, H)*0.37 };
  var out = (W < 680)
    ? { cx: W/2, cy: H*0.40, S: gf.R / 1.16 }
    : { cx: W*0.755, cy: H*0.475, S: gf.R / 1.16 };
  networkFrameCache = out; networkFrameStamp = frame;
  return out;
}
/* project one cluster-space point through the live pose:
   a slow turn around the vertical axis (networkRot, about
   one turn in thirty seconds), a fixed downward tilt so
   the top of the ball tips toward the viewer, a whisper
   of roll, and a mild perspective divide. Returns screen
   x/y plus z, depth normalised 0..1 (0 = far side,
   1 = nearest the viewer), and the perspective factor,
   which the draw loop folds into the dot's size. */
function projectNetwork(v){
  var nf = networkFrame();
  var cA = Math.cos(networkRot), sA = Math.sin(networkRot);
  var x1 = v.x*cA + v.z*sA;
  var z1 = -v.x*sA + v.z*cA;
  var y1 = v.y;
  var tilt = 0.42 + Math.sin(frame*0.006)*0.06;
  var cT = Math.cos(tilt), sT = Math.sin(tilt);
  var y2 = y1*cT - z1*sT;
  var z2 = y1*sT + z1*cT;
  var roll = Math.sin(frame*0.0045)*0.05;
  var cR = Math.cos(roll), sR = Math.sin(roll);
  var x3 = x1*cR - y2*sR, y3 = x1*sR + y2*cR;
  var persp = 2.9/(2.9 - z2);
  var zn = (z2 + 1.15)/2.3;
  if (zn < 0) zn = 0; if (zn > 1) zn = 1;
  /* the box stretch: Y is scaled by NET_YS (1.26
     desktop, 1.25 on phones) and X by NET_XS (1.42
     desktop, 1.18 on phones), so the cluster fills the
     reader's marked box top-to-bottom — down past the
     photo to the task strip — AND side-to-side, out to
     the box's left edge and the screen's right edge,
     while its ball sizes and its depth shading stay
     exactly as they were; a ball's own width and height
     stretch with the space between balls, which at
     these small radii reads as the same small ball
     standing further from its neighbours, not as a
     bigger component */
  var ys = (W < 680) ? 1.25 : NET_YS;
  var xs = (W < 680) ? 1.18 : NET_XS;
  return { x: nf.cx + x3*nf.S*persp*xs, y: nf.cy - y3*nf.S*persp*ys, z: zn, persp: persp };
}
/* the cluster's nodes in cluster space: forty-two
   hand-scattered balls — and forty-two is the CEILING
   (MAX_NODES_NETWORK), not a starting point: the count
   is capped so the component count can never creep up
   and weigh the page down. Thirty originals, deliberately
   uneven — no rows, no columns, no symmetry — one big
   core, three more big hubs, a mid shell and a small-ball
   rim; then TWELVE extra SMALL balls (tier 0, radius
   0.021 against the small balls' 0.033), most of them
   scattered through the LOWER half and around the rim,
   so when the tall stretch (NET_YS) pulls the volume
   down past the photo the lower region is populated by
   these small elements instead of standing empty. The
   turning volume never shows a flat side */
var NETWORK3_NODES = [
  [0,0,0,3],[0.40,0.30,0.36,3],[-0.45,0.32,-0.26,3],[0.02,0.10,0.52,3],
  [0.16,-0.50,0.32,2],[-0.32,-0.44,-0.36,2],[0.66,0.06,-0.22,2],
  [-0.68,0.10,0.32,2],[0.06,0.66,0.16,2],[-0.10,-0.16,0.66,2],[0.52,-0.28,0.48,2],
  [0.26,0.10,-0.66,1],[0.84,0.44,0.26,1],[-0.86,0.58,-0.10,1],
  [0.74,-0.58,0.10,1],[-0.76,-0.64,0.20,1],[0.32,0.88,-0.30,1],
  [-0.36,0.84,0.42,1],[0.94,-0.16,-0.36,1],[-0.94,-0.20,-0.30,1],
  [0.48,-0.86,-0.26,1],[-0.58,-0.88,-0.16,1],[0.10,0.36,0.82,1],
  [-0.54,0.48,0.58,1],[0.58,0.64,0.58,1],[0.00,-0.74,0.58,1],
  [-0.92,0.82,0.28,1],[0.92,0.80,-0.28,1],[-0.20,0.92,0.60,1],[0.68,0.88,0.42,1],
  /* the twelve SMALL elements (tier 0), lower half first */
  [0.20,-1.02,0.30,0],[-0.28,-1.00,-0.34,0],[0.55,-0.82,0.38,0],[-0.62,-0.80,0.32,0],
  [0.02,-1.06,-0.10,0],[0.80,-0.48,-0.38,0],[-0.90,-0.44,0.46,0],[0.28,-0.62,-0.74,0],
  [0.94,0.16,0.40,0],[-0.96,0.32,-0.40,0],[0.40,0.94,0.28,0],[0.10,-0.38,0.92,0]
];
function networkData(){
  /* node radii in CLUSTER units, deliberately SMALL:
     the cluster itself is now globe-sized (see
     networkFrame), so a radius that read right in the
     old small pose would balloon on screen. At the
     globe's scale these radii keep each ball at roughly
     the on-screen size it already had — the big hubs
     about 36px across, the small balls about 20px — so
     what changed is the space BETWEEN the balls, never
     the balls themselves */
  var nodes = NETWORK3_NODES.slice(0, MAX_NODES_NETWORK).map(function(n){
    return {x:n[0], y:n[1], z:n[2], tier:n[3], r: n[3]===3 ? 0.062 : (n[3]===2 ? 0.047 : (n[3]===1 ? 0.033 : 0.021))};
  });
  /* links: every node joins its nearest neighbours IN
     3D (four for the big hubs, three for the rest), so
     the web is a true spatial triangulation — triangles
     and long diagonals through the volume, like the
     reference — and a node left nearly isolated still
     gets its two nearest, so no ball floats unconnected */
  var links = [], seen = {}, i, j;
  function addLink(a, b){
    if (a === b) return;
    var k = a < b ? a + "_" + b : b + "_" + a;
    if (seen[k]) return;
    seen[k] = 1; links.push([a, b]);
  }
  for (i=0;i<nodes.length;i++){
    var ds = [];
    for (j=0;j<nodes.length;j++){
      if (j === i) continue;
      var dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y, dz = nodes[j].z - nodes[i].z;
      ds.push([dx*dx + dy*dy + dz*dz, j]);
    }
    ds.sort(function(a, b){ return a[0] - b[0]; });
    var deg = nodes[i].tier === 3 ? 4 : (nodes[i].tier === 0 ? 2 : 3);
    for (var t=0; t<deg && t<ds.length; t++) addLink(i, ds[t][1]);
  }
  /* the link ceiling (MAX_LINKS_NETWORK): with 42 nodes
     at these degrees the web naturally lands well under
     it; the slice is only a guarantee, so the connector
     count — and the per-frame web cost — is bounded no
     matter how the node list evolves */
  if (links.length > MAX_LINKS_NETWORK) links.length = MAX_LINKS_NETWORK;
  var degCount = nodes.map(function(){ return 0; });
  links.forEach(function(l){ degCount[l[0]]++; degCount[l[1]]++; });
  for (i=0;i<nodes.length;i++){
    if (degCount[i] >= 2) continue;
    var ds2 = [];
    for (j=0;j<nodes.length;j++){
      if (j === i) continue;
      var ex = nodes[j].x - nodes[i].x, ey = nodes[j].y - nodes[i].y, ez = nodes[j].z - nodes[i].z;
      ds2.push([ex*ex + ey*ey + ez*ez, j]);
    }
    ds2.sort(function(a, b){ return a[0] - b[0]; });
    for (var t2=0; t2<2 && t2<ds2.length; t2++){
      var before = links.length;
      addLink(i, ds2[t2][1]);
      if (links.length > before){ degCount[i]++; degCount[ds2[t2][1]]++; }
    }
  }
  var pal = palettes.network;
  function nodeColor(nd, idx){ return nd.tier === 3 ? GOLD : pal[idx % pal.length]; }
  var out = [];
  /* --- link strands: about half the pool runs along the
     3D links, hub links sampled denser, in pale gold so
     the strands read as thin connectors behind the balls --- */
  var linkPool = [];
  links.forEach(function(l){
    var reps = (nodes[l[0]].tier === 3 || nodes[l[1]].tier === 3) ? 2 : 1;
    for (var k=0;k<reps;k++) linkPool.push(l);
  });
  /* REALLOCATED shares, same total budget (the caps
     above forbid growing it): links drop 48% -> 40% and
     balls 44% -> 36%, and the freed ~24% is spent on the
     SMALL elements below — small rim satellites and fine
     dust through the volume — so the taller figure reads
     fuller, especially in its new lower half, at exactly
     the same particle cost as before */
  var linkTarget = Math.round(COUNT*0.40);
  for (i=0;i<linkTarget && linkPool.length;i++){
    var lk = linkPool[(Math.random()*linkPool.length)|0];
    var na = nodes[lk[0]], nb = nodes[lk[1]], tt = Math.random();
    out.push({
      x: na.x + (nb.x - na.x)*tt + gauss()*0.018,
      y: na.y + (nb.y - na.y)*tt + gauss()*0.018,
      z: na.z + (nb.z - na.z)*tt + gauss()*0.018,
      c: Math.random() < 0.72 ? "#ffd23f" : pal[(Math.random()*pal.length)|0],
      sz: 1.02
    });
  }
  /* --- the balls themselves: about two fifths of the pool
     settles into the node balls, weighted toward the big
     hubs — most dots on or near each ball's surface, the
     rest filling its volume, so each node reads as a
     solid shaded sphere once depth sizes and dims it --- */
  var ballPool = [];
  nodes.forEach(function(nd, idx){
    var reps = nd.tier === 3 ? 3 : (nd.tier === 2 ? 2 : 1);
    for (var k2=0;k2<reps;k2++) ballPool.push(idx);
  });
  var ballTarget = Math.round(COUNT*0.36);
  for (i=0;i<ballTarget && ballPool.length;i++){
    var nidx = ballPool[(Math.random()*ballPool.length)|0];
    var nd2 = nodes[nidx];
    var th = Math.random()*6.2832, ph = Math.acos(rand(-1, 1));
    var rad = nd2.r * (Math.random() < 0.55 ? (0.82 + Math.random()*0.18) : Math.sqrt(Math.random())*0.82);
    var sph = Math.sin(ph);
    out.push({
      x: nd2.x + rad*sph*Math.cos(th),
      y: nd2.y + rad*Math.cos(ph),
      z: nd2.z + rad*sph*Math.sin(th),
      c: nodeColor(nd2, nidx),
      sz: nd2.tier === 3 ? 1.15 : (nd2.tier === 2 ? 1.02 : (nd2.tier === 1 ? 0.90 : 0.78))
    });
  }
  /* --- the SMALL elements: the remaining ~24% of the
     SAME budget, alternating between two kinds, both
     deliberately tiny (sz 0.50-0.90, against the balls'
     0.90-1.15 and the old satellites' 1.45):
       · small rim satellites — single small dots on a
         loose outer shell, drifting around the rim;
       · fine dust — tiny dots scattered through the
         whole volume, so the stretched lower half and
         the gaps between balls carry a light speckle
         instead of standing empty.
     Neither kind adds a single particle beyond COUNT:
     they ARE the pool's remainder, just spent small --- */
  var smallFlip = false;
  while (out.length < COUNT){
    smallFlip = !smallFlip;
    var th2 = Math.random()*6.2832, ph2 = Math.acos(rand(-1, 1)), sph2 = Math.sin(ph2);
    if (smallFlip){
      var rr = 0.82 + Math.random()*0.32;
      out.push({
        x: rr*sph2*Math.cos(th2),
        y: rr*Math.cos(ph2),
        z: rr*sph2*Math.sin(th2),
        c: pal[(Math.random()*pal.length)|0],
        sz: 0.62 + Math.random()*0.28
      });
    } else {
      var rd = Math.pow(Math.random(), 0.6)*1.05;
      out.push({
        x: rd*sph2*Math.cos(th2),
        y: rd*Math.cos(ph2),
        z: rd*sph2*Math.sin(th2),
        c: pal[(Math.random()*pal.length)|0],
        sz: 0.50 + Math.random()*0.18
      });
    }
  }
  /* SPREAD: a gentle minimum-distance pass in cluster
     space, so dots piled inside the densest balls ease
     apart and the volume reads evenly dotted */
  spread3(out, 0.034, 2, 0.016, false);
  return out;
}
/* KOPI: the coffee cup as a TRUE 3D OBJECT, the same
   technique as the globe, the book, the card and the
   network cluster — this replaces the old flat cup
   outline, which sampled thin 2D strokes into a wide,
   shallow zone and fell apart into orange scribbles
   across the Kopi paragraph (two tent-like peaks over
   the word "Kopi", a horizontal streak through the
   text, fragments at the bottom). Every cup particle
   now carries a point in cup space (x across, y up,
   z toward the viewer) on a real volume: a tapered
   body (wide rim, narrow base) with a coffee surface
   disc inside the rim, a closed handle loop standing
   off the body's right side in depth, a small foot,
   a round saucer disc underneath, and three thick
   steam plumes that RISE from the rim in a continuous
   loop — climbing, curling wider, swelling and
   dissolving above the cup, then starting again at
   the coffee — so the cup always reads as a cup of
   coffee that is still steaming ("masih berasap").
   Each frame the draw loop projects the points
   through the cup's live pose — a gentle yaw sway
   (never a full spin, so the handle stays on the
   right), a downward pitch so the coffee surface
   reads as an ellipse, a slow float — with perspective
   and depth shading, so the front of the cup stands
   big and bright while the back dims through it,
   exactly like the globe's far hemisphere.
   PLACEMENT + CONTRAST: the reader allowed the figure
   behind the text as long as the colours contrast so
   the words stay readable. The cup is therefore sized
   like the hero globe and centred in the left half of
   the Kopi screen, passing behind the text block; its
   palette stays in deep terracotta and gold, dimmed to
   0.35 like every other figure — and the Kopi text
   carries a dark halo in CSS, so the words stay crisp
   over the faint dotted cup. No text-avoidance clamp
   applies to this figure any more. */
var cup3 = null;
function cupFrame(){
  var gf = (typeof globeFrame === "function") ? globeFrame() : { cx: W*0.71, cy: H*0.40, R: Math.min(W, H)*0.37 };
  /* the pose sits a touch lower and a touch smaller
     than before, so the tall steam plume that now
     rises well above the rim (see cupData/projectCup)
     stays on screen at the top while the saucer still
     clears the deck controls at the bottom */
  return (W < 680)
    ? { cx: W/2, cy: H*0.50, S: gf.R / 1.42 }
    : { cx: W*0.315, cy: H*0.64, S: gf.R / 1.42 };
}
/* the CUP's own ramp: deep terracotta in the shaded
   places, warming through terracotta and gold to a
   gold-lit highlight — the same five warm stops as the
   shared palette (?v=50), so the figure contrasts with
   the words passing over it */
function cupGrad(g){
  var stops = [[0,"#e64a19"],[0.30,"#ff6b35"],[0.55,"#ff8c42"],[0.80,"#ffc61f"],[1,"#ffd23f"]];
  if (g < 0) g = 0; if (g > 1) g = 1;
  var a = stops[0], b = stops[stops.length-1], i;
  for (i=0;i<stops.length-1;i++){ if (g >= stops[i][0] && g <= stops[i+1][0]){ a = stops[i]; b = stops[i+1]; break; } }
  var t = (g - a[0]) / ((b[0]-a[0]) || 1);
  function ch(h, k){ return parseInt(h.substr(k, 2), 16); }
  var r = Math.round(ch(a[1],1) + (ch(b[1],1)-ch(a[1],1))*t);
  var gg = Math.round(ch(a[1],3) + (ch(b[1],3)-ch(a[1],3))*t);
  var bb = Math.round(ch(a[1],5) + (ch(b[1],5)-ch(a[1],5))*t);
  return "rgb("+r+","+gg+","+bb+")";
}
function projectCupPose(v, cf){
  var x = v.x, y = v.y, z = v.z;
  /* steam alpha/size envelope: 1 for the solid cup; the
     steam branch below overwrites them per point, and
     the draw loop folds them into depthA/depthS, so a
     steam dot can fade and swell as it climbs without
     the cup body ever being affected */
  var steamSA = 1, steamSS = 1;
  /* STEAM THAT IS STILL RISING ("masih berasap"): a
     steam point does not sit at a fixed height — it
     loops. Its stored st (0..1 along its wisp) advances
     with the frame clock, so the dot continuously
     climbs from just above the coffee (y 0.40) to high
     above the rim (y 1.42), curling wider in an S the
     higher it gets, swelling as the plume expands, then
     fading out at the top and starting again at the
     rim — the cup reads as freshly poured and still
     steaming, never as a frozen squiggle. The envelope:
     fade in over the first stretch off the coffee,
     full through the middle, dissolve over the top
     third; size grows ~0.75x -> ~1.7x up the plume. */
  if (v.steam && v.st !== undefined){
    var cyc = v.st + frame*0.0028;
    cyc = cyc - Math.floor(cyc);
    y = 0.40 + cyc*1.02;
    x = (v.bx||0)
      + Math.sin(cyc*5.8 + (v.ph||0)) * 0.09 * (0.35 + cyc*0.9)
      + Math.sin(frame*0.013 + (v.ph||0)) * 0.012;
    z = (v.bz||0) + Math.cos(cyc*4.2 + (v.ph||0)) * 0.03 * (0.4 + cyc);
    if (cyc < 0.14) steamSA = 0.25 + 0.75*(cyc/0.14);
    else if (cyc > 0.62) steamSA = 1 - 0.82*((cyc - 0.62)/0.38);
    steamSS = 0.75 + cyc*0.95;
  } else if (v.steam){
    var sw = Math.sin(frame*0.021 + y*4.2 + (v.ph||0)) * 0.05 * Math.max(0, y - 0.35);
    x += sw; z += Math.cos(frame*0.017 + y*3.4 + (v.ph||0)) * 0.02 * Math.max(0, y - 0.35);
  }
  /* yaw sway kept NARROW (±0.30 rad, was ±0.46): at the old
     swing the handle rotated far enough in depth to sink
     behind the body and the cup's silhouette smeared —
     at ±0.30 the cup still turns and breathes in 3D, but
     the handle stays visibly planted on the right side
     and the tapered profile never collapses */
  var yaw = Math.sin(frame*0.0072)*0.30 - 0.06;
  var cY = Math.cos(yaw), sY = Math.sin(yaw);
  var x1 = x*cY + z*sY, z1 = -x*sY + z*cY, y1 = y;
  var pitch = 0.34 + Math.sin(frame*0.0053 + 1.2)*0.05;
  var cP = Math.cos(pitch), sP = Math.sin(pitch);
  var y2 = y1*cP - z1*sP, z2 = y1*sP + z1*cP, x2 = x1;
  var roll = Math.sin(frame*0.0046)*0.022;
  var cR = Math.cos(roll), sR = Math.sin(roll);
  var x3 = x2*cR - y2*sR, y3 = x2*sR + y2*cR;
  var bob = Math.sin(frame*0.016)*6;
  var sway = Math.sin(frame*0.010)*3.5;
  var persp = 2.9/(2.9 - z2);
  var zn = (z2 + 1.05)/2.10;
  if (zn < 0) zn = 0; if (zn > 1) zn = 1;
  return { x: cf.cx + x3*cf.S*persp + sway, y: cf.cy - y3*cf.S*persp + bob, z: zn, persp: persp, sa: steamSA, ss: steamSS };
}
function projectCup(v){ return projectCupPose(v, cupFrame()); }
function cupData(){
  var out = [];
  function push(x, y, z, c, sz, steam, ph){
    out.push({x:x + gauss()*0.008, y:y + gauss()*0.008, z:z + gauss()*0.008, c:c, sz:(sz||1), steam:!!steam, ph:(ph||0)});
  }
  var i, th, t, r, y;
  /* THE MODEL IS BUILT AT ITS FULL REFERENCE SIZE,
     NOT TO COUNT. COUNT is the whole pool — figure
     PLUS the photo-frame dots — and the MAX_COUNT cap
     can leave fewer figure slots (COUNT minus the
     frame plan) than the model has points. The parts
     below are generated in array order — body, rim and
     coffee first, handle, foot, saucer and steam
     last — so a plain in-order hand-out stranded
     everything built past the slot count: the screen
     showed a wall, a rim and a coffee disc and nothing
     else, which is why the figure never read as a
     steaming cup. setShape therefore hands this model
     out by STRIDING evenly through it (see the cup
     branch there): N stays the full reference size
     (FIG_NEED.cup, phone-scaled exactly as
     desiredCount scales it), and every part below —
     steam included — keeps its proportional share of
     however many slots the cap leaves. */
  var N = (W < 680) ? Math.round(FIG_NEED.cup*0.6) : FIG_NEED.cup;
  if (N > COUNT) N = COUNT;
  /* --- body surface: a tapered cup wall, wide at the
     rim (r 0.84 at y 0.25) narrowing to the base
     (r 0.58 at y -0.52), dotted all the way around so
     the wall reads as a volume when it sways: front
     dots grade bright, back dots grade deep --- */
  var nBody = Math.round(N*0.26);
  for (i=0;i<nBody;i++){
    y = rand(-0.52, 0.24); t = (y + 0.52)/0.76; r = 0.58 + 0.26*t; th = Math.random()*6.2832;
    push(Math.cos(th)*r, y, Math.sin(th)*r, cupGrad(0.22 + 0.58*(Math.sin(th)*0.5 + 0.5) + 0.16*t), 1.0);
  }
  /* --- rim: the wide mouth, a bold bright DOUBLE
     ring on top of the wall — an outer ring at the
     wall's own radius and a second ring just inside
     it, so the mouth reads as a thick clay lip, the
     cup's clearest silhouette --- */
  var nRim = Math.round(N*0.11);
  for (i=0;i<nRim;i++){
    th = Math.random()*6.2832; r = (i % 2 ? 0.84 : 0.775) + Math.random()*0.02;
    push(Math.cos(th)*r, 0.25, Math.sin(th)*r, cupGrad(0.88 + Math.random()*0.12), 1.5);
  }
  /* --- coffee surface: the dark brew disc just inside
     the rim, seen as an ellipse through the pitch —
     deep terracotta with a lighter swirl, never bright
     enough to fight the text --- */
  var nCoffee = Math.round(N*0.10);
  for (i=0;i<nCoffee;i++){
    th = Math.random()*6.2832; r = 0.74*Math.sqrt(Math.random());
    var swirl = Math.sin(th*2 + r*6) > 0.25;
    push(Math.cos(th)*r, 0.245, Math.sin(th)*r, swirl ? "#ff8c42" : (r < 0.3 ? "#e64a19" : "#ff6b35"), 0.95);
  }
  /* --- handle: a closed loop standing off the body's
     right side — an outer ellipse (its left edge lands
     ON the wall at x 0.72) plus a smaller inner ellipse,
     both with real z thickness, so the loop reads as a
     solid ear of clay as the cup sways in depth --- */
  var nHandle = Math.round(N*0.11);
  for (i=0;i<nHandle;i++){
    var inner = Math.random() < 0.30;
    var hr = inner ? 0.19 : 0.30;
    th = Math.random()*6.2832;
    push(1.02 + Math.cos(th)*hr, -0.13 + Math.sin(th)*hr, (Math.random()-0.5)*0.10, cupGrad(0.68 + Math.random()*0.25), inner ? 1.1 : 1.35);
  }
  /* --- foot: the short stem under the base --- */
  var nFoot = Math.round(N*0.04);
  for (i=0;i<nFoot;i++){
    th = Math.random()*6.2832; y = rand(-0.66, -0.54);
    push(Math.cos(th)*0.44, y, Math.sin(th)*0.44, cupGrad(0.32 + Math.random()*0.2), 1.0);
  }
  /* --- saucer: a round disc under the foot, drawn in
     the cup's own x-z plane (a real horizontal disc,
     so the pitch foreshortens it into an ellipse). It
     is drawn as RINGS ONLY — a bold outer rim and one
     inner ring, no scattered fill: with fill, the
     disc's dots spread through the whole projected
     ellipse and read as debris trailing under the cup
     instead of a saucer; as two clean ellipses the
     saucer reads at once, the same trick as the cup's
     own double rim ring above --- */
  var nSaucer = Math.round(N*0.14);
  for (i=0;i<nSaucer;i++){
    th = Math.random()*6.2832;
    r = (i % 3 ? 0.98 : 0.78) + Math.random()*0.02;
    push(Math.cos(th)*r, -0.72 + r*r*0.05, Math.sin(th)*r, cupGrad(0.55 + Math.random()*0.3), 1.3);
  }
  /* --- steam: THREE THICK PLUMES, the figure's
     signature — the cup must read as a cup of coffee
     that is STILL STEAMING. The steam share more than
     triples (8% -> 24% of the figure, ~150 dots at
     desktop size, ~50 per plume) and each plume is a
     widening column, not a hairline: a dot's sideways
     scatter grows with its height along the wisp
     (st), so the plume is narrow where it leaves the
     coffee and billows as it climbs. Each dot stores
     its wisp base (bx, bz), its height along the wisp
     (st) and the wisp phase (ph); projectCupPose then
     loops st upward forever (see there), so the
     plumes continuously rise, curl, swell and dissolve
     above the rim in the one bright gold — pale smoke
     against the dark stage, clearly apart from the
     deep terracotta cup under it --- */
  var nSteam = Math.round(N*0.24);
  for (i=0;i<nSteam;i++){
    var k = i % 3, bx = -0.34 + k*0.34;
    t = Math.random();
    var plumeW = 0.015 + t*0.11;
    var sox = gauss()*plumeW, soz = gauss()*0.02;
    var sCol = Math.random() < 0.3 ? "#ffd23f" : (Math.random() < 0.25 ? "#ffc61f" : "#ffd23f");
    push(bx + sox, 0.40 + t*1.02, soz, sCol, 1.05, true, k*2.1);
    var sp = out[out.length-1];
    sp.st = t; sp.bx = bx; sp.bz = soz; sp.ph = k*2.1;
  }
  /* top up on the body wall, so the volume never thins */
  while (out.length < N){
    y = rand(-0.52, 0.24); t = (y + 0.52)/0.76; r = 0.58 + 0.26*t; th = Math.random()*6.2832;
    push(Math.cos(th)*r, y, Math.sin(th)*r, cupGrad(0.22 + 0.58*(Math.sin(th)*0.5 + 0.5) + 0.16*t), 1.0);
  }
  spread3(out, 0.030, 2, 0.014, false);
  return out;
}
/* BIG, HIGH AND ON THE LEFT, EXACTLY AS TALL AS THE
   TITLE: on desktop the card is fitted into the shared
   header band beside the Biodata title — the title sits
   on the RIGHT, so the zone runs from the ledger's left
   edge to just left of the heading, and from the TAG's
   top (the title block's own top) down to just above
   the ledger's divider line — measured from the live
   rects of the tag, the heading and the ledger, the
   same live-rect technique as bookFrame(), then parked
   flush against the zone's top-LEFT corner, so the
   card's left side lines up exactly with the ledger
   rows and the photo below them and the top-right
   corner stays empty. Because the zone IS the title
   block's own band, the card and the title stand the
   same height and the same size, their tops align, and
   both end on the same line above the ledger, so each
   stands at exactly the same distance from the first
   (Nama) row. The title itself was enlarged and
   stacked on two lines in CSS to fill this band, so
   the card that fills it reads BIG again instead of
   the small squint it shrank to when the band was
   measured from the one-line heading alone. Because
   the zone ends above the ledger, the card can never
   drift onto the Nama row or any other ledger text at
   any window size. On phones the centred watermark
   pose applies, and whenever the measured zone is too
   small the pose falls back to the set-apart corner
   pose mirrored in fitTargets. */
var idcardEls = null, idcardFrameCache = null, idcardFrameStamp = -1;
function idcardFrame(){
  if (W < 760) return { cx: W/2, cy: H*0.34, S: Math.min(W*0.94/2.12, H*0.44/1.98) };
  if (idcardFrameCache && idcardFrameStamp === frame) return idcardFrameCache;
  var out = null;
  if (!idcardEls){
    var sec = document.getElementById("biodata");
    if (sec) idcardEls = { tag: sec.querySelector(".tag"), head: sec.querySelector("h2"), ledger: sec.querySelector(".ledger") };
  }
  if (idcardEls && idcardEls.head && idcardEls.ledger){
    var hr = idcardEls.head.getBoundingClientRect();
    var lr = idcardEls.ledger.getBoundingClientRect();
    if (hr.width > 40 && lr.width > 40){
      /* the zone's left edge is the LEDGER's left edge,
         so the card's left side lines up exactly with
         the ledger rows and the photo below them */
      var zl = lr.left;
      /* the zone's right edge stops 20px left of the
         heading, which now sits on the right: a clear
         band of empty paper always separates the card
         from the title beside it */
      var zr = hr.left - 20;
      /* THE CARD ZONE: the zone starts at the TAG's top
         — the very top of the title block — and ends
         just above the ledger's divider, so the card
         spans the title block's full height plus its
         gap to the divider and lands its bottom on the
         divider's own line, exactly where the title
         column ends. The 10px buffer keeps the card's
         lowest point (its floating base bar, plus the
         pose's gentle bob) clear of the divider and the
         first row under it */
      var tr = idcardEls.tag ? idcardEls.tag.getBoundingClientRect() : null;
      var zt = Math.max(6, (tr && tr.height > 4) ? tr.top : hr.top);
      var zb = lr.top - 10;
      var zw = zr - zl, zh = zb - zt;
      if (zw >= 150 && zh >= 95){
        var S = Math.min(zw/2.12, zh/1.98);
        out = {
          cx: zl + 1.06*S,
          cy: zt + 0.99*S + Math.min(4, Math.max(0, (zh - 1.98*S)/2)),
          S: S
        };
      }
    }
  }
  if (!out){
    var tw = Math.min(W*0.36, 450), th = Math.min(H*0.33, 322);
    out = { cx: W*0.185, cy: H*0.165, S: Math.min(tw/2.12, th/1.98) };
  }
  idcardFrameCache = out; idcardFrameStamp = frame;
  return out;
}
/* project one card-space point through the live pose.
   Returns screen x/y plus z, depth normalised 0..1
   (0 = far side, 1 = nearest the viewer), which the
   draw loop turns into shading and size with the same
   globe-strength coefficients the book uses, so a dot
   facing the viewer is big and bright while one turned
   to the side or the back shrinks and dims hard. */
function projectIdCardPose(v, cf){
  var x = v.x, y = v.y, z = v.z;
  /* BREATHING SILHOUETTE: the person alone pulses —
     head and shoulders swell and settle around their
     own centre (-0.52, -0.02 in card space, the middle
     of the enlarged outline-only silhouette idcardData
     now draws) on a slow
     sine, about three and a half seconds a breath, by
     at most three percent, with a whisper of extra
     lift toward the viewer at the swell's peak. The
     frame, the data lines and the base bar never take
     this scale: only the silhouette breathes, exactly
     as only the book's pages breathe around its spine.
     Because the pulse is applied here, in the one
     projection every card point passes through, the
     head ring and the shoulder outline breathe
     together. */
  if (v.person){
    var pu = 1 + Math.sin(frame*0.030)*0.030;
    x = -0.52 + (x + 0.52)*pu;
    y = -0.02 + (y + 0.02)*pu;
    z = z + (pu - 1)*0.7;
  }
  /* the card's idle pose: a gentle sway (yaw) wide
     enough that the back thickness and the shadow
     keep showing, a small nod (pitch) and roll, and
     a slow float up and down with a slight drift —
     the same family of motion as the book's, only
     the book additionally opens and closes */
  var yaw = Math.sin(frame*0.0072)*0.13;
  var cY = Math.cos(yaw), sY = Math.sin(yaw);
  var x1 = x*cY + z*sY, z1 = -x*sY + z*cY, y1 = y;
  var pitch = 0.10 + Math.sin(frame*0.0055 + 1.1)*0.035;
  var cP = Math.cos(pitch), sP = Math.sin(pitch);
  var y2 = y1*cP - z1*sP, z2 = y1*sP + z1*cP, x2 = x1;
  var roll = Math.sin(frame*0.0047)*0.020;
  var cR = Math.cos(roll), sR = Math.sin(roll);
  var x3 = x2*cR - y2*sR, y3 = x2*sR + y2*cR;
  var bob = Math.sin(frame*0.016)*6.5;
  var sway = Math.sin(frame*0.010)*3.5;
  /* depth normalised over the card's OWN z range, so
     the front face lands near 1 and the back thickness
     near 0 — the full spread the globe gets from its
     sphere and the book from its page curvature */
  var zn = (z2 + 0.34) / 0.68;
  if (zn < 0) zn = 0; if (zn > 1) zn = 1;
  return { x: cf.cx + x3*cf.S + sway, y: cf.cy - y3*cf.S + bob, z: zn };
}
function projectIdCard(v){ return projectIdCardPose(v, idcardFrame()); }
/* the CARD's own ramp, the same family as the book's:
   deep saturated terracotta at the shaded places,
   warming through the site's terracotta accents and
   ending in the warm gold of the card face, so frame
   and face contrast hard against each other while
   both stay in the site's own colours */
function cardGrad(g){
  /* BOLD Biodata ramp: vivid terracotta warming to bright
     gold — the same five warm stops as the shared
     palette (?v=50), terracotta and gold only */
  var stops = [[0,"#e64a19"],[0.28,"#ff6b35"],[0.52,"#ff8c42"],[0.76,"#ffc61f"],[1,"#ffd23f"]];
  if (g < 0) g = 0; if (g > 1) g = 1;
  var a = stops[0], b = stops[stops.length-1], i;
  for (i=0;i<stops.length-1;i++){ if (g >= stops[i][0] && g <= stops[i+1][0]){ a = stops[i]; b = stops[i+1]; break; } }
  var t = (g - a[0]) / ((b[0]-a[0]) || 1);
  function ch(h, k){ return parseInt(h.substr(k, 2), 16); }
  var r = Math.round(ch(a[1],1) + (ch(b[1],1)-ch(a[1],1))*t);
  var gg = Math.round(ch(a[1],3) + (ch(b[1],3)-ch(a[1],3))*t);
  var bb = Math.round(ch(a[1],5) + (ch(b[1],5)-ch(a[1],5))*t);
  return "rgb("+r+","+gg+","+bb+")";
}
function idcardData(){
  var out = [];
  function push(arr, o){
    /* LIVELY CARD: a point sits where its stroke puts
       it, at the even spacing the stroke's sampler
       gives it, with only a WHISPER of jitter (0.005
       card units, about a pixel on screen — far below
       the loose scatter the messy version had), so the
       lines stay straight and readable but no longer
       march like a ruled dotted ruler */
    arr.push({x:o.x + gauss()*0.005, y:o.y + gauss()*0.005, z:(o.z||0), c:o.c, person:!!o.person, txt:!!o.txt, sz:1, pin:!!o.pin});
  }
  /* the face bulges a whisper toward the viewer at its
     centre, so the flat front still shades as a gently
     curved surface under the pose rotations */
  function frontZ(x){ return 0.14 - Math.abs(x)*0.03; }
  function segLens(pts, closed){
    var lens = [], total = 0, n = closed ? pts.length : pts.length-1, i;
    for (i=0;i<n;i++){
      var a = pts[i], b = pts[(i+1)%pts.length];
      var L = Math.sqrt((b[0]-a[0])*(b[0]-a[0]) + (b[1]-a[1])*(b[1]-a[1]));
      lens.push(L); total += L;
    }
    return {lens:lens, total:total};
  }
  /* place exactly n points at EXACTLY equal arc-length
     distances along a polyline (closed or open), each
     offset by half a step so no corner collects a
     double dot: the sampler behind every clean stroke */
  function traceEq(pts, closed, n, fn){
    var sl = segLens(pts, closed), lens = sl.lens, total = sl.total, segs = lens.length, i;
    for (i=0;i<n;i++){
      var d = total*(i+0.5)/n, s = 0;
      while (s < segs-1 && d > lens[s]){ d -= lens[s]; s++; }
      var p0 = pts[s], p1 = pts[(s+1)%pts.length];
      var tt = lens[s] ? d/lens[s] : 0;
      fn(p0[0] + (p1[0]-p0[0])*tt, p0[1] + (p1[1]-p0[1])*tt);
    }
  }
  var i;
  /* --- the card outline: a clean rounded rectangle
     with one straight top edge. The two clips are NOT
     notches cut into this edge: they are separate small
     rectangles sitting ON the edge, drawn below --- */
  var outline = [[-0.86,0.78],[0.86,0.78]];
  for (i=0;i<=4;i++){ var ca = Math.PI/2 - i/4*Math.PI/2; outline.push([0.86 + Math.cos(ca)*0.14, 0.64 + Math.sin(ca)*0.14]); }
  outline.push([1.00,-0.64]);
  for (i=1;i<=4;i++){ var cb = 0 - i/4*Math.PI/2; outline.push([0.86 + Math.cos(cb)*0.14, -0.64 + Math.sin(cb)*0.14]); }
  outline.push([-0.86,-0.78]);
  for (i=1;i<=4;i++){ var cc = -Math.PI/2 - i/4*Math.PI/2; outline.push([-0.86 + Math.cos(cc)*0.14, -0.64 + Math.sin(cc)*0.14]); }
  outline.push([-1.00,0.64]);
  for (i=1;i<=4;i++){ var cd = Math.PI - i/4*Math.PI/2; outline.push([-0.86 + Math.cos(cd)*0.14, 0.64 + Math.sin(cd)*0.14]); }
  /* --- the person silhouette geometry: a round head
     (HX/HY/HR) over a shoulder dome (SY/SW/SH), sampled
     as fine polylines so traceEq can space their dots
     evenly. The head's bottom (HY-HR = 0.01) meets the
     shoulders' top (SY+SH = 0.06), so ring and arc join
     into one continuous figure --- */
  var HX = -0.52, HY = 0.22, HR = 0.21;
  var SY = -0.40, SW = 0.35, SH = 0.46;
  var headPts = [], arcPts = [];
  for (i=0;i<32;i++){ var ha = i/32*6.2832; headPts.push([HX + Math.cos(ha)*HR, HY + Math.sin(ha)*HR]); }
  for (i=0;i<=24;i++){ var sa = i/24*Math.PI; arcPts.push([HX + Math.cos(sa)*SW, SY + Math.sin(sa)*SH]); }
  /* --- the three data lines: three evenly spaced
     heights (0.36 / 0.05 / -0.26, one exact 0.31 rhythm),
     each a SINGLE straight row across the card's right
     half, in bright gold (#ffd23f), flagged txt
     so in a morph they land last, after the card itself
     has formed --- */
  /* FAR-APART lines: the three data lines now stand on
     a wider 0.37 rhythm (0.42 / 0.05 / -0.32, widened
     from 0.36 / 0.05 / -0.26), so the line group sits
     farther from the silhouette beside it and from the
     card frame above and below, with longer morph paths
     between the lines themselves */
  var lineY = [0.42, 0.05, -0.32];
  var lineX0 = -0.04, lineX1 = 0.86;
  /* --- the base bar: a slim rounded bar floating just
     below the card, drawn as its own closed outline in
     the darkest shade --- */
  var baseBar = [[-0.80,-0.93],[0.80,-0.93],[0.85,-0.99],[0.80,-1.05],[-0.80,-1.05],[-0.85,-0.99]];
  var CLIPGOLD = "#ffc61f";
  /* every stroke of the clean card, each with the
     polyline it follows and the dot it lays down */
  var strokes = [
    {pts:outline, closed:true, fn:function(x, y, arr){ push(arr, {x:x, y:y, z:frontZ(x), c:cardGrad(0)}); }},
    {pts:headPts, closed:true, fn:function(x, y, arr){ push(arr, {x:x, y:y, z:frontZ(HX) + 0.03, c:"#ff8c42", person:true, pin:true}); }},
    {pts:arcPts, closed:false, fn:function(x, y, arr){ push(arr, {x:x, y:y, z:frontZ(HX) + 0.03, c:"#ff8c42", person:true, pin:true}); }},
    {pts:[[HX-SW,SY],[HX+SW,SY]], closed:false, fn:function(x, y, arr){ push(arr, {x:x, y:y, z:frontZ(HX) + 0.03, c:"#ff8c42", person:true, pin:true}); }},
    {pts:baseBar, closed:true, fn:function(x, y, arr){ push(arr, {x:x, y:y, z:0.02, c:cardGrad(0.04)}); }}
  ];
  [-0.34, 0.34].forEach(function(ccx){
    var clipRect = [[ccx-0.05,0.82],[ccx+0.05,0.82],[ccx+0.05,0.74],[ccx-0.05,0.74]];
    strokes.push({pts:clipRect, closed:true, fn:function(x, y, arr){ push(arr, {x:x, y:y, z:frontZ(ccx) + 0.04, c:CLIPGOLD}); }});
  });
  lineY.forEach(function(ly){
    strokes.push({pts:[[lineX0,ly],[lineX1,ly]], closed:false, fn:function(x, y, arr){ push(arr, {x:x, y:ly, z:frontZ(0.41) + 0.01, c:"#ffd23f", txt:true}); }});
  });
  /* ONE spacing for the whole card: each stroke gets a
     dot count proportional to its length at a shared
     step of 0.052 card units, so the gap between
     neighbouring dots is the same on the frame, on the
     silhouette and on the data lines, wide enough that
     dots never overlap into clumps. Each stroke is
     sampled into its own list, then the lists are
     interleaved round-robin, so however many figure
     particles the pool hands this screen, every stroke
     is represented in the same proportion */
  var STEP = 0.052, lists = [];
  strokes.forEach(function(st){
    var arr = [];
    var n = Math.max(8, Math.round(segLens(st.pts, st.closed).total / STEP));
    traceEq(st.pts, st.closed, n, function(x, y){ st.fn(x, y, arr); });
    lists.push(arr);
  });
  var left = true;
  while (left){
    left = false;
    for (i=0;i<lists.length;i++){
      if (lists[i].length){ out.push(lists[i].shift()); left = true; }
    }
  }
  return out;
}
function globeData(){
  var i, j, k;
  function vecLL(lon, lat){
    var la = lat*Math.PI/180, lo = lon*Math.PI/180, c = Math.cos(la);
    return {x:c*Math.sin(lo), y:Math.sin(la), z:c*Math.cos(lo)};
  }
  /* a hair of 3D jitter, renormalised onto the sphere,
     so sampled dots do not sit on perfect rails */
  function jit(v, amt){
    var x=v.x+gauss()*amt, y=v.y+gauss()*amt, z=v.z+gauss()*amt;
    var m=Math.sqrt(x*x+y*y+z*z)||1;
    return {x:x/m, y:y/m, z:z/m};
  }
  var out = [];
  /* layer 1: the graticule ON the sphere itself, seven
     parallels and twelve meridians, so the wireframe
     turns together with the ball instead of staying
     painted on the screen */
  var grat = [];
  [-60,-40,-20,0,20,40,60].forEach(function(la){
    var n = Math.max(28, Math.round(96*Math.cos(la*Math.PI/180)));
    for (k=0;k<n;k++) grat.push(vecLL(k/n*360-180, la));
  });
  for (var mI=0;mI<12;mI++){
    for (k=0;k<72;k++) grat.push(vecLL(mI*30, -90 + k/72*180));
  }
  var gratTarget = Math.round(COUNT*0.16);
  for (i=0;i<gratTarget;i++){ var gv = jit(grat[(Math.random()*grat.length)|0], 0.0035); gv.c = gradColor(0.38 + Math.random()*0.27); out.push(gv); }
  /* layer 2: the continents. Polygons are picked weighted
     by area and points rejection-sampled inside them;
     every accepted point becomes an earth vector, so
     the landmasses themselves ride the rotation. */
  var areas=[], totalArea=0;
  LAND.forEach(function(poly){
    var a=0, mnx=1e9, mxx=-1e9, mny=1e9, mxy=-1e9;
    for (j=0;j<poly.length;j++){
      var p1=poly[j], p2=poly[(j+1)%poly.length];
      a += p1[0]*p2[1]-p2[0]*p1[1];
      if (p1[0]<mnx) mnx=p1[0];
      if (p1[0]>mxx) mxx=p1[0];
      if (p1[1]<mny) mny=p1[1];
      if (p1[1]>mxy) mxy=p1[1];
    }
    areas.push({a:Math.abs(a/2), mnx:mnx, mxx:mxx, mny:mny, mxy:mxy});
    totalArea += Math.abs(a/2);
  });
  function inPoly(poly, x, y){
    var inside=false;
    for (var a=0,b=poly.length-1; a<poly.length; b=a++){
      var xa=poly[a][0], ya=poly[a][1], xb=poly[b][0], yb=poly[b][1];
      if (((ya>y)!==(yb>y)) && (x < (xb-xa)*(y-ya)/(yb-ya)+xa)) inside=!inside;
    }
    return inside;
  }
  /* layer 2a: the COASTLINES themselves. Points are
     interpolated along every polygon edge, so each
     island and continent gets a crisp dotted outline
     exactly like the edge of a real map, not just a
     vague blob of interior dots. */
  var coast = [];
  LAND.forEach(function(poly){
    for (var a=0;a<poly.length;a++){
      var c1=poly[a], c2=poly[(a+1)%poly.length];
      var el=Math.max(Math.abs(c2[0]-c1[0]), Math.abs(c2[1]-c1[1]));
      var steps=Math.max(1, Math.ceil(el/1.4));
      for (var st=0;st<steps;st++) coast.push([c1[0]+(c2[0]-c1[0])*st/steps, c1[1]+(c2[1]-c1[1])*st/steps]);
    }
  });
  var coastTarget = out.length + Math.round(COUNT*0.27);
  while (out.length < coastTarget && coast.length){
    var cp = coast[(Math.random()*coast.length)|0];
    var cv = jit(vecLL(cp[0], cp[1]), 0.0022); cv.c = gradColor(0.45 + Math.random()*0.30); out.push(cv);
  }
  /* layer 2b: land interiors, allocated PER POLYGON
     with a guaranteed minimum for every island, so
     small islands (Bali, Timor, Tasmania, Sicily,
     Shikoku...) always fill in and read on the map
     instead of being starved by the big continents
     in an area-weighted lottery. */
  var landTarget = out.length + Math.round(COUNT*0.45);
  LAND.forEach(function(poly, pi){
    var bb = areas[pi];
    var share = totalArea ? bb.a/totalArea : 0;
    var want = Math.max(bb.a < 3 ? 9 : 5, Math.round((landTarget - (gratTarget + Math.round(COUNT*0.27))) * share));
    var got = 0, tries = 0;
    while (got < want && tries < want*90){
      tries++;
      var lx = bb.mnx + Math.random()*(bb.mxx-bb.mnx);
      var ly = bb.mny + Math.random()*(bb.mxy-bb.mny);
      if (!inPoly(poly, lx, ly)) continue;
      var lv = jit(vecLL(lx, ly), 0.0035); lv.c = gradColor(0.42 + Math.random()*0.40); out.push(lv);
      got++;
    }
  });
  /* layer 3: hub cities and the routes between them, in
     3D like everything else. Hubs: Jakarta, Singapore,
     Hong Kong, Tokyo, Seoul, Sydney, Mumbai, Perth,
     Manila. Routes are straight chords lifted off the
     surface, so they arc over the globe like backbone
     links on a network map, and each hub wears a small
     ring drawn in its own tangent plane, so the ring
     foreshortens correctly as it turns. */
  var hubs = [[106.85,-6.2],[103.8,1.35],[114.2,22.3],[139.7,35.7],[127.0,37.6],[151.2,-33.9],[72.9,19.1],[115.9,-31.9],[121.0,14.6]];
  var routes = [[0,1],[0,2],[2,3],[3,4],[0,8],[0,5],[1,6],[0,7],[1,2]];
  var arcN = Math.round(COUNT*0.12);
  for (i=0;i<arcN;i++){
    var rt = routes[(Math.random()*routes.length)|0];
    var v1 = vecLL(hubs[rt[0]][0], hubs[rt[0]][1]), v2 = vecLL(hubs[rt[1]][0], hubs[rt[1]][1]);
    var t = Math.random();
    var vx = v1.x+(v2.x-v1.x)*t, vy = v1.y+(v2.y-v1.y)*t, vz = v1.z+(v2.z-v1.z)*t;
    var m = Math.sqrt(vx*vx+vy*vy+vz*vz)||1, lift = 1 + 0.16*Math.sin(t*Math.PI);
    /* route arcs are an important line: gold accent */
    out.push({x:vx/m*lift, y:vy/m*lift, z:vz/m*lift, c:GOLD});
  }
  hubs.forEach(function(hb){
    var hv = vecLL(hb[0], hb[1]);
    var up = Math.abs(hv.y) > 0.9 ? {x:1,y:0,z:0} : {x:0,y:1,z:0};
    var t1x = hv.y*up.z - hv.z*up.y, t1y = hv.z*up.x - hv.x*up.z, t1z = hv.x*up.y - hv.y*up.x;
    var t1m = Math.sqrt(t1x*t1x+t1y*t1y+t1z*t1z)||1; t1x/=t1m; t1y/=t1m; t1z/=t1m;
    var t2x = hv.y*t1z - hv.z*t1y, t2y = hv.z*t1x - hv.x*t1z, t2z = hv.x*t1y - hv.y*t1x;
    for (var k=0;k<9;k++){
      var an = k/9*6.2832, ca = Math.cos(an)*0.05, sa = Math.sin(an)*0.05;
      var px = hv.x + ca*t1x + sa*t2x, py = hv.y + ca*t1y + sa*t2y, pz = hv.z + ca*t1z + sa*t2z;
      var pm = Math.sqrt(px*px+py*py+pz*pz)||1;
      /* hub rings and hub centres: gold accent */
      out.push({x:px/pm, y:py/pm, z:pz/pm, c:GOLD});
    }
    out.push({x:hv.x, y:hv.y, z:hv.z, c:GOLD});
  });
  /* top the pool back up with graticule dots if the land
     sampling fell short, so the figure never thins out */
  while (out.length < COUNT){
    var tv = jit(grat[(Math.random()*grat.length)|0], 0.006); tv.c = gradColor(0.38 + Math.random()*0.27); out.push(tv);
  }
  /* SPREAD: the globe's layers overlap by design —
     graticule under coastlines under land fill under
     routes — and where they stack, the dots used to
     pile into bright knots. A minimum-distance pass
     on the sphere (about 0.034 of chord, roughly 11px
     on screen) pushes the piled dots apart along the
     surface, each point held on its own radius, so
     the land and the wireframe read evenly dotted
     all over the ball instead of clumping */
  spread3(out, 0.034, 3, 0.02, true);
  return out;
}
var generators = {orb:shapeOrb, mesh:shapeMesh, bookopen:shapeBookOpen, idcard:shapeIdCard, network:shapeNetwork, cup:shapeCup, mountain:shapeMountain, trail:shapeTrail, peak:shapePeak, code:shapeCode};

function pickShape(name){
  var mix = SHAPE_MIX[name] || [[0,60],[1,20],[2,20]];
  var r = Math.random()*100, acc = 0;
  for (var i=0;i<mix.length;i++){ acc += mix[i][1]; if (r < acc) return mix[i][0]; }
  return mix[mix.length-1][0];
}
