export function triggerFlyToCart(e: React.MouseEvent<HTMLButtonElement>) {
  const cartBtn = document.getElementById("header-cart-tile");
  if (!cartBtn) return;

  const btnRect = e.currentTarget.getBoundingClientRect();
  const cartRect = cartBtn.getBoundingClientRect();

  // Create flying dot element
  const dot = document.createElement("div");
  dot.style.position = "fixed";
  dot.style.zIndex = "9999";
  dot.style.width = "24px";
  dot.style.height = "24px";
  dot.style.borderRadius = "50%";
  dot.style.backgroundColor = "#f5501e"; // orange theme color
  dot.style.left = `${btnRect.left + btnRect.width / 2 - 12}px`;
  dot.style.top = `${btnRect.top + btnRect.height / 2 - 12}px`;
  dot.style.transition = "all 0.8s cubic-bezier(0.19, 1, 0.22, 1)";
  dot.style.pointerEvents = "none";
  dot.style.boxShadow = "0 0 12px rgba(245, 80, 30, 0.8), inset 0 0 4px rgba(255, 255, 255, 0.4)";
  
  // Render a tiny shopping cart inside
  dot.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="margin: 6px auto;"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`;

  document.body.appendChild(dot);

  // Force reflow
  dot.getBoundingClientRect();

  // Calculate target offset relative to current position
  const targetX = cartRect.left + cartRect.width / 2 - (btnRect.left + btnRect.width / 2);
  const targetY = cartRect.top + cartRect.height / 2 - (btnRect.top + btnRect.height / 2);

  // Animate translate & scale
  dot.style.transform = `translate(${targetX}px, ${targetY}px) scale(0.2)`;
  dot.style.opacity = "0.1";

  // Clean up
  setTimeout(() => {
    dot.remove();
  }, 800);
}
