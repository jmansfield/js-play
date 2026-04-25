$(document).ready(function() {
  $('.tab-item').on('click', function() {
    var tabId = $(this).data('tab');

    $('.tab-item').removeClass('active');
    $(this).addClass('active');

    $('.tab-content').removeClass('active');
    $('#tab-' + tabId).addClass('active');
  });
});
