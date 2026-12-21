// 评论区放回老位置：文章正文后、上一篇/下一篇分页前（主题默认在分页和相关文章之后）
(function () {
  function move() {
    var post = document.querySelector('#post');
    var comment = document.querySelector('#post-comment');
    if (!post || !comment || comment.dataset.moved) return;
    var pager = post.querySelector('.pagination-post');
    if (!pager) return;
    var hr = comment.previousElementSibling;
    pager.parentNode.insertBefore(comment, pager);
    if (hr && hr.tagName === 'HR') pager.parentNode.insertBefore(hr, comment);
    comment.dataset.moved = '1';
  }
  move();
  document.addEventListener('DOMContentLoaded', move);
  document.addEventListener('pjax:complete', move);
})();
