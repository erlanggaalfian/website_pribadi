/* ============================================================
   particles.js — mesin partikel: satu pool partikel untuk
   figur layar dan bingkai foto, loop gambar, dan ukuran pool
   yang menyesuaikan tiap layar.
   ============================================================ */
/* ================= PARTICLE ENGINE =================
   Layer order, back to front: #stageBg backdrop, this canvas,
   then the deck content. So particles always live BEHIND the
   words and the photos: they show through the gaps in the
   text, never on top of it.
   ONE pool of particles does everything, in one style: the
   same small dot, the same duotone palette family, the same
   pointer behaviour everywhere. The pool size adapts to
   each screen (see FIG_NEED): on a screen change the pool
   splits and the particles RUN, most of them flying to form
   the screen's thematic figure (globe, network, cup, ridge,
   peak, brackets, mesh, identity card, orb) traced as fine dotted
   lines in the empty zone of that screen (see fitTargets),
   and the rest flying to the photos to settle along TWO
   dense concentric rings just OUTSIDE each photo rect,
   travelling slowly around the perimeter in opposite
   directions, so each photo wears a bold dotted band
   rather than a sparse outline. The band is deliberately
   NOT neat: each dot's place along its ring is jittered
   (some gaps tight, some loose), its size varies from
   dot to dot, and its distance from the photo edge
   wobbles in and out on its own slow sine over a fixed
   per-dot offset, so the two rings undulate like a
   hand-drawn organic loop that still follows the photo
   edge instead of a ruled square outline. Particles are
   never created or destroyed in plain sight: a new one is
   born exactly on top of the nearest old particle, fades
   in slowly, and slides out from behind it into place; a
   surplus one homes into the nearest survivor, shrinking
   and fading as it arrives, and disappears behind it.
   On every screen change the particles run a FLOWING
   MORPH on one shared clock (see MORPH_* near
   setShape): each one RUNS, fully visible, along its
   own path from its place in the old figure to its
   place in the new one, its speed proportional to its
   path length, so the whole pool leaves together and
   the new figure forms, complete, on one frame for
   the whole pool at once. New particles are never
   created in plain sight either: each one splits off
   an existing particle in place (one birth per donor)
   and runs out from behind it; surplus particles merge
   into another particle (one merge per absorber) and
   disappear behind it.
   Because frame and figure are literally the same
   particles, they can never drift apart in style. The
   figure answers taps and cursor passes; frame dots
   answer them too, but only with a small, temporary
   offset (see the pointer repulsion in draw): they
   nudge a few pixels away from a cursor that touches
   the photo or its frame, then settle back onto the
   photo edge the moment the cursor leaves, so the
   frame always ends up sitting exactly on the photo
   edge, wherever the pointer happens to be. */
var canvas = document.getElementById("particles");
var ctx = canvas.getContext("2d");
var W=0,H=0,DPR=1;

var bar = document.getElementById("progressTop"), railPct = document.getElementById("railPct");

function desiredCount(name){
  var fig = FIG_NEED[name] || 480;
  if (W < 680) fig = Math.round(fig * 0.6);
  if (name==="bookopen" && W >= 760){
    /* the big top-right book keeps the dot density it had
       at its reference scale (S=155, FIG_NEED 640): its
       particle need grows with the square of the live
       scale from bookFrame(), so the enlarged figure
       stays as solid as the smaller one was instead of
       thinning out as it grows — and at 640 base the
       bold outlines, text lines and gold spine stay
       packed tight. The cap (980) still keeps the
       densest screen cheap to simulate and draw. */
    var bs = bookFrame().S;
    fig = Math.round(640 * (bs/155) * (bs/155));
    if (fig < 640) fig = 640;
    if (fig > 980) fig = 980;
  }
  var frame = 0, pad = 5, gap = 4;
  for (var i=0;i<ringEls.length;i++){
    var rc = visibleRect(ringEls[i]);
    if (rc.width < 40 || rc.height < 40) continue;
    /* TWO tight rings per photo (see planFrames): an
       inner ring only 5px outside the photo edge and
       an outer ring just 4px beyond it, both at a tight
       ~10px nominal dot spacing (jittered in the plan),
       so the frame is a dense dotted band hugging the
       photo edge at 4-6px, never floating far from it */
    var perIn = 2*((rc.width+pad*2)+(rc.height+pad*2));
    var perOut = 2*((rc.width+(pad+gap)*2)+(rc.height+(pad+gap)*2));
    frame += Math.max(28, Math.round(perIn / 10) + Math.round(perOut / 10));
  }
  /* the hard ceiling (see MAX_COUNT by FIG_NEED): figure
     plus frames never exceeds it, so the per-frame draw
     and link-web cost stay bounded on every screen */
  return Math.min(fig + frame, MAX_COUNT);
}
var parts = [];

var currentPalette = palettes.orb;
var alphaBase = 1; /* full strength: bold colours are drawn undiluted, never pale */
/* photo frames: the elements of the active screen whose
   photos get framed by particles, plus the slow travel of
   the frame dots along the square perimeter */
var ringEls = [], frameTravel = 0, framePlan = [], figTargets = [];

/* point at distance `dist` along the square frame that sits
   `pad` px outside the given rect */
function framePoint(rect, pad, dist){
  var w = rect.width + pad*2, h = rect.height + pad*2;
  var x0 = rect.left - pad, y0 = rect.top - pad;
  var per = 2*(w+h);
  var s = ((dist % per) + per) % per;
  if (s < w) return {x:x0+s, y:y0};
  if (s < w+h) return {x:x0+w, y:y0+(s-w)};
  if (s < w+h+w) return {x:x0+w-(s-w-h), y:y0+h};
  return {x:x0, y:y0+h-(s-w-h-w)};
}

