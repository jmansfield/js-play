$(document).ready(function () {
  var $pane = $('.preference-pane');
  var $overlay = $('.overlay');
  var paneWidth;

  // Swipe tracking state
  var touchStartX = 0;
  var touchStartY = 0;
  var touchCurrentX = 0;
  var isDragging = false;
  var isSwipeDecided = false;
  var SWIPE_THRESHOLD_RATIO = 0.3; // close if dragged > 30% of pane width
  var LOCK_ANGLE = 30; // degrees – if initial move is more vertical than this, ignore

  function openPane() {
    paneWidth = $pane.outerWidth();
    $pane.addClass('open');
    $overlay.addClass('visible');
  }

  function closePane() {
    $pane.removeClass('open dragging').css('transform', '');
    $overlay.removeClass('visible').css('opacity', '');
  }

  // Open via button
  $('.prefs-toggle').on('click', openPane);

  // Close via X button or overlay tap
  $('.prefs-close').on('click', closePane);
  $overlay.on('click', closePane);

  // --- Touch / swipe handling on the preference pane ---

  $pane[0].addEventListener('touchstart', function (e) {
    if (!$pane.hasClass('open')) return;
    var touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchCurrentX = touchStartX;
    isDragging = false;
    isSwipeDecided = false;
    paneWidth = $pane.outerWidth();
  }, { passive: true });

  $pane[0].addEventListener('touchmove', function (e) {
    if (!$pane.hasClass('open')) return;
    var touch = e.touches[0];
    var dx = touch.clientX - touchStartX;
    var dy = touch.clientY - touchStartY;

    if (!isSwipeDecided) {
      var absDx = Math.abs(dx);
      var absDy = Math.abs(dy);
      if (absDx < 8 && absDy < 8) return; // wait for enough movement
      var angle = Math.atan2(absDy, absDx) * (180 / Math.PI);
      if (angle > LOCK_ANGLE) {
        // More vertical than horizontal – let the browser scroll
        isSwipeDecided = true;
        isDragging = false;
        return;
      }
      isSwipeDecided = true;
      isDragging = true;
      $pane.addClass('dragging');
    }

    if (!isDragging) return;

    e.preventDefault();
    touchCurrentX = touch.clientX;
    var offset = Math.max(0, touchCurrentX - touchStartX);
    $pane.css('transform', 'translateX(' + offset + 'px)');

    // Fade overlay proportionally
    var progress = offset / paneWidth;
    $overlay.css('opacity', Math.max(0, 1 - progress));
  }, { passive: false });

  $pane[0].addEventListener('touchend', function () {
    if (!isDragging) return;
    isDragging = false;
    $pane.removeClass('dragging');

    var offset = touchCurrentX - touchStartX;
    if (offset > paneWidth * SWIPE_THRESHOLD_RATIO) {
      // Swiped far enough → close
      $pane.css('transform', 'translateX(' + paneWidth + 'px)');
      $overlay.css('opacity', '0');
      // Wait for the slide-out transition then fully reset
      setTimeout(function () {
        closePane();
      }, 300);
    } else {
      // Snap back to open position
      $pane.css('transform', '');
      $overlay.css('opacity', '');
    }
  }, { passive: true });

  // Close on Escape key
  $(document).on('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) {
      closePane();
    }
  });
});
