//loader..............
window.addEventListener("load", function () {
  const loader = document.getElementById("loader");
  loader.classList.add("hidden");
  setTimeout(() => {
    loader.style.display = "none";
  }, 500); // Match transition time in CSS
});

//browser Alert.............
document.addEventListener('DOMContentLoaded', function () {
  const ua = navigator.userAgent || navigator.vendor || window.opera;
  // detect instagram + mobile/tablet only
  const isInstagram = /Instagram/i.test(ua);
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  if (!isInstagram || !isMobile) return; // don't show on desktop or non-Instagram browsers
  const overlay = document.getElementById('ig-overlay');
  const openBtn = document.getElementById('open-browser');
  const closeBtn = document.getElementById('ig-close');
  const instructionsBox = document.getElementById('ig-instructions'); // NEW
  // always show overlay
  overlay.classList.add('show');
  overlay.setAttribute('aria-hidden', 'false');
  // show custom styled instructions when "Open in Browser" clicked
  openBtn.addEventListener('click', function () {
    instructionsBox.classList.add('show'); // show styled instructions
  });
  // close with X
  closeBtn.addEventListener('click', () => {
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden', 'true');
    instructionsBox.classList.remove('show'); // hide if open
  });
  // click outside popup to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('show');
      overlay.setAttribute('aria-hidden', 'true');
      instructionsBox.classList.remove('show');
    }
  });
});

//navHighlight..............
document.addEventListener("DOMContentLoaded", () => {
  let currentPage = window.location.pathname.split("/").pop();
  if (!currentPage || currentPage === "/") currentPage = "index.html";
  const navLinks = document.querySelectorAll("header a");
  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    const normalizedHref = href.replace("./", "");
    if (normalizedHref === currentPage) {
      link.querySelector(".nav-button").classList.add("active");
    }
  });
});

//Reveal load............
document.addEventListener("DOMContentLoaded", () => {
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target); // fade in once
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));
});

//lashesbottle............
const img = document.querySelector(".LS-box img");
if (img) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // play animation when entering
          img.style.transform = "translateZ(0) rotate(60deg) scale(1.6)";
        } else {
          // reverse when leaving (scroll back up)
          img.style.transform = "translateZ(0) rotate(0deg) scale(0)";
        }
      });
    },
    {
      threshold: 0.3, // triggers when 30% of element is in view
    }
  );
  observer.observe(img);
}

//typing............
const textElement = document.getElementById("text");
const text = "WE PLAN WITH\n PRECISION TO SPARK\n REAL CONNECTION";
let index = 0;
function type() {
  if (!textElement) return;
  if (index < text.length) {
    textElement.textContent += text[index];
    index++;
    setTimeout(type, 100);
  } else {
    setTimeout(() => {
      textElement.textContent = "";
      index = 0;
      type();
    }, 1000);
  }
}
type();

//carousel.............
const carouselWrappers = document.querySelectorAll(".carousel-wrapper");
carouselWrappers.forEach(wrapper => {
  const carousel = wrapper.querySelector(".carousel");
  const leftBtn = wrapper.querySelector(".nav-left");
  const rightBtn = wrapper.querySelector(".nav-right");
  if (!carousel || !leftBtn || !rightBtn) return;

  const boxWidth = 500;
  const swipeSpeed = 1.2; // sensitivity
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  // PC buttons
  if (!isMobile) {
    function scrollCarousel(direction) {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth;
      let target = carousel.scrollLeft + direction * boxWidth;
      target = Math.max(0, Math.min(target, maxScroll));
      carousel.scrollTo({ left: target, behavior: "smooth" });
    }
    leftBtn.addEventListener("click", () => scrollCarousel(-1));
    rightBtn.addEventListener("click", () => scrollCarousel(1));
  } else {
    leftBtn.style.display = "none";
    rightBtn.style.display = "none";
  }
  // Drag/Swipe
  let isDragging = false;
  let startX = 0;
  let startScroll = 0;
  carousel.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    isDragging = true;
    startX = e.clientX;
    startScroll = carousel.scrollLeft;
    carousel.style.scrollBehavior = "auto";
    carousel.setPointerCapture(e.pointerId);
  });
  carousel.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = (e.clientX - startX) * swipeSpeed;
    carousel.scrollLeft = startScroll - dx;
  });
  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    carousel.releasePointerCapture(e.pointerId);
    // no momentum, stops exactly where released ✅
  }
  carousel.addEventListener("pointerup", endDrag);
  carousel.addEventListener("pointerleave", endDrag);
});

//Cart.............
let cart = JSON.parse(localStorage.getItem("cart")) || [];
const cartDigits = document.querySelector(".cart-digits");
const addCartButtons = document.querySelectorAll(".add-cart");
const cartDrawer = document.getElementById("cartDrawer");
const cartItemsContainer = document.querySelector(".cart-items");
const checkoutBtn = document.getElementById("checkoutBtn");
const closeCart = document.getElementById("closeCart");
const cartBox = document.querySelector(".cart-box"); // your cart icon
// Update cart count
function updateCartCount() {
  if (cartDigits) {
    cartDigits.textContent = cart.length;
  }
}
// Render cart drawer
function renderCart() {
  if (!cartItemsContainer) return;
  cartItemsContainer.innerHTML = "";
  cart.forEach((imgUrl, index) => {
    const item = document.createElement("div");
    item.classList.add("cart-item");
    item.innerHTML = `
      <img src="${imgUrl}" alt="Product">
      <button onclick="removeFromCart(${index})">&times;</button>
    `;
    cartItemsContainer.appendChild(item);
  });
}
// Remove product
function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  renderCart();
}
// Add to cart
addCartButtons.forEach(button => {
  button.addEventListener("click", () => {
    const productBox = button.closest(".grid-item");
    const productImg = productBox ? productBox.querySelector(".product") : null;
    if (!productImg || !productImg.src) return;

    cart.push(productImg.src);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    renderCart();
  });
});
// Checkout download (as a zip, then clear cart)
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", async () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    let zip = new JSZip();
    let imgFolder = zip.folder("products");

    for (let i = 0; i < cart.length; i++) {
      const imgUrl = cart[i];
      const response = await fetch(imgUrl);
      const blob = await response.blob();
      imgFolder.file(`product-${i + 1}.png`, blob);
    }
    zip.generateAsync({ type: "blob" }).then((content) => {
      saveAs(content, "products.zip");

      // ✅ Clear cart after download
      cart = [];
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartCount();
      renderCart();
      if (cartDrawer) {
        cartDrawer.classList.remove("open"); // optional: close drawer after checkout
      }
    });
  });
}
// Open cart
if (cartBox) {
  cartBox.addEventListener('click', function (e) {
    e.preventDefault();  // stops the scroll-to-top
    e.stopPropagation(); // optional: stops bubbling
    // your cart open logic here...
    if (cartDrawer) {
      cartDrawer.classList.add('open');
    }
  });
}
// Close cart
if (closeCart && cartDrawer) {
  closeCart.addEventListener("click", () => {
    cartDrawer.classList.remove("open");
    document.body.classList.remove("no-scroll"); // ✅ re-enable scroll
  });
}
// Init
updateCartCount();
renderCart();
// Expose remove function globally
window.removeFromCart = removeFromCart;jj