/* ============================================================
   morph.js — logika perpindahan bentuk saja: easing,
   kedatangan serentak, garis teks yang menyusul, serta
   kelahiran dan penggabungan partikel di belakang partikel
   yang sudah ada.
   ============================================================ */
/* nearest already-assigned survivor to point (x,y):
   fallback for merging surplus particles */
function nearestSurvivor(x, y, upto){
  var best=null, bd=1e18;
  for (var j=0;j<upto;j++){
    var q = parts[j];
    if (!q || q.targetFade!==1) continue;
    var dx=q.tx-x, dy=q.ty-y, d2=dx*dx+dy*dy;
    if (d2<bd){ bd=d2; best=q; }
  }
  return best;
}

/* ONE-TO-ONE birth rule: the donor for a newborn is the
   nearest already-assigned particle to the newborn's
   target that has NOT already given birth in this morph.
   Each particle may birth at most ONE other particle per
   morph, never more. When every survivor has already
   donated, a newborn assigned earlier in this same morph
   becomes the donor (a split chain, still one birth per
   particle), so no particle is ever born out of empty
   space and no particle splits twice. Returns the
   donor's index, or -1 when there is nothing to split
   from (the very first load). */
function nearestDonor(x, y, upto, used){
  var best=-1, bd=1e18;
  for (var j=0;j<upto;j++){
    if (used[j]) continue;
    var q = parts[j];
    if (!q || q.targetFade!==1) continue;
    var qx = (q.rx!==undefined ? q.rx : q.x), qy = (q.ry!==undefined ? q.ry : q.y);
    var dx=qx-x, dy=qy-y, d2=dx*dx+dy*dy;
    if (d2<bd){ bd=d2; best=j; }
  }
  return best;
}

/* FLOWING MORPH transition: particles never disappear
   and reappear on a shape change. EVERY particle that
   changes place — figure and photo-frame alike,
   newborns included, text lines included — RUNS,
   visibly, along its own path from where it sits in
   shape A to its place in shape B, on the ONE shared
   delta-time clock (MORPH_MS, 800ms of real time):
   because every path is flown in the same 800ms —
   however many frames that is on the reader's display —
   a particle's speed is
   proportional to its path length, so the whole pool
   leaves together and lands together at 0.8s,
   nothing forming early and nothing lagging
   behind. A particle that shape B needs but shape A
   did not have is BORN by splitting off an existing
   particle in place (see nearestDonor): it starts
   exactly on its donor, small and behind it, then runs
   to its own place while growing in. A particle shape
   B no longer needs MERGES into the nearest survivor
   (one merge per survivor, chains beyond that) and
   disappears behind it, never vanishing in open space.
   setShape below collects every changing particle into
   morphFig and captures its start; the draw loop flies
   each one from that start toward its live target. */

function easeInOutCubic(t){ return t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }

