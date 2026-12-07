const margin = 20;

// Fixed positioning keeps paper labels outside the transformed, clipped room stage.
export function trackRoomAnnotation(node, getAnchor, active) {
  const place = () => {
    if (!node.isConnected || !active()) return;
    const anchor = getAnchor();
    const width = document.documentElement.clientWidth;
    const height = document.documentElement.clientHeight;
    const labelWidth = node.offsetWidth, labelHeight = node.offsetHeight;
    const center = (anchor.left + anchor.right) / 2;
    const left = Math.max(margin, Math.min(width - margin - labelWidth, center - labelWidth / 2));
    const guide = document.querySelector('.guide')?.getBoundingClientRect();
    const above = anchor.top - labelHeight - 14;
    const blocked = guide && left < guide.right && left + labelWidth > guide.left &&
      above < guide.bottom && above + labelHeight > guide.top;
    const below = above < margin || blocked;
    let top = below ? anchor.bottom + 14 : above;
    if (below && top + labelHeight > height - margin) {
      top = blocked ? guide.bottom + 12 : anchor.top + 14;
    }
    node.style.left = left + 'px';
    node.style.top = Math.max(margin, Math.min(top, height - labelHeight - margin)) + 'px';
    node.style.setProperty('--pointer-x', Math.max(12, Math.min(labelWidth - 12, center - left)) + 'px');
    node.classList.toggle('annotation--below', below);
    requestAnimationFrame(place);
  };
  place();
}
