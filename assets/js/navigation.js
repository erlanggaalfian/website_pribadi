/* ============================================================
   navigation.js — navigasi antar layar saja: deck layar,
   titik indikator, tombol, roda mouse, geser sentuh, dan
   keyboard.
   ============================================================ */
/* ================= DECK: screens replace each other, no page scroll ================= */
var deck = document.getElementById("deck");
var screens = Array.prototype.slice.call(deck.querySelectorAll(".screen"));
var countEl = document.getElementById("deckCount");
var dotsEl = document.getElementById("deckDots");
var prevBtn = document.getElementById("deckPrev");
var nextBtn = document.getElementById("deckNext");
var hintEl = document.getElementById("deckHint");
var cur = 0, locked = false;
/* ONE SCREEN PER GESTURE: gestureLockUntil is stamped by
   every successful goTo (wheel, swipe, keys, buttons and
   dots alike). While it is in the future, no scroll
   gesture may start another move, so a single flick can
   never chain into a second screen, skip one, or land
   mid-screen — the next move is only accepted once the
   transition has fully finished and the gesture is over */
var gestureLockUntil = 0;
function pad2(n){ return (n<10?"0":"")+n; }
screens.forEach(function(s, i){
  var b = document.createElement("button");
  b.type = "button";
  b.setAttribute("role","tab");
  b.setAttribute("aria-label","Layar "+(i+1)+" dari "+screens.length);
  b.innerHTML = "<i></i>";
  b.addEventListener("click", function(){ goTo(i); });
  dotsEl.appendChild(b);
});
var dots = Array.prototype.slice.call(dotsEl.children);
function activate(idx){
  var sc = screens[idx];
  sc.scrollTop = 0;
  sc.querySelectorAll(".rv").forEach(function(el, i){
    el.style.setProperty("--rvd", (i*90)+"ms");
    el.classList.remove("in");
    void el.offsetWidth;
    el.classList.add("in");
  });
  /* collect this screen's photos FIRST: setShape splits the
     one particle pool between the figure and these photos'
     frames, so it needs to know the photos before it runs */
  /* every screen is dark now, so every screen's photos get
     their particle frame rings, exactly as the light screens
     had them before */
  ringEls = [];
  sc.querySelectorAll("figure").forEach(function(fg){
    /* the Biodata photo band is framed by its FIGURE, not
       its img: the band clips its img (overflow hidden)
       while the img itself is zoomed with a static
       scale(1.14), so the img's own rect swells ~7% past
       the visible photo on every side and a frame measured
       from it floated far off the photo — worst at the
       bottom. The figure's rect IS the visible photo box,
       so the rings hug its edge at the same tight 4-6px
       as every other photo */
    ringEls.push(fg.classList.contains("band") ? fg : (fg.querySelector(".frame") || fg.querySelector("img") || fg));
  });
  setShape(sc.getAttribute("data-shape") || "orb");
  alphaBase = 1;
  /* every screen shares the hero's dark stage backdrop */
  var sb = document.getElementById("stageBg");
  if (sb) sb.className = "bg-hero";
  var navId = sc.getAttribute("data-nav") || sc.id;
  document.querySelectorAll(".rail nav a, .mhead nav a").forEach(function(a){
    a.classList.toggle("active", a.getAttribute("href")==="#"+navId);
  });
  dots.forEach(function(d, i){ d.classList.toggle("active", i===idx); });
  var label = pad2(idx+1)+" / "+pad2(screens.length);
  if (countEl) countEl.textContent = label;
  if (railPct) railPct.textContent = label;
  if (bar) bar.style.width = ((idx+1)/screens.length*100)+"%";
  prevBtn.disabled = idx===0;
  nextBtn.disabled = idx===screens.length-1;
  if (hintEl) hintEl.style.opacity = idx===0 ? "1" : "0";
  if (sc.id) history.replaceState(null, "", "#"+sc.id);
}
function goTo(idx){
  if (locked || idx===cur || idx<0 || idx>=screens.length) return;
  locked = true;
  gestureLockUntil = Date.now() + 1100;
  deck.setAttribute("data-dir", idx>cur ? "fwd" : "back");
  screens[cur].classList.remove("active");
  cur = idx;
  screens[cur].classList.add("active");
  activate(cur);
  setTimeout(function(){ locked = false; }, reduced ? 60 : 700);
}
function next(){ goTo(cur+1); }
function prev(){ goTo(cur-1); }
prevBtn.addEventListener("click", prev);
nextBtn.addEventListener("click", next);
/* nav links jump straight to their screen */
document.querySelectorAll('.rail nav a, .mhead nav a, .rail .mark, .mhead .mark').forEach(function(a){
  a.addEventListener("click", function(e){
    var href = a.getAttribute("href") || "";
    if (href.charAt(0)!=="#") return;
    var id = href.slice(1);
    for (var i=0;i<screens.length;i++){
      if (screens[i].id===id || screens[i].getAttribute("data-nav")===id){ e.preventDefault(); goTo(i); return; }
    }
  });
});
/* wheel: ONE gesture moves EXACTLY one screen, never two.
   A trackpad flick or a fast wheel spin is not one event
   but a stream of them, followed by a long momentum tail;
   the old per-event lock let that tail fire again the
   moment the lock expired, skipping a screen. Now the
   deltas of one gesture are accumulated: the first
   gesture that crosses the threshold moves one screen
   and marks itself SPENT, and every later event of the
   same gesture (gap under 200ms since the previous one)
   is ignored, however long the tail runs. Only a quiet
   pause of 200ms or more starts a new gesture, and the
   shared gestureLockUntil must also have passed, so the
   previous transition has fully finished. If the active
   screen itself still has hidden overflow (small
   phones), let that finish scrolling first. */
