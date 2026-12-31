// Măng Tre — video mở đầu web (chạy mỗi lần vào trang chủ, bỏ qua được)
(function () {
  var box = document.getElementById('intro');
  var vid = document.getElementById('intro-video');
  var btnSound = document.getElementById('intro-sound');
  var btnSkip = document.getElementById('intro-skip');
  var bar = document.getElementById('intro-bar');
  if (!box || !vid) return;

  // mỗi phiên trình duyệt chỉ tự chạy 1 lần (mở tab mới thì chạy lại)
  var seen = false;
  try { seen = sessionStorage.getItem('mt.intro') === '1'; } catch (e) {}
  if (seen) return;

  function close() {
    try { sessionStorage.setItem('mt.intro', '1'); } catch (e) {}
    box.classList.add('is-out');
    setTimeout(function () { box.hidden = true; vid.pause(); vid.src = ''; }, 650);
  }

  vid.src = 'assets/video/intro.mp4';
  box.hidden = false;
  requestAnimationFrame(function () { box.classList.add('is-in'); });

  var started = false;
  vid.play().catch(function () {
    // autoplay bị chặn: chạm lần đầu là chạy
    document.addEventListener('pointerdown', function once() {
      document.removeEventListener('pointerdown', once);
      if (!started) vid.play().catch(function () {});
    });
  });
  started = true;

  vid.addEventListener('timeupdate', function () {
    if (vid.duration) bar.style.width = (vid.currentTime / vid.duration * 100).toFixed(1) + '%';
  });
  vid.addEventListener('ended', close);

  btnSound.addEventListener('click', function () {
    vid.muted = !vid.muted;
    btnSound.textContent = vid.muted ? '🔊 Tiếng' : '🔇 Đang tắt';
    if (vid.muted) btnSound.textContent = '🔊 Tiếng';
  });
  btnSkip.addEventListener('click', close);
})();