function setShape(name, instant){
  if (name!=="globe" && !generators[name]) name="orb";
  /* UNIFORM CLOCK: every pair of shapes — Biodata <->
     Pekerjaan included — runs on the one shared
     delta-time MORPH_MS clock (800ms of real time on
     every display, whatever its refresh rate), with
     the same split-delay cap, the same fade rate and
     the same easing. No pair is faster or slower than
     any other. */
  currentShape = name;
  currentPalette = palettes[name] || palettes.orb;
  /* the pool adapts to this screen: figure need for this
     shape plus frame need for this screen's photos */
  COUNT = desiredCount(name);
  if (name==="globe"){
    /* the globe is not a flat target list: its particles
       carry 3D earth vectors and are projected live,
       every frame, by the draw loop */
    globe3 = globeData();
    book3 = null;
    idcard3 = null;
    network3 = null;
    cup3 = null;
    figTargets = [];
  } else if (name==="bookopen"){
    /* the open books are not flat target lists either:
       their particles carry 3D book-space points (the
       SAME bookData model for Tentang) and are
       projected live through each screen's animated
       pose (bookFrame) */
    book3 = bookData();
    globe3 = null;
    idcard3 = null;
    network3 = null;
    cup3 = null;
    figTargets = [];
  } else if (name==="idcard"){
    /* the identity card is not a flat target list
       either: its particles carry 3D card-space points
       and are projected live through the card's
       animated pose (idcardFrame) — floating, swaying,
       its silhouette breathing */
    idcard3 = idcardData();
    globe3 = null;
    book3 = null;
    network3 = null;
    cup3 = null;
    figTargets = [];
  } else if (name==="network"){
    /* the network is not a flat target list either: its
       particles carry 3D cluster-space points (balls and
       links in a turning volume, see networkData) and are
       projected live through the cluster's pose
       (networkFrame) — rotating, tilting, depth-shaded */
    network3 = networkData();
    globe3 = null;
    book3 = null;
    idcard3 = null;
    cup3 = null;
    figTargets = [];
  } else if (name==="cup"){
    /* the cup is not a flat target list either: its
       particles carry 3D cup-space points (body, coffee
       surface, handle, saucer, steam — see cupData) and
       are projected live through the cup's pose
       (projectCup) — swaying in depth, depth-shaded */
    cup3 = cupData();
    globe3 = null;
    book3 = null;
    idcard3 = null;
    network3 = null;
    figTargets = [];
  } else {
    globe3 = null;
    book3 = null;
    idcard3 = null;
    network3 = null;
    cup3 = null;
    /* PEKERJAAN: the network's targets come straight
       from shapeNetworkTargets, already placed in the
       screen's single measured empty zone (top-right,
       beside the heading and above the photo), so they
       must NOT pass through fitTargets, which would
       rescale them back into one big square over the
       photo. When no zone can be measured (phones), it
       returns null and the normal fitted watermark applies. */
    var nt = (name==="network" && typeof shapeNetworkTargets==="function") ? shapeNetworkTargets() : null;
    /* KOPI / HIKING / KEAHLIAN: the cup, the summit and the
       code symbol also come pre-placed in their own
       zones (below the hobby text, clear of the
       paragraph and the photo; the code symbol spans
       almost the full screen as a background watermark
       behind the heading, lead and skill rows), so they
       skip fitTargets for the same reason the network
       does. Each returns null when its zone cannot be
       measured, and the generic fitted watermark applies
       there as before. */
    if (!nt && name==="cup" && typeof shapeCupTargets==="function") nt = shapeCupTargets();
    if (!nt && name==="trail" && typeof shapeTrailTargets==="function") nt = shapeTrailTargets();
    if (!nt && name==="peak" && typeof shapePeakTargets==="function") nt = shapePeakTargets();
    if (!nt && name==="code" && typeof shapeCodeTargets==="function") nt = shapeCodeTargets();
    figTargets = nt || fitTargets(generators[name](), name);
    /* PLACEMENT-VISIBILITY clamp (particle-placement-
       visibility), applied to EVERY flat figure on
       desktop: no important figure point may sit behind
       a photo, where it would be invisible. Each target
       is tested against the VISIBLE rect (visibleRect,
       never the zoomed img rect) of every photo on this
       screen, expanded by a 14px clear margin; a point
       that falls inside is pushed out along its shortest
       exit to just outside that margin, so it stays
       visible in open space beside the photo instead of
       hiding behind it. This is what makes the far-apart
       placement above safe: pushing figures far toward
       their empty side can never push a point behind a
       photo, and points behind TEXT are untouched —
       they are allowed there as long as the text stays
       readable, which the figures' watermark alpha on
       stacked layouts already guarantees. On phones the
       stacked layout has no truly empty zone, so the
       existing faint-watermark behaviour is kept, the
       same exception networkZones makes. */
    if (W >= 760 && typeof visibleRect==="function"){
      var photoRects = [];
      for (var pr2=0; pr2<ringEls.length; pr2++){
        var vr = visibleRect(ringEls[pr2]);
        if (vr && vr.width >= 40 && vr.height >= 40) photoRects.push(vr);
      }
      if (photoRects.length){
        var MARGIN = 14;
        for (var ti2=0; ti2<figTargets.length; ti2++){
          var tp = figTargets[ti2];
          for (var pj=0; pj<photoRects.length; pj++){
            var rr2 = photoRects[pj];
            var ex0 = rr2.left - MARGIN, ex1 = rr2.right + MARGIN;
            var ey0 = rr2.top - MARGIN, ey1 = rr2.bottom + MARGIN;
            if (tp.x > ex0 && tp.x < ex1 && tp.y > ey0 && tp.y < ey1){
              var dL = tp.x - ex0, dR = ex1 - tp.x, dT = tp.y - ey0, dB = ey1 - tp.y;
              var dMin = Math.min(dL, dR, dT, dB);
              if (dMin === dL) tp.x = ex0;
              else if (dMin === dR) tp.x = ex1;
              else if (dMin === dT) tp.y = ey0;
              else tp.y = ey1;
            }
          }
        }
      }
    }
    /* TEXT-AVOIDANCE for the cup and the summit only:
       the reader asked that NO particle of the cup or
       the summit sit behind its paragraph. The trail
       is DELIBERATELY exempt since ?v=49, like the
       code symbol: its zone now runs behind the Lari
       paragraph on purpose, so pushing its targets
       out of the text block would shove the peak back
       down and undo the enlargement — readability
       there comes from the text halo in style.css
       (#hobi h2, .hobby h3/p/.num/.tag2) and the
       trail's thin sparse dots, not from avoidance.
       The code symbol is exempt for the same reason
       it always was: it is a background watermark
       that spans almost the full screen behind the
       heading, lead and skill rows, so pushing its
       targets out of the text blocks would collapse
       it — readability there comes from its dim alpha
       (0.35, set below), not from avoidance. As a
       safety net behind the measured zones (and
       behind the generic fallback when a zone cannot
       be measured), every target that falls inside
       the active screen's text blocks — the hobby
       body, the headings, the lead — is pushed out
       along its shortest exit to just outside the
       block */
    if (W >= 760 && (name==="cup" || name==="peak")){
      var secEl = document.querySelector(".screen.active");
      if (secEl){
        var textRects = [];
        var tEls = secEl.querySelectorAll(".hobby .body, h2, .lead");
        for (var te=0; te<tEls.length; te++){
          /* HOBBY figures (cup, peak — the trail is
             exempt since ?v=49): the clamp
             measures the same SETTLED rects the zone was
             fitted from (settledRectOf) — a live
             getBoundingClientRect at activation is
             inflated ~100px by the entrance transforms
             and would shove the figure's top down onto
             the line the inflated block bottom pretends
             to end at. */
          var tr = (typeof settledRectOf==="function") ? settledRectOf(tEls[te]) : tEls[te].getBoundingClientRect();
          if (tr.width >= 40 && tr.height >= 20) textRects.push(tr);
        }
        var TM = 12;
        for (var tt2=0; tt2<figTargets.length; tt2++){
          var tp2 = figTargets[tt2];
          for (var tj=0; tj<textRects.length; tj++){
            var rr3 = textRects[tj];
            var ex0b = rr3.left - TM, ex1b = rr3.right + TM, ey0b = rr3.top - TM, ey1b = rr3.bottom + TM;
            if (tp2.x > ex0b && tp2.x < ex1b && tp2.y > ey0b && tp2.y < ey1b){
              var dLb = tp2.x - ex0b, dRb = ex1b - tp2.x, dTb = tp2.y - ey0b, dBb = ey1b - tp2.y;
              var dMinB = Math.min(dLb, dRb, dTb, dBb);
              if (dMinB === dLb) tp2.x = ex0b;
              else if (dMinB === dRb) tp2.x = ex1b;
              else if (dMinB === dTb) tp2.y = ey0b;
              else tp2.y = ey1b;
            }
          }
        }
      }
    }
  }
  planFrames();
  /* live photo rects, for placing frame births */
  var rectsNow = [];
  for (var r=0;r<ringEls.length;r++) rectsNow.push(visibleRect(ringEls[r]));
  /* one-to-one bookkeeping for this morph: donorUsed[j]
     marks a particle that has already given birth once
     in this change, genOf[j] is its split generation
     (0 for particles that were already alive). The
     split-chain delay each generation carries below is
     a FRACTION of the shared morph clock (0.1 of the
     clock per generation, capped at 0.3 of the clock),
     never a fixed frame count, so it scales with the
     delta-time MORPH_MS clock on its own: a generation
     waits 0.1 of the 800ms (80ms) and the cap is 0.3
     of it (240ms), on every display. */
  var donorUsed = {}, genOf = [];
  /* FLOWING assignment for flat figures: each surviving
     figure particle is matched to its NEAREST still-free
     target in the new figure (greedy, each target taken
     once), so shape A melts locally into shape B along
     short visible runs instead of dots crossing the
     whole screen; births take the targets left over.
     The 3D figures keep index assignment: their points
     carry colours baked per model point. */
  var figAssign = null;
  if (figTargets.length && name!=="globe" && name!=="bookopen" && name!=="idcard"){
    /* ALL FLAT FIGURES — MATCHED TARGET COUNT (was
       Lari-only in ?v=37, generalised in ?v=48): every
       flat figure's targets are generated at the full
       pool COUNT, but the figure only ever gets COUNT
       minus the photo frames' share of slots. The
       greedy nearest-first matching below then claimed
       only the targets nearest the previous screen's
       figure and left the far targets unclaimed, so
       which part of the figure vanished depended on
       the direction of entry — on Hiking the left peak
       and the base line came and went at random, and
       the same overflow sat in the cup and every other
       flat figure. Trimming the target list EVENLY (a
       stride over the randomly ordered samples, which
       keeps the core/shoulder mix and the density
       along the whole figure) down to exactly the
       number of figure slots means every remaining
       target is claimed exactly once, so the whole
       figure renders complete at one even thickness.
       This block only runs when figTargets is
       non-empty — exactly the flat figures on the
       greedy path. The 3D figures (globe, bookopen,
       idcard, and the network and cup models) leave
       figTargets empty and keep their index/stride
       assignment elsewhere, so they are untouched.
       The trail's trim is byte-for-byte the stride it
       always had; only its reach is wider now. */
    var figSlots = COUNT - framePlan.length;
    if (figSlots > 40 && figTargets.length > figSlots){
      var tStride = figTargets.length / figSlots, tSub = [];
      for (var tsi=0; tsi<figSlots; tsi++) tSub.push(figTargets[Math.floor(tsi*tStride)]);
      figTargets = tSub;
    }
    figAssign = {};
    var usedT = {}, survSlots = [], bornSlots = [];
    for (var ai=framePlan.length; ai<COUNT; ai++){
      var ap = parts[ai];
      var aBirth = !ap || (ap.targetFade===0 && (ap.fade||0) <= 0.02);
      var slot = {i:ai, x: ap ? (ap.rx!==undefined ? ap.rx : ap.x) : 0, y: ap ? (ap.ry!==undefined ? ap.ry : ap.y) : 0};
      if (aBirth) bornSlots.push(slot); else survSlots.push(slot);
    }
    var ordered = survSlots.concat(bornSlots), oi, ti;
    for (oi=0; oi<ordered.length; oi++){
      var sl = ordered[oi], bestT = -1, bdT = 1e18;
      for (ti=0; ti<figTargets.length; ti++){
        if (usedT[ti]) continue;
        var tdx = figTargets[ti].x - sl.x, tdy = figTargets[ti].y - sl.y, td2 = tdx*tdx + tdy*tdy;
        if (td2 < bdT){ bdT = td2; bestT = ti; }
      }
      if (bestT < 0){
        /* more particles than targets: reuse the nearest */
        for (ti=0; ti<figTargets.length; ti++){
          var udx = figTargets[ti].x - sl.x, udy = figTargets[ti].y - sl.y, ud2 = udx*udx + udy*udy;
          if (ud2 < bdT){ bdT = ud2; bestT = ti; }
        }
      }
      if (bestT >= 0){ usedT[bestT] = 1; figAssign[sl.i] = bestT; }
    }
  }
  var fi = 0;
  /* surviving FIGURE particles of this change, collected
     for the direct morph set up after the loop */
  var morphFig = [];
  for (var i=0;i<COUNT;i++){
    var plan = i < framePlan.length ? framePlan[i] : null;
    var p = parts[i];
    var isNew = !p;
    if (isNew){
      p = parts[i] = {x:0, y:0, tx:0, ty:0, s:rand(2.4,3.8), c:currentPalette[(Math.random()*currentPalette.length)|0], ph:rand(0,6.28), ease:rand(.03,.065), orb:rand(0.6,1.3), osp:rand(.006,.014), boost:0, ox:0, oy:0, near:0, role:"fig", fRect:0, fRing:0, fPad:0, fFrac:0, snap:false, alphaMul:1, fade:0, targetFade:1, txt:false, mergeTo:null, morph:null, morphAlpha:1, shFrom:0, shTo:0, shT:1};
    }
    /* a particle that had fully merged away counts as new
       again: it must be reborn out of an old particle */
    var reborn = !isNew && p.targetFade===0 && (p.fade||0) <= 0.02;
    var birth = isNew || reborn;
    if (birth) p.morphDelay = 0; /* a donor assignment below may raise this for split generations */
    p.targetFade = 1;
    p.fadeRate = 0;
    p.mergeTo = null;
    if (instant || reduced){ p.morph = null; p.morphAlpha = 1; }
    /* ALIGNED birth-behind rule (globe, book, every
       figure): a birthing particle is flagged so the
       draw loop renders it BEHIND every established
       particle until it has fully faded in — it starts
       transparent and small on top of its donor, then
       fades and grows in as it slides out from behind
       that donor, never popping up in front */
    p.birthing = birth;
    p.behind = birth;
    p.c = currentPalette[(Math.random()*currentPalette.length)|0];
    /* shape assignment for this screen: a newborn particle
       is born already wearing its shape (it fades in from
       behind an old one anyway), but a surviving particle
       keeps its old shape as shFrom and morphs into the
       new one, so the bulat-ke-daimon change is a visible
       transition flown together with the move itself. An
       instant load (resize) never restarts a morph. */
    var pickedShape = pickShape(name);
    if (birth){ p.shFrom = pickedShape; p.shTo = pickedShape; p.shT = 1; }
    else if (!instant && pickedShape !== p.shTo){ p.shFrom = (p.shTo===undefined ? pickedShape : p.shTo); p.shTo = pickedShape; p.shT = 0; }
    if (plan){
      /* this particle runs to a photo and becomes part of
         one of its two organic rings. Frame dots wear the
         same varied glyphs as the figures — bulat, daimon,
         kotak, segitiga, bintang — assigned by the plan so
         the five shapes spread evenly through BOTH the
         inner and the outer ring (see planFrames), and
         their sizes are NOT uniform either: each dot takes
         its own size factor from the plan, so big and
         small dots mix around the photo, and it carries
         the plan's radial wobble data, so its distance
         from the photo edge undulates instead of tracing
         a ruled square */
      p.role = "frame";
      p.txt = false;
      /* frame particles fly too: on a real screen change
         a ring dot runs, visibly and on the same shared
         clock as the figure, from the old screen's photo
         ring to its place on the new photo's ring */
      if (!instant && !reduced) morphFig.push(p);
      else p.morph = null;
      /* settle on the plan's glyph for this slot: a newborn
         or an instant load wears it at once, a survivor
         morphs into it exactly like a figure particle
         morphs between screens (retargeting any morph the
         generic assignment above already started) */
      var frameShape = (plan.shape===undefined ? 0 : plan.shape);
      if (birth || instant){ p.shFrom = frameShape; p.shTo = frameShape; p.shT = 1; }
      else if (p.shT < 1){ p.shTo = frameShape; }
      else if (frameShape !== p.shTo){ p.shFrom = p.shTo; p.shTo = frameShape; p.shT = 0; }
      p.s = 2.4 * plan.sz;
      p.alphaMul = 1;
      p.g3 = null; p.bKind = null; p.i3 = null; p.n3 = null; p.depthA = 1; p.depthS = 1;
      p.fRect = plan.rectIdx; p.fRing = plan.ring;
      p.fPad = plan.pad; p.fFrac = plan.frac;
      p.fWob = plan.wob; p.fWobAmp = plan.wobAmp; p.fWobPh = plan.wobPh;
      var rc0 = rectsNow[p.fRect];
      if (rc0 && rc0.width >= 40){
        var per0 = 2*((rc0.width+p.fPad*2)+(rc0.height+p.fPad*2));
        var fp0 = framePoint(rc0, p.fPad, plan.frac*per0);
        p.tx = fp0.x; p.ty = fp0.y;
      }
      p.snap = false;
      if (birth){
        /* born out of the nearest old particle: starts
           exactly on top of it, invisible, then slides
           out from behind it into its place on the frame
           while fading in. On an instant load it is simply
           placed, still fading in from transparent. */
        var diF = nearestDonor(p.tx, p.ty, i, donorUsed);
        if (diF >= 0){ donorUsed[diF] = 1; genOf[i] = (genOf[diF]||0) + 1; p.morphDelay = Math.min(0.3, genOf[i]*0.1); var donorF = parts[diF]; p.x = (donorF.rx!==undefined ? donorF.rx : donorF.x); p.y = (donorF.ry!==undefined ? donorF.ry : donorF.y); }
        else { p.x = p.tx; p.y = p.ty; }
        p.fade = 0;
        if (instant){ p.x = p.tx; p.y = p.ty; }
      } else if (instant){
        p.snap = true;
      }
    } else if (name==="bookopen"){
      /* this one joins the 3D book: it keeps a book-space
         point with its own graded colour (gradasi) baked
         in, and its target is wherever that point
         projects right now; the draw loop keeps the
         target moving as the book floats, sways and
         turns its loose page. bKind records which
         screen's pose projects it (Tentang). */
      p.role = "book3d";
      p.bKind = name;
      p.alphaMul = (W < 760) ? 0.7 : 1;
      p.depthA = 1; p.depthS = 1;
      p.b3 = book3[fi++ % book3.length];
      /* book dots are assigned BOLD and per-stroke: the
         base size is larger than the old thin stroke
         (1.85-2.75 against the old 1.5-2.3) and each
         book-space point carries its own size factor
         (sz from bookData: cover outline 1.55, page
         outline 1.4, text lines 1.35, gold spine 1.8,
         page interiors 0.85), so the outlines, writing
         and spine draw thick and tegas while the page
         interiors stay light */
      p.s = rand(2.0, 2.9) * (p.b3.sz || 1);
      if (p.b3.eq){
        /* the ribbon bookmark's dots are EXACTLY one
           size and one glyph: a fixed size instead of
           the random band, and a settled circle instead
           of the five-glyph mix, so the thin ribbon
           reads as an even dotted band, never a clump
           of mixed big and small shapes */
        p.s = 2.2 * (p.b3.sz || 1);
        p.shFrom = 0; p.shTo = 0; p.shT = 1;
      }
      p.c = p.b3.c;
      p.txt = !!p.b3.txt;
      var bp0 = projectBook(p.b3);
      p.tx = bp0.x; p.ty = bp0.y;
      /* every particle here joins the shared flowing
         morph, newborns and text lines included, so
         nothing lands early and prints its line before
         the book does */
      if (!instant && !reduced) morphFig.push(p); /* every figure particle flies, newborns and text lines included: no subgroup fades or lands on its own clock */
      else p.morph = null;
      if (birth){
        var diB = nearestDonor(p.tx, p.ty, i, donorUsed);
        if (diB >= 0){ donorUsed[diB] = 1; genOf[i] = (genOf[diB]||0) + 1; p.morphDelay = Math.min(0.3, genOf[i]*0.1); var donorB = parts[diB]; p.x = (donorB.rx!==undefined ? donorB.rx : donorB.x); p.y = (donorB.ry!==undefined ? donorB.ry : donorB.y); }
        else { p.x = p.tx; p.y = p.ty; }
        p.fade = 0;
        if (instant){ p.x = p.tx; p.y = p.ty; }
      } else if (instant){
        p.x = p.tx; p.y = p.ty;
      }
    } else if (name==="idcard"){
      /* this one joins the 3D identity card: it keeps a
         card-space point with its own graded colour
         (gradasi) baked in, and its target is wherever
         that point projects right now; the draw loop
         keeps the target moving as the card floats and
         sways as one rigid object. LIVELY CARD: each
         card dot takes its own size in a narrow band
         (1.95..2.55, around the old uniform 2.2) and a
         small orbit drift like the other figures, so
         big and small glyphs mix along the strokes the
         way they do on every other screen — varied
         enough to feel alive, tight enough that the
         frame, the silhouette and the three data lines
         still read clearly and never clump */
      p.role = "idcard3d";
      p.alphaMul = (W < 760) ? 0.7 : 1;
      p.depthA = 1; p.depthS = 1;
      p.g3 = null; p.b3 = null;
      p.i3 = idcard3[fi++ % idcard3.length];
      p.s = rand(1.95, 2.55);
      p.orb = rand(0.3, 0.8);
      p.c = p.i3.c;
      p.txt = !!p.i3.txt;
      var cp0 = projectIdCard(p.i3);
      p.tx = cp0.x; p.ty = cp0.y;
      /* every particle here joins the shared flowing
         morph, newborns and data lines included, so
         nothing lands early and prints its line before
         the card does */
      if (!instant && !reduced) morphFig.push(p); /* every figure particle flies, newborns and text lines included: no subgroup fades or lands on its own clock */
      else p.morph = null;
      if (birth){
        var diC = nearestDonor(p.tx, p.ty, i, donorUsed);
        if (diC >= 0){ donorUsed[diC] = 1; genOf[i] = (genOf[diC]||0) + 1; p.morphDelay = Math.min(0.3, genOf[i]*0.1); var donorC = parts[diC]; p.x = (donorC.rx!==undefined ? donorC.rx : donorC.x); p.y = (donorC.ry!==undefined ? donorC.ry : donorC.y); }
        else { p.x = p.tx; p.y = p.ty; }
        p.fade = 0;
        if (instant){ p.x = p.tx; p.y = p.ty; }
      } else if (instant){
        p.x = p.tx; p.y = p.ty;
      }
    } else if (name==="network"){
      /* this one joins the 3D network cluster: it keeps a
         cluster-space point (a dot on a ball, along a link,
         or a lone satellite) with its own colour baked in,
         and its target is wherever that point projects
         right now; the draw loop keeps the target moving
         as the whole volume turns */
      p.role = "network3d";
      p.alphaMul = (W < 760) ? 0.7 : 1;
      p.depthA = 1; p.depthS = 1;
      p.g3 = null; p.b3 = null; p.i3 = null;
      p.n3 = network3[fi++ % network3.length];
      p.s = rand(1.9, 2.6) * (p.n3.sz || 1);
      p.c = p.n3.c;
      p.txt = false;
      var np0 = projectNetwork(p.n3);
      p.tx = np0.x; p.ty = np0.y;
      if (!instant && !reduced) morphFig.push(p); /* every figure particle flies, newborns included: no subgroup fades or lands on its own clock */
      else p.morph = null;
      if (birth){
        var diN = nearestDonor(p.tx, p.ty, i, donorUsed);
        if (diN >= 0){ donorUsed[diN] = 1; genOf[i] = (genOf[diN]||0) + 1; p.morphDelay = Math.min(0.3, genOf[i]*0.1); var donorN = parts[diN]; p.x = (donorN.rx!==undefined ? donorN.rx : donorN.x); p.y = (donorN.ry!==undefined ? donorN.ry : donorN.y); }
        else { p.x = p.tx; p.y = p.ty; }
        p.fade = 0;
        if (instant){ p.x = p.tx; p.y = p.ty; }
      } else if (instant){
        p.x = p.tx; p.y = p.ty;
      }
    } else if (name==="cup"){
      /* this one joins the 3D cup: it keeps a cup-space
         point (body wall, rim, coffee surface, handle,
         foot, saucer or steam) with its own colour baked
         in, and its target is wherever that point
         projects right now; the draw loop keeps the
         target moving as the cup sways and floats */
      p.role = "cup3d";
      p.alphaMul = (W < 760) ? 0.7 : 1;
      p.depthA = 1; p.depthS = 1;
      p.g3 = null; p.b3 = null; p.i3 = null; p.n3 = null;
      /* STRIDE assignment through the whole model, not
         plain sequence: the model holds FIG_NEED.cup
         points, but the MAX_COUNT cap can leave fewer
         figure slots than that (the photo frames take
         their share of the pool first), and handing the
         model out in array order (fi % length) gave
         particles only to its first points — body, rim,
         coffee — while the handle, foot, saucer and ALL
         of the steam, built last, never reached a single
         particle and the cup read as an unclear blob.
         Striding evenly across the full model gives
         every part its proportional share of whatever
         slots exist, so the complete cup — steam
         included — renders at any cap. */
      var cupSlots = Math.max(1, COUNT - framePlan.length);
      p.u3 = cup3[Math.floor(fi * cup3.length / cupSlots) % cup3.length];
      fi++;
      /* steam dots are born a touch LARGER (x1.3) than body
         dots, so the plumes read as soft puffs of smoke
         rather than stray sparks of the body's own size */
      p.s = rand(1.9, 2.6) * (p.u3.sz || 1) * (p.u3.steam ? 1.3 : 1);
      p.c = p.u3.c;
      p.txt = false;
      var kp0 = projectCup(p.u3);
      p.tx = kp0.x; p.ty = kp0.y;
      if (!instant && !reduced) morphFig.push(p); /* every figure particle flies, newborns included: no subgroup fades or lands on its own clock */
      else p.morph = null;
      if (birth){
        var diK = nearestDonor(p.tx, p.ty, i, donorUsed);
        if (diK >= 0){ donorUsed[diK] = 1; genOf[i] = (genOf[diK]||0) + 1; p.morphDelay = Math.min(0.3, genOf[i]*0.1); var donorK = parts[diK]; p.x = (donorK.rx!==undefined ? donorK.rx : donorK.x); p.y = (donorK.ry!==undefined ? donorK.ry : donorK.y); }
        else { p.x = p.tx; p.y = p.ty; }
        p.fade = 0;
        if (instant){ p.x = p.tx; p.y = p.ty; }
      } else if (instant){
        p.x = p.tx; p.y = p.ty;
      }
    } else if (name==="globe"){
      /* this one joins the 3D globe: it keeps an earth
         vector, and its target is wherever that vector
         projects right now; the draw loop keeps the
         target moving as the ball turns */
      p.role = "globe3d";
      p.alphaMul = 1;
      p.depthA = 1; p.depthS = 1;
      p.g3 = globe3[fi++ % globe3.length];
      /* baked colour from globeData: the shared
         terracotta ramp, gold only on hubs and routes */
      if (p.g3.c) p.c = p.g3.c;
      p.txt = false;
      var gp0 = projectGlobe(p.g3);
      p.tx = gp0.x; p.ty = gp0.y;
      if (!instant && !reduced) morphFig.push(p); /* every figure particle flies, newborns and text lines included: no subgroup fades or lands on its own clock */
      else p.morph = null;
      if (birth){
        var diG = nearestDonor(p.tx, p.ty, i, donorUsed);
        if (diG >= 0){ donorUsed[diG] = 1; genOf[i] = (genOf[diG]||0) + 1; p.morphDelay = Math.min(0.3, genOf[i]*0.1); var donorG = parts[diG]; p.x = (donorG.rx!==undefined ? donorG.rx : donorG.x); p.y = (donorG.ry!==undefined ? donorG.ry : donorG.y); }
        else { p.x = p.tx; p.y = p.ty; }
        p.fade = 0;
        if (instant){ p.x = p.tx; p.y = p.ty; }
      } else if (instant){
        p.x = p.tx; p.y = p.ty;
      }
    } else {
      /* this one runs to the thematic figure. On phones
         the stacked layout leaves no empty zone, so figure
         dots fade back into a watermark there; on desktop
         they sit in open space at full strength. The code
         symbol is the exception on every width: it is a
         full-screen background watermark behind the
         heading, lead and skill rows, so it always runs
         dim (alphaMul 0.35, well under the 0.7 stacked
         watermark) and the text stays clearly readable. */
      p.role = "fig";
      p.g3 = null; p.depthA = 1; p.depthS = 1;
      p.alphaMul = (name==="code") ? 0.35 : ((W < 760 && name!=="globe" && name!=="orb") ? 0.7 : 1);
      var t = (figAssign && figAssign[i]!==undefined) ? figTargets[figAssign[i]] : figTargets[fi % figTargets.length];
      fi++;
      p.tx = t.x; p.ty = t.y;
      p.txt = !!t.txt;
      /* a target may pin its own colour, which then
         wins over the random palette pick the rest of
         the figure wears */
      if (t.c) p.c = t.c;
      /* LARI only: a trail particle keeps its place
         along the route (flowU, 0 at the foot, 1 at the
         summit) and its offset from the route's fitted
         line, so the draw loop can stream it slowly up
         the path, foot to peak, looping. Every other
         flat figure clears the fields, so the flow can
         never leak onto another screen */
      if (name==="trail" && t.fu!==undefined && trailPathPts){
        p.flowU = t.fu;
        var fpT = trailPointAt(t.fu);
        p.flowOx = t.x - fpT.x; p.flowOy = t.y - fpT.y;
      } else p.flowU = undefined;
      /* idle drift: trail dots wander a touch wider in
         their tiny orbit, so the softened figure visibly
         pulses in place; every other flat figure keeps
         the standard drift the pool was born with */
      p.orb = (name==="trail") ? rand(1.1, 2.1) : rand(0.6, 1.3);
      if (!instant && !reduced) morphFig.push(p); /* every figure particle flies, newborns and text lines included: no subgroup fades or lands on its own clock */
      else p.morph = null;
      if (birth){
        var di = nearestDonor(t.x, t.y, i, donorUsed);
        if (di >= 0){ donorUsed[di] = 1; genOf[i] = (genOf[di]||0) + 1; p.morphDelay = Math.min(0.3, genOf[i]*0.1); var donor = parts[di]; p.x = (donor.rx!==undefined ? donor.rx : donor.x); p.y = (donor.ry!==undefined ? donor.ry : donor.y); }
        else { p.x = t.x; p.y = t.y; }
        p.fade = 0;
        if (instant){ p.x = t.x; p.y = t.y; }
      } else if (instant){
        p.x = t.x; p.y = t.y;
      }
    }
    if (!instant && !birth) p.boost = 1; /* kept for the gentle settle after the flight lands; the flight itself is flown by the morph clock, never by the boost */
  }
  /* flowing-morph setup for every changing particle,
     figure and frame alike: capture where each one is
     rendered right now as the START of its run. In the
     draw loop each particle is flown from this start
     toward its live target on the shared clock, fully
     visible the whole way. A birthing particle starts
     on its donor's position (p.x/p.y, set above), not
     on wherever it last rendered, so the split visibly
     happens in place on the donor before both run.
     Dying particles are never included (they keep
     homing into their survivor below, fading and
     behind). */
  if (morphFig.length){
    for (var mi=0; mi<morphFig.length; mi++){
      var mp = morphFig[mi];
      mp.morph = {
        sx: (mp.birthing ? mp.x : (mp.rx!==undefined ? mp.rx : mp.x)),
        sy: (mp.birthing ? mp.y : (mp.ry!==undefined ? mp.ry : mp.y)),
        /* t starts at exactly 0 for every particle and
           every particle runs the same duration: no
           longer clock for text lines, so the whole pool
           leaves on the same frame and lands fully
           formed on the same frame. Split generations
           carry a small delay (they can only split once
           their donor exists) and a proportionally
           shorter run, so they still land together. */
        t: 0,
        delay: mp.birthing ? Math.min(mp.morphDelay||0, 0.3) : 0
      };
      mp.morphAlpha = 1;
      mp.behind = !!mp.birthing;
    }
  }
  /* surplus particles do not vanish where they float:
     each one homes into another particle, shrinking and
     fading as it arrives, so it disappears behind the
     particle that absorbed it. ONE-TO-ONE death rule,
     the mirror of the birth rule: each survivor may
     absorb at most ONE surplus particle per morph; when
     every survivor already absorbs one, a surplus
     particle merges into the nearest other surplus
     particle that is itself on its way into a survivor
     (a merge chain, still one absorption per particle),
     so no particle ever removes more than one other. */
  var absorbedBy = {}, chainUsed = {};
  for (var k=COUNT;k<parts.length;k++){
    var sp = parts[k];
    if (sp.targetFade===1 || (sp.fade||0) > 0.02){
      sp.targetFade = 0;
      sp.fadeRate = 0;
      sp.morph = null;
      sp.morphAlpha = 1;
      /* ALIGNED death-behind rule: a surplus particle is
         flagged behind too, so as it shrinks and fades
         into the particle absorbing it, it sinks BEHIND
         the established particles and disappears behind
         that particle, never vanishing in front */
      sp.birthing = false;
      sp.behind = true;
      sp.mergeTo = null;
      var mtIdx = -1, mbd = 1e18, mj;
      for (mj=0; mj<COUNT; mj++){
        if (absorbedBy[mj]) continue;
        var mq = parts[mj];
        if (!mq || mq.targetFade!==1) continue;
        var mdx = mq.tx - sp.x, mdy = mq.ty - sp.y, md2 = mdx*mdx + mdy*mdy;
        if (md2 < mbd){ mbd = md2; mtIdx = mj; }
      }
      if (mtIdx >= 0){
        absorbedBy[mtIdx] = 1;
        sp.mergeTo = parts[mtIdx];
      } else {
        var cIdx = -1, cbd = 1e18, cj;
        for (cj=COUNT; cj<parts.length; cj++){
          if (cj===k || chainUsed[cj]) continue;
          var cq = parts[cj];
          if (!cq || !cq.mergeTo) continue;
          var cdx = cq.x - sp.x, cdy = cq.y - sp.y, cd2 = cdx*cdx + cdy*cdy;
          if (cd2 < cbd){ cbd = cd2; cIdx = cj; }
        }
        if (cIdx >= 0){
          chainUsed[cIdx] = 1;
          sp.mergeTo = parts[cIdx];
        } else {
          var mt = nearestSurvivor(sp.x, sp.y, COUNT);
          if (mt) sp.mergeTo = mt;
        }
      }
    }
  }
}