var lastWheelAt = 0, wheelAcc = 0, wheelSpent = false;
window.addEventListener("wheel", function(e){
  var now = Date.now();
  var gap = now - lastWheelAt;
  lastWheelAt = now;
  if (gap > 200){ wheelAcc = 0; wheelSpent = false; }
  var sc = screens[cur];
  var canScroll = sc.scrollHeight > sc.clientHeight + 4;
  if (canScroll){
    var down = e.deltaY > 0;
    var atEnd = down ? (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) : (sc.scrollTop <= 4);
    if (!atEnd){ wheelAcc = 0; return; }
  }
  if (wheelSpent) return;
  if (locked || now < gestureLockUntil) return;
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) < 40) return;
  var goDown = wheelAcc > 0;
  wheelSpent = true;
  wheelAcc = 0;
  if (goDown) next(); else prev();
}, {passive:true});
/* touch swipe: one touch sequence moves at most one
   screen — the sequence is marked spent on its first
   qualifying swipe, and the shared gestureLockUntil
   blocks any swipe that lands while the previous
   transition is still running */
var touchY = null, touchSpent = false;
window.addEventListener("touchstart", function(e){ touchY = e.touches[0].clientY; touchSpent = false; }, {passive:true});
window.addEventListener("touchend", function(e){
  if (touchY===null || touchSpent) return;
  var dy = touchY - e.changedTouches[0].clientY;
  touchY = null;
  var sc = screens[cur];
  if (sc.scrollHeight > sc.clientHeight + 4){
    var atEnd = dy>0 ? (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) : (sc.scrollTop <= 4);
    if (!atEnd) return;
  }
  if (Math.abs(dy) < 56 || locked || Date.now() < gestureLockUntil) return;
  touchSpent = true;
  if (dy > 0) next(); else prev();
}, {passive:true});
/* keyboard: a held key's auto-repeat is not a new
   gesture — repeats are ignored, one press, one screen */
window.addEventListener("keydown", function(e){
  if (e.repeat) return;
  if (e.key==="ArrowDown" || e.key==="ArrowRight" || e.key==="PageDown" || e.key===" "){ e.preventDefault(); next(); }
  else if (e.key==="ArrowUp" || e.key==="ArrowLeft" || e.key==="PageUp"){ e.preventDefault(); prev(); }
  else if (e.key==="Home"){ e.preventDefault(); goTo(0); }
  else if (e.key==="End"){ e.preventDefault(); goTo(screens.length-1); }
});
/* start screen from hash, default first */
var startIdx = 0;
if (location.hash){
  var hid = location.hash.slice(1);
  for (var i=0;i<screens.length;i++){ if (screens[i].id===hid){ startIdx = i; break; } }
}
cur = startIdx;
screens[cur].classList.add("active");
activate(cur);
