/* ============================================================
   main.js — interaksi kursor dan klik (sentuhan partikel)
   serta bootstrap: animasi masuk teks dan penyalaan awal.
   ============================================================ */
var rvEls = Array.prototype.slice.call(document.querySelectorAll(".rv"));
if (!reduced) rvEls.forEach(function(el){ el.classList.add("anim"); });

/* pointer interactivity: figure particles near the cursor
   or a fingertip are gently pushed away, swell and
   brighten; a tap or click bursts them outward. Frame
   particles take the same offsets, only smaller (the
   hover push in particles.js, and a burst scaled to
   0.3 here), so a photo's frame stirs when touched and
   then settles back flush with the photo. There is
   no global parallax either, so hovering anywhere on the
   page, the rail included, shifts nothing wholesale and
   the photo frames stay flush with their photos. The canvas itself
   stays pointer-events:none and behind the content, so
   this never blocks reading or taps. */
var pointer = {x:-9999, y:-9999, active:0};
function burst(bx, by){
  for (var i=0;i<parts.length;i++){
    var p=parts[i];
    if (p.rx===undefined || p.targetFade===0 || (p.depthA!==undefined && p.depthA<0.05)) continue;
    var dx=p.rx-bx, dy=p.ry-by, d2=dx*dx+dy*dy;
    if (d2<210*210 && d2>0.01){
      var d=Math.sqrt(d2), f=(1-d/210)*9*(p.role==="frame" ? 0.3 : 1);
      p.ox=(p.ox||0)+(dx/d)*f; p.oy=(p.oy||0)+(dy/d)*f;
    }
  }
}
window.addEventListener("pointermove", function(e){
  pointer.x=e.clientX; pointer.y=e.clientY; pointer.active=1;
}, {passive:true});
window.addEventListener("pointerdown", function(e){
  pointer.x=e.clientX; pointer.y=e.clientY; pointer.active=1;
  if (!reduced) burst(e.clientX, e.clientY);
}, {passive:true});
window.addEventListener("pointerup", function(e){
  if (e.pointerType!=="mouse" && e.pointerType!=="pen") pointer.active=0;
}, {passive:true});
document.addEventListener("mouseleave", function(){ pointer.active=0; });
window.addEventListener("blur", function(){ pointer.active=0; });

window.addEventListener("resize", resize);
resize();
if (reduced){ setShape("globe", true); draw(); }
else requestAnimationFrame(draw);