/* decide how many particles each photo frame gets: TWO
   concentric rings per photo, an inner one only 5px
   outside the photo edge and an outer one just 4px
   further out, both at a tight ~10px nominal spacing so
   the band is dense, thick and pressed right up
   against the photo at roughly 4-6px. The rings are
   organic, not ruled: each dot's fraction along its
   ring is jittered by up to ±0.32 of a slot, so
   neighbouring gaps alternate between tight and loose
   instead of marching evenly — but the jitter is
   narrower than it was, so two dots can no longer
   land almost on top of each other and bunch up; each dot carries its
   own size factor (sz), a tiny fixed radial offset
   (wob, ±0.7px) and a tiny slow personal wobble
   (wobAmp/wobPh, ±0.5px) that the draw loop adds on
   top, so the ring line still feels hand-drawn but
   never drifts more than about a pixel from the edge.
   The frame share is capped at 45% of the pool
   so the figure still keeps the majority and stays
   dense. Each entry pins one particle to its jittered
   fraction of its ring's perimeter; its live target is
   recomputed every frame from the photo's real rect, so
   the frame hugs the photo even while the screen
   settles, the sticker floats, or the screen scrolls
   internally. */
function planFrames(){
  framePlan = [];
  if (!ringEls.length) return;
  /* the rings now sit TIGHT on the photo: the inner
     ring is 5px outside the edge on every screen size
     (phones included) and the outer ring only 4px
     beyond it, so the whole band hugs the photo at
     roughly 4-6px instead of floating 10-19px away */
  var pad = 5;
  var gap = 4;
  var items = [], total = 0;
  ringEls.forEach(function(el, ri){
    var rc = visibleRect(el);
    if (rc.width < 40 || rc.height < 40) return;
    for (var ring=0; ring<2; ring++){
      var rp = pad + ring*gap;
      var per = 2*((rc.width+rp*2)+(rc.height+rp*2));
      var n = Math.max(14, Math.round(per / 10));
      items.push({rectIdx:ri, ring:ring, pad:rp, n:n});
      total += n;
    }
  });
  var budget = Math.floor(COUNT*0.45);
  items.forEach(function(it){
    var n = total > budget ? Math.max(10, Math.round(it.n * budget/total)) : it.n;
    for (var k=0;k<n;k++){
      framePlan.push({rectIdx:it.rectIdx, ring:it.ring, pad:it.pad,
        frac:(k + rand(-0.32, 0.32)) / n,
        /* frame dots are NOT all circles: each dot takes
           one of the five figure glyphs — 0 bulat, 1
           daimon, 2 kotak, 3 segitiga, 4 bintang — cycling
           in order along the ring, so the five shapes
           interleave evenly around the whole perimeter
           instead of clustering. The outer ring is offset
           by two shapes against the inner one, so a dot
           and the dot just outside it rarely wear the
           same glyph either: both rings read as the same
           lively mix the figures use. Only the shape is
           new — pad, gap, spacing and wobble are exactly
           as before, so the band still hugs the photo
           edge at the same tight 4-6px. */
        shape:(k + it.ring*2) % 5,
        sz:rand(0.55, 1.55),
        /* wobble is now tiny (±0.7 fixed, ±0.5 sine):
           the ring may breathe by about a pixel, but
           it can never drift away from the photo edge
           the way the old ±5.4px wobble let it */
        wob:rand(-0.7, 0.7),
        wobAmp:rand(0.2, 0.5),
        wobPh:rand(0, 6.28)});
    }
  });
}

