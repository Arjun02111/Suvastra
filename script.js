(function () {
  var UPI_ID = "paytm.s4mij9b@pty";
  var PAYEE = "Suvastra";
  var WHATSAPP = "918072878148";
  var KEY = "suvastra-cart-v2";

  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }

  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return n.toLocaleString("en-IN"); };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  }

  function total() {
    return cart.reduce(function (t, i) { return t + i.price * i.qty; }, 0);
  }

  function render() {
    var count = cart.reduce(function (t, i) { return t + i.qty; }, 0);
    $("cart-count").textContent = count;
    $("cart-empty").hidden = cart.length > 0;
    $("cart-body").hidden = cart.length === 0;

    var list = $("cart-items");
    list.innerHTML = "";
    cart.forEach(function (item, idx) {
      var li = document.createElement("li");
      var label = document.createElement("span");
      label.textContent = item.name + " × " + item.qty + " — ₹" + money(item.price * item.qty);
      var controls = document.createElement("span");

      var minus = document.createElement("button");
      minus.type = "button"; minus.textContent = "−";
      minus.setAttribute("aria-label", "Remove one " + item.name);
      minus.onclick = function () { change(idx, -1); };

      var plus = document.createElement("button");
      plus.type = "button"; plus.textContent = "+";
      plus.setAttribute("aria-label", "Add one more " + item.name);
      plus.onclick = function () { change(idx, 1); };

      var remove = document.createElement("button");
      remove.type = "button"; remove.textContent = "Remove";
      remove.onclick = function () { cart.splice(idx, 1); save(); render(); };

      controls.appendChild(minus);
      controls.appendChild(document.createTextNode(" "));
      controls.appendChild(plus);
      controls.appendChild(document.createTextNode(" "));
      controls.appendChild(remove);
      li.appendChild(label);
      li.appendChild(controls);
      list.appendChild(li);
    });

    var t = total();
    $("cart-total").textContent = money(t);
    $("pay-amount").textContent = money(t);

    var upi = "upi://pay?pa=" + encodeURIComponent(UPI_ID) +
      "&pn=" + encodeURIComponent(PAYEE) +
      "&am=" + t.toFixed(2) +
      "&cu=INR&tn=" + encodeURIComponent("Suvastra order");
    $("upi-link").setAttribute("href", upi);
  }

  function change(idx, d) {
    cart[idx].qty += d;
    if (cart[idx].qty < 1) cart.splice(idx, 1);
    save(); render();
  }

  function add(name, price) {
    var found = cart.filter(function (i) { return i.name === name; })[0];
    if (found) found.qty += 1; else cart.push({ name: name, price: price, qty: 1 });
    save(); render();
  }

  document.querySelectorAll("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      add(btn.dataset.name, Number(btn.dataset.price));
      var original = btn.textContent;
      btn.textContent = "Added ✓";
      setTimeout(function () { btn.textContent = original; }, 1200);
    });
  });

  $("send-order").addEventListener("click", function () {
    var form = $("order-form");
    if (!form.reportValidity()) return;
    if (!cart.length) return;

    var lines = ["Hi Suvastra, I've placed an order and paid by UPI.", "", "*Order*"];
    cart.forEach(function (i) {
      lines.push("• " + i.name + " × " + i.qty + " = ₹" + money(i.price * i.qty));
    });
    lines.push("", "*Total paid: ₹" + money(total()) + "*", "Paid to: " + UPI_ID, "",
      "*Delivery details*",
      "Name: " + $("c-name").value.trim(),
      "Phone: " + $("c-phone").value.trim(),
      "Address: " + $("c-address").value.trim(), "",
      "I'm attaching my payment screenshot. Please confirm my order.");

    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });

  // Photo galleries: any <div class="gallery" data-images="a.jpg,b.jpg" data-alt="...">
  // Images that fail to load are skipped; if none load, the colour swatch inside stays.
  document.querySelectorAll(".gallery").forEach(function (g) {
    var urls = (g.dataset.images || "").split(",").map(function (u) { return u.trim(); }).filter(Boolean);
    var alt = g.dataset.alt || "Saree photo";
    if (!urls.length) return;

    var loaded = [];
    var pending = urls.length;
    urls.forEach(function (u, i) {
      var im = new Image();
      im.onload = function () { loaded[i] = u; finish(); };
      im.onerror = function () { finish(); };
      im.src = u;
    });

    function finish() {
      pending -= 1;
      if (pending === 0) build(loaded.filter(Boolean));
    }

    function build(list) {
      if (!list.length) return;
      var index = 0;
      g.innerHTML = "";

      var stage = document.createElement("div");
      stage.className = "gallery-stage";
      var main = document.createElement("img");
      main.className = "photo";
      stage.appendChild(main);
      g.appendChild(stage);

      var thumbButtons = [];

      function show(i) {
        index = (i + list.length) % list.length;
        main.src = list[index];
        main.alt = alt + " (photo " + (index + 1) + " of " + list.length + ")";
        thumbButtons.forEach(function (b, j) {
          b.setAttribute("aria-current", j === index ? "true" : "false");
        });
      }

      if (list.length > 1) {
        var prev = document.createElement("button");
        prev.type = "button"; prev.className = "gallery-nav gallery-prev";
        prev.textContent = "‹"; prev.setAttribute("aria-label", "Previous photo");
        prev.onclick = function () { show(index - 1); };
        var next = document.createElement("button");
        next.type = "button"; next.className = "gallery-nav gallery-next";
        next.textContent = "›"; next.setAttribute("aria-label", "Next photo");
        next.onclick = function () { show(index + 1); };
        stage.appendChild(prev);
        stage.appendChild(next);

        var thumbs = document.createElement("div");
        thumbs.className = "thumbs";
        list.forEach(function (u, i) {
          var b = document.createElement("button");
          b.type = "button";
          b.setAttribute("aria-label", "Show photo " + (i + 1));
          var t = document.createElement("img");
          t.src = u; t.alt = "";
          b.appendChild(t);
          b.onclick = function () { show(i); };
          thumbs.appendChild(b);
          thumbButtons.push(b);
        });
        g.appendChild(thumbs);

        // swipe on touch screens
        var startX = null;
        stage.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
        stage.addEventListener("touchend", function (e) {
          if (startX === null) return;
          var dx = e.changedTouches[0].clientX - startX;
          if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
          startX = null;
        });
      }
      show(0);
    }
  });

  render();
})();
