document.querySelectorAll('a[data-embed-url]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const player = document.createElement('iframe');
    player.title = link.dataset.playerTitle;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = link.dataset.embedUrl;
    const hadFocus = document.activeElement === link;
    link.replaceWith(player);
    if (hadFocus) player.focus();
  });
});