function resize(){
  /* DPR capped at 1.25 (was 1.5): the canvas is a field of
     small soft dots, so the sharper backing store bought
     almost nothing visually while costing ~44% more pixels
     to fill every frame on retina screens — one of the
     reasons the deck still felt slow ("masih lambat") */
  DPR = Math.min(1.25, window.devicePixelRatio||1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W*DPR; canvas.height = H*DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  setShape(currentShape, true);
}

function rand(a,b){ return a + Math.random()*(b-a); }
function gauss(){ return (Math.random()+Math.random()+Math.random())/1.5-1; }

var currentShape = "globe";

var frame=0;
/* the particle loop only runs while the page is actually
   on screen: when the tab is hidden or minimised the
   loop stops scheduling frames entirely (no physics, no
   projections, no link checks are computed at all) and
   restarts when the page becomes visible again. Combined
   with the single shared pool, which only ever simulates
   the ACTIVE screen's figure, the browser never works on
   more than the one screen the reader has open. */
var loopOn = !document.hidden;
document.addEventListener("visibilitychange", function(){
  if (document.hidden){ loopOn = false; }
  else if (!loopOn && !reduced){ loopOn = true; requestAnimationFrame(draw); }
});
/* DELTA-TIME state: the timestamp (ms) of the previous
   draw frame, fed by requestAnimationFrame's own clock.
   0 means "no previous frame yet" — the first frame
   after load, or after the tab becomes visible again,
   falls back to one nominal 60fps step instead of a
   huge delta, and every later delta is clamped to
   MORPH_MAX_DT_MS, so the morph clock below can never
   lurch forward after a pause. */
var lastDrawMs = 0;
function draw(now){
  /* how much REAL time passed since the previous frame:
     on a 120Hz screen this is ~8.3ms, on 60Hz ~16.7ms,
     on 30Hz ~33.3ms. The morph clock advances by
     morphStep = dt / MORPH_MS, so it always completes
     in exactly 800ms of wall-clock time regardless of
     how many frames the display fits into that time. */
  var nowMs = (typeof now === "number" && isFinite(now)) ? now : (window.performance && window.performance.now ? window.performance.now() : Date.now());
  var dtMs = lastDrawMs ? (nowMs - lastDrawMs) : (1000/60);
  lastDrawMs = nowMs;
  if (!(dtMs > 0)) dtMs = 1000/60;
  if (dtMs > MORPH_MAX_DT_MS) dtMs = MORPH_MAX_DT_MS;
  var morphStep = dtMs / MORPH_MS;
  ctx.clearRect(0,0,W,H);
  frame++;
  var i, p, dx, dy, d2;
  /* measure the active screen's photos once per frame: the
     frame particles take their targets from these live rects */
  var rects = [];
  for (i=0;i<ringEls.length;i++) rects.push(visibleRect(ringEls[i]));
  if (!reduced){ frameTravel += 0.1; globeRot += 0.0026; networkRot += 0.0044; }
  /* physics: ease toward the target (boosted right after a
     morph), then drift in a tiny orbit around it so the figure
     breathes gently without ever leaving its zone */
  /* NO global pointer offset: particle positions come
     only from their targets, so hovering anywhere, even
     the far corners by the rail, never drags the figure
     sideways and never pulls the photo frames off the
     photo edges. The pointer's influence stays local:
     only particles close to it are stirred (below). */
  for (i=0;i<parts.length;i++){
    p=parts[i];
    /* fade: births fade in slowly, deaths fade out. The
       fade value multiplies every alpha below, so no
       particle ever pops in or out of existence. */
    if (p.fade===undefined) p.fade = 1;
    /* shape morph clock: 0.8s of real time from old
       shape to new, paced with the flowing flight
       between screens on the SAME delta-time step
       (morphStep = elapsed ms / MORPH_MS), so a
       particle's glyph (bulat, daimon, kotak, ...)
       finishes melting into the new screen's glyph
       just as the particle itself lands in the new
       figure — at 0.8s on every display, because both
       clocks advance by the same elapsed-time step and
       can never drift out of sync with each other. */
    if (p.shT===undefined) p.shT = 1;
    else if (p.shT < 1) p.shT = reduced ? 1 : Math.min(1, p.shT + morphStep);
    var fTarget = (p.targetFade===undefined ? 1 : p.targetFade);
    if (reduced) p.fade = fTarget;
    else p.fade += (fTarget - p.fade) * (p.fadeRate ? p.fadeRate : (fTarget===1 ? 0.04 : 0.055));
    if (Math.abs(fTarget - p.fade) < 0.01) p.fade = fTarget;
    /* once a birthing particle has fully faded in it is
       established and joins the front layer again —
       unless a morph flight is still running: then it
       stays in the back layer until the shared clock
       ends, so it cannot pop to the front mid-flight */
    if (fTarget===1 && p.fade > 0.98 && !p.morph){ p.birthing = false; p.behind = false; }
    if (p.morphAlpha===undefined) p.morphAlpha = 1;
    if (p.role==="frame" && p.targetFade!==0){
      var rc = rects[p.fRect];
      if (rc && rc.width >= 40){
        var fper = 2*((rc.width+p.fPad*2)+(rc.height+p.fPad*2));
        var dir = p.fRing===0 ? 1 : -0.7;
        var fpt = framePoint(rc, p.fPad, p.fFrac*fper + frameTravel*dir);
        /* organic wobble: the dot rides in and out from
           the photo edge by its fixed per-dot offset plus
           its own slow sine, applied along the direction
           from the photo's centre through the dot, so the
           ring line rises and falls like a hand-drawn
           loop while still following the photo's edge */
        var wob = (p.fWob||0) + Math.sin(frame*0.02 + (p.fWobPh||0)) * (p.fWobAmp||0);
        if (wob){
          var ccx = rc.left + rc.width/2, ccy = rc.top + rc.height/2;
          var wdx = fpt.x - ccx, wdy = fpt.y - ccy;
          var wl = Math.sqrt(wdx*wdx + wdy*wdy) || 1;
          fpt.x += wdx/wl * wob;
          fpt.y += wdy/wl * wob;
        }
        p.tx = fpt.x; p.ty = fpt.y;
      }
      if (p.snap){ p.x = p.tx; p.y = p.ty; p.snap = false; }
    }
    /* LARI only: the trail's particles stream slowly UP
       the route — each one's target rides the fitted
       path line from its own place along it (flowU),
       advancing a small share of the path's length
       every frame and wrapping from the summit back to
       the foot, so the dotted route reads as one slow
       upward flow, like a stream climbing the mountain.
       The follow is stiff (FIGURE_EZ, the same stiffness
       the 3D figures use) so the dots stay on the path
       around its bends instead of trailing behind it.
       Mountain, flag and start-ring particles carry no
       flowU and simply hold their places. The advance
       is frame-paced like the engine's other idle
       motions (the frame rings' travel, the orbit
       drift): one full climb takes roughly eleven
       seconds at 60fps — slow and light. */
    var trailEz = 0;
    if (currentShape==="trail" && p.role==="fig" && p.flowU!==undefined && p.targetFade!==0 && trailPathPts){
      var fu2 = reduced ? p.flowU : (p.flowU + frame*0.0015) % 1;
      var fp2 = trailPointAt(fu2);
      p.tx = fp2.x + (p.flowOx||0); p.ty = fp2.y + (p.flowOy||0);
      trailEz = FIGURE_EZ;
    }
    /* the 3D globe: retarget every frame to the live
       projection of the particle's earth vector, and
       follow stiffly, so the ball turns rigidly instead
       of trailing behind its own rotation. depthA fades
       the far hemisphere out at the limb; depthS shrinks
       dots slightly as they near the edge, which sells
       the roundness of the ball. */
    var globeEz = 0;
    if (p.role==="globe3d" && p.targetFade!==0 && p.g3){
      var gp = projectGlobe(p.g3);
      p.tx = gp.x; p.ty = gp.y;
      p.depthA = gp.z <= -0.10 ? 0 : gp.z >= 0.18 ? 1 : (gp.z + 0.10) / 0.28;
      p.depthS = 0.82 + 0.18*Math.max(0, Math.min(1, gp.z));
      globeEz = FIGURE_EZ;
    }
    /* the 3D book: retarget every frame to the live
       projection of the particle's book-space point, and
       follow stiffly, so the book moves as one solid
       object — floating, swaying, its loose page turning
       — instead of trailing behind its own pose. The
       projected depth shades and sizes each dot on top
       of its baked gradation colour: near points read
       brighter and a touch larger, far points dimmer,
       which is what sells the curved volume. */
    var bookEz = 0;
    if (p.role==="book3d" && p.targetFade!==0 && p.b3){
      var bp = projectBook(p.b3);
      p.tx = bp.x; p.ty = bp.y;
      /* GLOBE-STRENGTH depth, wider than the globe's
         own coefficients: alpha runs 0.30..1.00 and
         size 0.55..1.35 across the depth range, so a
         dot facing the viewer is big and bright while
         one turned to the side or the back shrinks and
         dims hard — the book's surface reads curved
         like the ball's, never flat */
      p.depthA = 0.30 + 0.70*bp.z;
      p.depthS = 0.55 + 0.80*bp.z;
      bookEz = FIGURE_EZ;
    }
    /* the 3D identity card: retarget every frame to the
       live projection of the particle's card-space point,
       and follow stiffly, so the card moves as one solid
       object — floating, swaying, its silhouette breathing
       — instead of trailing behind its own pose. The
       projected depth shades and sizes each dot on top of
       its baked gradation colour with the same globe-
       strength coefficients as the book: near points read
       brighter and larger, far points dimmer and smaller,
       which is what sells the card's volume. */
    var cardEz = 0;
    if (p.role==="idcard3d" && p.targetFade!==0 && p.i3){
      var ip = projectIdCard(p.i3);
      p.tx = ip.x; p.ty = ip.y;
      /* LIVELY CARD: depth shades and sizes a card dot
         only GENTLY (alpha 0.85..1.00, size 0.90..1.06
         across the depth range, far softer than the
         book's globe-strength spread), so the card face
         feels curved and alive as it sways while every
         stroke stays clearly readable */
      p.depthA = 0.85 + 0.15*ip.z;
      p.depthS = 0.90 + 0.16*ip.z;
      cardEz = FIGURE_EZ;
    }
    /* the 3D network cluster: retarget every frame to the
       live projection of the particle's cluster-space
       point, and follow stiffly, so the whole volume
       turns rigidly instead of trailing behind its own
       rotation. Depth shading is STRONG here — that is
       what makes it read 3D like the reference: a far
       ball fades to about a quarter strength and shrinks
       hard, a near ball is full strength, enlarged, and
       swelled further by its perspective factor, so the
       front of the cluster stands proud of the haze
       behind it */
    var netEz = 0;
    if (p.role==="network3d" && p.targetFade!==0 && p.n3){
      var np = projectNetwork(p.n3);
      p.tx = np.x; p.ty = np.y;
      p.depthA = 0.34 + 0.66*np.z;
      p.depthS = (0.68 + 0.90*np.z) * (np.persp || 1);
      netEz = FIGURE_EZ;
    }
    /* the 3D coffee cup: retarget every frame to the
       live projection of the particle's cup-space point,
       and follow stiffly, so the whole cup — body,
       handle, saucer, steam — moves as one solid object.
       Depth shading is strong like the network's: the
       far wall fades and shrinks, the near wall and the
       rim stand full and enlarged by perspective, which
       is what makes the tapered body read as a volume
       instead of the old flat outline */
    var cupEz = 0;
    if (p.role==="cup3d" && p.targetFade!==0 && p.u3){
      var kp = projectCup(p.u3);
      p.tx = kp.x; p.ty = kp.y;
      /* steam points carry their rise envelope (kp.sa
         fades a dot in off the coffee and dissolves it
         at the plume's top, kp.ss swells it as the
         plume expands); solid cup points return 1 for
         both, so the body shading is unchanged */
      if (p.u3.steam){
        /* STEAM IS NOT SHADED LIKE THE BODY: a plume dot
           keeps its full cream brightness at every depth
           (only its own rise envelope fades it), so the
           three plumes stand out pale against the dark
           stage instead of dimming into the brown body
           the way they did when they shared the body's
           depth ramp — that dimming, plus the old 50px
           link web stitching the plumes to the rim, is
           why the steam never read in the screenshot */
        p.depthA = (kp.sa===undefined ? 1 : kp.sa);
        p.depthS = (kp.ss===undefined ? 1 : kp.ss) * (kp.persp || 1);
      } else {
        /* the FAR WALL now fades HARD (alpha ~0.10 at the
           back, rising quadratically to full at the front):
           the old ramp floored at 0.32, so the back wall
           showed through almost as strong as the front and
           the body read as one solid tangled ball instead
           of a cup with a near surface and a far surface.
           The globe culls its far hemisphere for the same
           reason; the cup now shades the same way, so the
           tapered silhouette, the rim and the handle stand
           clean against a faint ghost of the far wall */
        var cdz = kp.z; if (cdz < 0) cdz = 0; if (cdz > 1) cdz = 1;
        p.depthA = 0.10 + 0.90*cdz*cdz;
        p.depthS = (0.62 + 0.95*kp.z) * (kp.persp || 1);
      }
      cupEz = FIGURE_EZ;
    }
    /* a dying particle stops heading for its own target
       and homes into the survivor it is merging with, so
       it disappears behind that old particle */
    if (p.targetFade===0 && p.mergeTo){
      var mt2 = p.mergeTo;
      p.tx = (mt2.rx!==undefined ? mt2.rx : mt2.tx);
      p.ty = (mt2.ry!==undefined ? mt2.ry : mt2.ty);
    }
    /* FLOWING MORPH in progress: the particle RUNS,
       fully visible, from the start captured in setShape
       (mo.sx/mo.sy, its place in shape A — or, for a
       newborn, its donor's place, where it split off in
       place) toward its LIVE target in shape B, which
       the blocks above keep updating every frame (the
       3D figures turn and sway, the photo rings ride
       their rects), so the run ends exactly on the
       moving target. The flight is flown on the ONE
       shared DELTA-TIME clock: local progress is the
       shared t run through easeInOutCubic, and t advances
       by morphStep (elapsed ms / MORPH_MS) each frame, so
       every particle covers its own path in the same
       800ms of real time — its speed is proportional to
       its path length — and the whole pool leaves shape A
       together and lands in shape B together at 0.8s,
       on a 30Hz, 60Hz, 120Hz or any other display:
       nothing arrives early, nothing is left travelling
       behind, and nothing ever fades out, teleports, or
       fades back in. A split generation's small delay
       (mo.delay, a fraction of the clock) holds it on its
       donor for the first instants — the split itself —
       and its remaining run is proportionally compressed,
       so it still lands with everyone else. When the
       clock ends the morph
       clears and the normal easing below takes over
       from exactly where the particle already sits,
       with no seam. morphAlpha stays 1 through the
       whole flight: dots, link lines and cursor threads
       all travel at full strength. */
    var morphing = false;
    if (p.morph && p.targetFade!==0){
      var mo = p.morph;
      mo.t += morphStep;
      if (mo.t >= 1){
        p.morph = null;
        p.morphAlpha = 1;
        if (!p.birthing) p.behind = false;
        p.x = p.tx; p.y = p.ty;
      } else {
        morphing = true;
        var mDelay = mo.delay||0;
        var lt = (mo.t - mDelay)/(1 - mDelay);
        if (lt < 0) lt = 0; if (lt > 1) lt = 1;
        /* every pair eases the same way, in-out on the
           one shared clock */
        var me = easeInOutCubic(lt);
        p.x = mo.sx + (p.tx - mo.sx)*me;
        p.y = mo.sy + (p.ty - mo.sy)*me;
        p.morphAlpha = 1;
      }
    }
    if (!morphing){
      var ez = Math.max(p.ease + (p.boost||0)*0.11, globeEz, bookEz, cardEz, netEz, cupEz, trailEz);
      if (p.targetFade===0) ez = Math.max(ez, 0.09); /* a merging particle homes briskly into the particle absorbing it, arriving within the shared morph clock instead of trailing after it */
      p.x += (p.tx-p.x)*ez;
      p.y += (p.ty-p.y)*ez;
    }
    if (p.boost) p.boost = Math.max(0, p.boost - 0.012);
    var orbR = p.role==="frame" ? 0 : p.orb;
    p.rx = p.x + Math.cos(frame*p.osp + p.ph)*orbR;
    p.ry = p.y + Math.sin(frame*p.osp*1.17 + p.ph)*orbR;
    /* LARI only: the whole figure BREATHES — mountain,
       trail and flag together swell and settle by a
       couple of percent around the figure's own centre
       on a slow sine (about five seconds a breath), so
       the softened silhouette never sits frozen. Only
       the rendered position is scaled; the particles'
       targets and the flow along the path are untouched,
       and so are the photo frames and every other
       screen's figure */
    if (currentShape==="trail" && p.role==="fig" && !reduced && trailPathPts){
      var bScale = 1 + Math.sin(frame*0.020)*0.022;
      p.rx = trailFigCx + (p.rx - trailFigCx)*bScale;
      p.ry = trailFigCy + (p.ry - trailFigCy)*bScale;
    }
    /* pointer repulsion: a soft push with a springy offset
       that decays back, plus a "near" weight used below to
       swell and brighten the dots closest to the pointer.
       FRAME dots answer the pointer too, on EVERY screen:
       when the cursor touches a photo or its frame, the
       nearby ring dots are pushed a little way off the
       edge and swell slightly, exactly like figure dots —
       but with a much smaller reach (85px against 170)
       and a much gentler push (0.55 against 2.4), so the
       displacement peaks at only a few pixels. The push
       lives entirely in ox/oy, which decay by 0.90 every
       frame, while the dot's target keeps being recomputed
       from the photo's live rect each frame: the moment
       the cursor leaves, the offset dies away and the dot
       settles back flush on the photo edge at its ~5px
       ring, so the frame moves without ever letting go
       of the photo. Frame dots still carry no orbit drift
       (orbR 0 above), so untouched frames stay exactly
       on the edge. */
    p.ox = (p.ox||0)*0.90; p.oy = (p.oy||0)*0.90;
    if (pointer.active && !reduced && p.targetFade!==0 && (p.depthA===undefined || p.depthA>0.05)){
      var isFrame = p.role==="frame";
      var mdx = p.rx - pointer.x, mdy = p.ry - pointer.y;
      var md2 = mdx*mdx + mdy*mdy, MR = isFrame ? 85 : 170;
      if (md2 < MR*MR && md2 > 0.01){
        var md = Math.sqrt(md2), mf = (1 - md/MR)*(isFrame ? 0.55 : 2.4);
        p.ox += (mdx/md)*mf; p.oy += (mdy/md)*mf;
        p.near = 1 - md/MR;
      } else {
        p.near = Math.max(0, (p.near||0) - 0.06);
      }
    } else {
      p.near = Math.max(0, (p.near||0) - 0.06);
    }
    p.rx += p.ox; p.ry += p.oy;
  }
  /* link web: only FIGURE neighbours are joined, by short
     fine lines, so the traced shape reads as one connected
     constellation. Frame particles are never linked: the
     photo frame stays a clean dotted band, and no stray
     threads ever bridge the figure and the frame. The web
     is deliberately sparse (short reach, low alpha) so a
     dense pool still looks tidy, not tangled. */
  if (!reduced){
    /* on the mesh screen the link reach is kept a touch
       SHORT (46px) and the lines a touch THICK: dots link
       along their own mesh strand or around their own
       node, never across the open gaps between strands,
       so the mesh reads as distinct linked nodes instead
       of one solid webbed blob */
    var isMesh = currentShape==="mesh";
    /* ALIGNED globe/book link pattern: both figures use
       the SAME line thickness (1.6) and the SAME link
       strength (0.85), so their connecting webs read
       identically; only the figures themselves differ.
       The BOOK is the one exception in reach and
       strength: its web stays SHORT (19px) so a link
       can only join two dots that sit side by side on
       the same drawn stroke — along the outline or
       along one text line — and can never reach across
       a page interior or between two text lines, but
       within that reach it is drawn BOLD (1.35px,
       strength 0.70) so the strokes themselves read
       as firm connected lines. The pages stay empty
       paper, like the simple open-book line drawing,
       instead of a dense netted box */
    var isBook = currentShape==="bookopen";
    /* the identity card's link web is ON again, but
       deliberately THINNER and SPARSER than the book's:
       a shorter reach (15px against the book's 19), a
       finer line (0.7px against 1.35) and about half
       the strength (0.35 against 0.70), so a link only
       joins two dots sitting side by side on the same
       drawn stroke — along the frame, along the
       silhouette outline, or along one data line — and
       the card reads connected and alive without ever
       tangling into the dense web it had before */
    var isCard = currentShape==="idcard";
    /* PEKERJAAN: the network's link web keeps the globe's
       own reach (38px) so neighbouring dots along a 3D
       link strand and inside a node ball join up, but the
       lines themselves stay SLIM (1.15px, strength 0.78):
       the reader's correction was that the figure's
       overall size should match the globe, not that its
       components — balls, dots or lines — should swell.
       At the globe-sized spread the dots stand far apart,
       so the reach still cannot bridge the open gaps
       between separate strands and the web never tangles
       into a solid blob */
    var isNetwork = currentShape==="network";
    /* LARI: the switchback trail's link web stays
       SHORT (14px), like the book's, but is stitched
       a touch bolder than before so the now much
       larger path reads as one firm continuous line
       from a distance: a link can only join two dots
       sitting side by side on the same stretch of the
       path, and can never reach across the gap between
       two traverses or between the path and its summit
       flag, which is what would web the switchbacks
       into one solid tangled blob */
    var isTrail = currentShape==="trail";
    /* KOPI: the cup's link web is SHORT and FINE like the
       book's and the shoe's (17px, 0.8px, strength 0.45) —
       it used to fall through to the default branch (50px
       reach, 1.6px, full strength), and on the cup's dense
       projected surface (dots ~10–25px apart) a 50px reach
       stitched every dot to a dozen neighbours across the
       wall, the rim and the steam: thousands of stroke()
       calls per frame (the Kopi screen's slowness) drawn
       as one solid orange web that drowned the cup's
       silhouette entirely (the reader's screenshot: a
       webbed blob, no cup, no steam). At 17px a link can
       only join two dots sitting side by side on the same
       part of the cup, so the dotted surface stays a
       surface and the outline does the reading. Steam
       dots are excluded from the web altogether below:
       smoke is not stitched to the rim. */
    var isCup = currentShape==="cup";
    /* HIKING: the summit's link web is SHORT and FINE
       like the cup's (17px, 0.8px, strength 0.45) — it
       used to fall through to the default branch (50px
       reach, 1.6px, full strength), and at that reach
       the web stitched the dense old fill and the
       snow-cap clusters into long chords all over the
       range, the tangle the reader kept flagging,
       including strands that ran off the right summit.
       At 17px a link can only join two dots sitting
       side by side on the same stroke — the skyline, a
       cap edge, a facet, a ridge line — so the range
       reads as clean connected linework instead of a
       knotted web. No other screen's web changes. */
    var isPeak = currentShape==="peak";
    var isGlobeBook = currentShape==="globe" || isBook;
    /* the globe's reach is SHORTER than it was (38, was
       50): in the dense stacks where its layers overlap,
       a long reach webbed every clump into a solid knot
       of lines; at 38 the web still joins neighbours
       along the coastlines and the graticule, but a
       dense patch no longer reads as one tangled blob */
    var LD = isCard ? 15 : (isNetwork ? 38 : (isBook ? 19 : (isGlobeBook ? 38 : (isMesh ? 46 : (isTrail ? 14 : ((isCup || isPeak) ? 17 : (W<680 ? 44 : 50))))))), LD2 = LD*LD, j, q, ldx, ldy, ld2;
    ctx.lineWidth = isCard ? 0.7 : ((isCup || isPeak) ? 0.8 : (isTrail ? 0.9 : (isNetwork ? 1.15 : (isBook ? 1.35 : (isGlobeBook ? 1.6 : (isMesh ? 2.0 : 1.6))))));
    var linkMul = isCard ? 0.35 : ((isCup || isPeak) ? 0.45 : (isTrail ? 0.38 : (isNetwork ? 0.78 : (isBook ? 0.70 : (isGlobeBook ? 0.85 : 1)))));
    /* HERO GLOBE: its connecting lines used to be drawn at
       the shared faint strength and all but vanished
       against the dark stage. On the globe only, the link
       alpha is boosted (x1.6, still capped by the distance
       falloff) and each link is stroked at its OWN thin
       width — 0.5, 0.8, 1.1 or 1.4px picked by a fixed
       hash of the pair, so neighbouring lines alternate
       between finer and slightly thicker instead of one
       monotonous weight. No other screen's web changes. */
    var isGlobe = currentShape==="globe";
    if (isGlobe) linkMul = 1.35;
    /* spatial grid: linkable particles are bucketed into
       cells one link-reach wide, so each particle is only
       distance-checked against the dots in its own cell
       and the eight around it — the neighbours that could
       possibly be within reach — instead of against the
       whole pool. The drawn web is identical (same reach,
       same alpha), but the per-frame cost stays nearly
       flat no matter how dense the figure gets, instead
       of growing with the square of the particle count. */
    /* the link web now runs on EVERY screen, the card
       included — on the card it is simply tuned thinner
       and sparser (see LD, lineWidth and linkMul above) */
    var grid = {}, cell, gkey;
    for (i=0;i<parts.length;i++){
      p=parts[i];
      if (p.role==="frame" || (p.fade||0)<0.05 || (p.morphAlpha!==undefined && p.morphAlpha<0.05) || (p.depthA!==undefined && p.depthA<0.05)) continue;
      /* steam dots never enter the web's grid (see isCup
         above): no link ever touches a plume dot */
      if (isCup && p.role==="cup3d" && p.u3 && p.u3.steam) continue;
      gkey = Math.floor(p.rx/LD) + "," + Math.floor(p.ry/LD);
      cell = grid[gkey];
      if (!cell){ cell = []; grid[gkey] = cell; }
      cell.push(i);
    }
    for (i=0;i<parts.length;i++){
      p=parts[i];
      if (p.role==="frame" || (p.fade||0)<0.05 || (p.morphAlpha!==undefined && p.morphAlpha<0.05) || (p.depthA!==undefined && p.depthA<0.05)) continue;
      if (isCup && p.role==="cup3d" && p.u3 && p.u3.steam) continue;
      var pcx = Math.floor(p.rx/LD), pcy = Math.floor(p.ry/LD), gx, gy, ci;
      /* PER-PARTICLE LINK BUDGET (every screen): one dot
         draws at most 5 links. In the densest patches the
         old uncapped web let a single dot stroke a dozen
         or more lines, which is where the per-frame stroke
         count — and the solid-knot look — exploded; the
         budget bounds the whole web's cost no matter how
         dense a figure gets, and the web reads sparser
         and tidier for it */
      var linkBudget = 5;
      for (gx=pcx-1; gx<=pcx+1 && linkBudget>0; gx++){
        for (gy=pcy-1; gy<=pcy+1 && linkBudget>0; gy++){
          cell = grid[gx+","+gy];
          if (!cell) continue;
          for (ci=0; ci<cell.length && linkBudget>0; ci++){
            j = cell[ci];
            if (j<=i) continue;
            q = parts[j];
            ldx = p.rx-q.rx; if (ldx>LD || ldx<-LD) continue;
            ldy = p.ry-q.ry; if (ldy>LD || ldy<-LD) continue;
            ld2 = ldx*ldx + ldy*ldy;
            if (ld2 >= LD2) continue;
            ctx.globalAlpha = (1 - Math.sqrt(ld2)/LD) * 0.38 * linkMul * alphaBase * (p.alphaMul||1) * Math.min(p.fade, q.fade) * Math.min(p.morphAlpha===undefined?1:p.morphAlpha, q.morphAlpha===undefined?1:q.morphAlpha) * Math.min(p.depthA===undefined?1:p.depthA, q.depthA===undefined?1:q.depthA);
            if (isGlobe) ctx.lineWidth = 0.5 + ((i*13 + j*7) % 4) * 0.3;
            ctx.strokeStyle = p.c;
            ctx.beginPath();
            ctx.moveTo(p.rx, p.ry);
            ctx.lineTo(q.rx, q.ry);
            ctx.stroke();
            linkBudget--;
          }
        }
      }
    }
    /* cursor threads: fine lines from the pointer to the
       FIGURE particles it is stirring, so the interaction
       is visible, not just felt. Frame particles are
       excluded: threads from a pointer resting below a
       photo to the ring dots along its bottom edge used
       to fan out into a stray cone of lines under the
       photo — the frame now stays a clean dotted band,
       exactly as the link web above already keeps it */
    if (pointer.active){
      var CD = 170, CD2 = CD*CD, cdx, cdy, cd2;
      for (i=0;i<parts.length;i++){
        p=parts[i];
        if (p.role==="frame" || (p.fade||0)<0.05 || (p.depthA!==undefined && p.depthA<0.05)) continue;
        cdx = p.rx-pointer.x; cdy = p.ry-pointer.y;
        cd2 = cdx*cdx + cdy*cdy;
        if (cd2 >= CD2) continue;
        ctx.globalAlpha = (1 - Math.sqrt(cd2)/CD) * 0.55 * alphaBase * (p.alphaMul||1) * p.fade * (p.morphAlpha===undefined?1:p.morphAlpha);
        ctx.strokeStyle = p.c;
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(p.rx, p.ry);
        ctx.stroke();
      }
    }
  }
  /* the particles themselves: small clean dots, no halo,
     so even a dense pool reads as fine dotted lines rather
     than blobs. Dots near the pointer swell slightly so
     the figure visibly answers the hand. A particle that
     is merging away also shrinks as its fade falls, so it
     visibly sinks into the survivor swallowing it. Figure
     dots and photo-frame dots pass through this exact same
     loop, so they are identical by construction.
     DRAW ORDER enforces the birth/death-behind rule:
     birthing particles (transparent, fading in from
     their donor) and dying particles (shrinking and
     fading into their survivor) are drawn FIRST, in the
     back layer, and every established particle is drawn
     after them, in front — so nothing is ever born or
     removed in front of the particles already there. */
  var drawOrder = [];
  for (var doi=0; doi<parts.length; doi++) if (parts[doi].targetFade===0 || parts[doi].birthing || parts[doi].behind || parts[doi].morph) drawOrder.push(doi);
  for (var doi2=0; doi2<parts.length; doi2++) if (!(parts[doi2].targetFade===0 || parts[doi2].birthing || parts[doi2].behind || parts[doi2].morph)) drawOrder.push(doi2);
  for (i=0;i<drawOrder.length;i++){
    p=parts[drawOrder[i]];
    if ((p.fade||0) < 0.01) continue;
    /* a particle mid-flight draws at full strength
       (morphAlpha stays 1 for the whole run): the flight
       itself is the show, never a fade */
    if ((p.morphAlpha||0) < 0.01 && p.morph) continue;
    /* globe dots on the far side of the ball are not
       drawn at all; near the limb they fade and shrink
       through depthA and depthS */
    var depthA = (p.depthA===undefined ? 1 : p.depthA);
    if (depthA < 0.01) continue;
    /* card dots pulse gently like every other figure's dots, so the card breathes instead of sitting frozen */
    var pulse = 1 + Math.sin(frame*0.045 + p.ph)*0.12;
    var swell = 1 + (p.near||0)*0.75;
    /* dying particles shrink as they fade into their
       survivor; birthing particles start equally small
       behind their donor and grow as they fade in */
    var shrink = (p.targetFade===0 || p.birthing) ? (0.3 + 0.7*p.fade) : 1;
    /* frame dots are drawn a touch larger than figure dots
       so the double ring around each photo reads boldly.
       Mesh figure dots are drawn larger again, so the
       nodes and strands read boldly at a glance. */
    /* dot size: the globe's dots take a 1.25 multiplier
       and the BOOK now takes 1.28 — its dots are also
       assigned bigger at birth with per-stroke size
       factors (see morph.js and bookData's sz), so the
       cover and page outlines, the text lines and the
       gold spine read as bold dotted strokes that hold
       the top-right of the screen, while the page
       interiors (sz 0.85) stay light cream paper */
    /* the trail's dots used to draw 1.30x, which made
       its lines read chunky next to the thin </> (1.0);
       since ?v=49 the trail draws at the same 1.0 as
       the code symbol, so its thin outline stays thin */
    var roleMul = p.role==="frame" ? 0.85 : (currentShape==="globe" ? 1.25 : (currentShape==="mesh" ? 1.35 : (currentShape==="bookopen" ? 1.28 : (currentShape==="network" ? 1.15 : (currentShape==="idcard" ? 1.12 : 1)))));
    ctx.globalAlpha = Math.min(1, alphaBase * (p.alphaMul||1) * p.fade * (p.morphAlpha===undefined?1:p.morphAlpha) * depthA * (1 + (p.near||0)*.45));
    ctx.fillStyle = p.c;
    var baseR = p.s*pulse*swell*shrink*roleMul*(p.depthS||1);
    var shFrom = p.shFrom||0, shTo = p.shTo||0, shT = (p.shT===undefined ? 1 : p.shT);
    if (shT>=1 && shTo===0){
      /* settled circle: a true arc, perfectly round */
      ctx.beginPath();
      ctx.arc(p.rx, p.ry, baseR, 0, 6.2832);
      ctx.fill();
    } else {
      /* a settled non-circle shape, or a morph in flight:
         interpolate all 12 boundary radii from the old
         shape to the new one with an ease-in-out, grow
         or shrink to the new shape's size, and add a
         gentle spin that peaks mid-morph and settles at
         the ends, so bulat melts into daimon, kotak into
         segitiga, and back again, never a hard pop */
      var eT = shT<.5 ? 2*shT*shT : 1-Math.pow(-2*shT+2,2)/2;
      var rFrom = SHAPE_RADII[shFrom], rTo = SHAPE_RADII[shTo];
      var sizeMul = SHAPE_SIZE[shFrom] + (SHAPE_SIZE[shTo]-SHAPE_SIZE[shFrom])*eT;
      var spin = (shFrom!==shTo) ? Math.sin(eT*Math.PI)*0.55 : 0;
      var rr = baseR*sizeMul, v, ang, rad, vx, vy;
      ctx.beginPath();
      for (v=0; v<12; v++){
        ang = v*Math.PI/6 + spin;
        rad = (rFrom[v] + (rTo[v]-rFrom[v])*eT) * rr;
        vx = p.rx + Math.cos(ang)*rad;
        vy = p.ry + Math.sin(ang)*rad;
        if (v===0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha=1;
  if (!reduced && loopOn) requestAnimationFrame(draw);
}
