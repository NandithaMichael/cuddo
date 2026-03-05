const products = [
  { id: 1, name: "Teddy", price: 1200, category: "Teddy", img: "cuddohome teddy1 1.png" },
  { id: 2, name: "Peach Bunny", price: 1350, category: "Bunny", img: "cuddohome rabbit 3.png" },
  { id: 3, name: "Fox", price: 1449, category: "Fox", img: "cuddohome fox 1.png" },
  { id: 4, name: "Panda", price: 999, category: "Panda", img: "cuddohome panda 1.png" },
  { id: 5, name: "Cream Kitty", price: 1300, category: "Kitty", img: "cuddoshop cat 1.png" },
  { id: 6, name: "Calf", price: 1950, category: "Calf", img: "cuddoshop elephant 1.png" }
];

function displayProducts(list, containerId = "productList") {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Grab the wishlist from memory to check which hearts should be filled!
  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

  container.innerHTML = "";
  list.forEach(p => {
    // Check if the current product is already saved in the wishlist
    let isWished = wishlist.some(item => item.id === p.id);
    let heartIcon = isWished ? "❤️" : "♡";

    container.innerHTML += `
      <div class="product-card">
        <div class="card-header">
          <span class="card-title">${p.name}</span>
          <button class="heart" onclick="toggleWishlist(${p.id})" style="border: none; background: none; font-size: 18px; cursor: pointer;">${heartIcon}</button>
        </div>
        <img src="${p.img}" alt="${p.name}">
        <div class="card-footer">
          <span class="price">₹ ${p.price}</span>
          <button class="add-btn" onclick="addToCart(${p.id})">🛍️ Add to cart</button>
        </div>
      </div>
    `;
  });
}

// --- WISHLIST LOGIC ---

function toggleWishlist(id) {
  // NEW: Check if they are logged in first!
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) {
    alert("Please log in to save your favorite cuddles! ❤️");
    window.location.href = "login.html";
    return; // Stops the function here
  }

  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  const product = products.find(p => p.id === id);
  const exists = wishlist.some(item => item.id === id);

  if (exists) {
    wishlist = wishlist.filter(item => item.id !== id);
    alert(product.name + " removed from wishlist! 💔");
  } else {
    wishlist.push(product);
    alert(product.name + " added to wishlist! ❤️");
  }
  
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  location.reload(); 
}

function loadWishlist() {
  const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  const container = document.getElementById("wishlistItems");
  if (!container) return;

  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="empty-cart" style="grid-column: 1 / -1; text-align: center; padding: 50px;">
        <span style="font-size: 60px;">💔</span>
        <h3>Your wishlist is empty!</h3>
        <p style="margin-bottom: 20px;">Go find some cuddly friends to save for later.</p>
        <a href="shop.html" class="btn" style="background: #eb5e28; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Explore Shop</a>
      </div>`;
    return;
  }
  
  // Use the existing display function to show the cards perfectly!
  displayProducts(wishlist, "wishlistItems");
}

// Function to specifically load the 4 bestsellers on the home page
function loadBestsellers() {
  const bestsellers = products.slice(0, 4); // Grabs Teddy, Bunny, Fox, Panda
  displayProducts(bestsellers, "bestsellersList");
}

function filterCategory(category) {
  if (category === "All") {
    displayProducts(products);
  } else {
    const filtered = products.filter(p => p.category === category);
    displayProducts(filtered);
  }
}

// --- PRICE FILTER LOGIC ---
function filterPrice(range) {
  let filtered = [];
  
  if (range === 'all') {
    filtered = products; // Show everything
  } else if (range === 'under1000') {
    filtered = products.filter(p => p.price < 1000);
  } else if (range === '1000-1500') {
    filtered = products.filter(p => p.price >= 1000 && p.price <= 1500);
  } else if (range === 'above1500') {
    filtered = products.filter(p => p.price > 1500);
  }
  
  // Send the filtered list to the shop page!
  displayProducts(filtered, "productList"); 
}

// --- UPDATED CART LOGIC ---

function addToCart(id) {
  // NEW: Check if they are logged in first!
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) {
    alert("Please log in to add cuddles to your cart! 🛒");
    window.location.href = "login.html";
    return; // Stops the function here
  }

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const product = products.find(p => p.id === id);
  
  let existingItem = cart.find(item => item.id === id);
  if (existingItem) {
    existingItem.qty = (existingItem.qty || 1) + 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  
  localStorage.setItem("cart", JSON.stringify(cart));
  alert(product.name + " added to cuddles cart! 🧸");
}

function loadCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const container = document.getElementById("cartLayout");
  if (!container) return;

  // If cart is empty
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <span style="font-size: 60px;">🛒</span>
        <h3>Your cart is feeling a little empty!</h3>
        <p style="margin-bottom: 20px;">Let's find a cuddly companion to add.</p>
        <a href="shop.html" class="btn">Return to Shop</a>
      </div>`;
    return;
  }

  let itemsHTML = '<div class="cart-items">';
  let subtotal = 0;

  cart.forEach((item, index) => {
    // Failsafe in case old items are stuck in memory without a quantity
    let quantity = item.qty || 1; 
    let itemTotal = item.price * quantity;
    subtotal += itemTotal;
    
    itemsHTML += `
      <div class="cart-item-card">
        <img src="${item.img}" alt="${item.name}">
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <p>Type: ${item.category}</p>
        </div>
        <div class="cart-qty-controls">
          <button class="qty-btn" onclick="updateQty(${index}, -1)">-</button>
          <span>${quantity}</span>
          <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
        </div>
        <div class="cart-item-price">₹ ${itemTotal}</div>
        <button class="remove-btn" onclick="removeFromCart(${index})">🗑️</button>
      </div>
    `;
  });
  itemsHTML += '</div>';

  // Calculate Shipping (Free above ₹ 999 as per your Features banner!)
  let shipping = subtotal > 999 ? 0 : 150;
  let total = subtotal + shipping;

  let summaryHTML = `
    <div class="cart-summary">
      <h3>Order Summary</h3>
      <div class="summary-row">
        <span>Subtotal</span>
        <span>₹ ${subtotal}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span>${shipping === 0 ? 'Free (over ₹999)' : '₹ ' + shipping}</span>
      </div>
      <div class="summary-total">
        <span>Total</span>
        <span>₹ ${total}</span>
      </div>
      <button class="checkout-btn" onclick="processCheckout()">Proceed to Checkout</button>
    </div>
  `;

  // Inject both columns into the page
  container.innerHTML = itemsHTML + summaryHTML;
}

function updateQty(index, change) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart[index]) {
    cart[index].qty = (cart[index].qty || 1) + change;
  
    // If quantity hits 0, remove the item
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart(); // Refresh the page instantly
  }
}

function removeFromCart(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart(); // Refresh the page instantly
}


function removeItem(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}


// --- SEARCH LOGIC ---

function toggleSearch() {
  const searchBar = document.getElementById('searchBar');
  if (searchBar.style.display === 'none' || searchBar.style.display === '') {
    searchBar.style.display = 'flex';
    document.getElementById('searchInput').focus(); // Automatically put the typing cursor in the box
  } else {
    searchBar.style.display = 'none';
  }
}

function executeSearch() {
  const term = document.getElementById('searchInput').value.toLowerCase();
  if (term) {
    // Save the word they typed and jump to the shop page!
    localStorage.setItem('searchTerm', term);
    window.location.href = 'shop.html';
  }
}

// This lets them press the "Enter" key on their keyboard to search
function handleSearchKey(event) {
  if (event.key === 'Enter') {
    executeSearch();
  }
}

// This checks if we just arrived at the shop page from a search
function initShop() {
  const searchTerm = localStorage.getItem('searchTerm');
  if (searchTerm) {
    // Find products that match the name or category
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm) || 
      p.category.toLowerCase().includes(searchTerm)
    );
    displayProducts(filtered);
    localStorage.removeItem('searchTerm'); // Clear it out so it doesn't get stuck
  } else {
    filterCategory('All'); // If no search, just load everything normally
  }
}

// --- AUTHENTICATION & SECURITY LOGIC ---

// 1. The Bouncer: Only guards specific VIP pages now!
function checkAuth() {
  const currentUser = localStorage.getItem("currentUser");
  const currentUrl = window.location.href.toLowerCase();
  
  const isLoginPage = currentUrl.includes("login.html");
  
  // These are the pages that require you to be logged in
  const isProtectedPage = currentUrl.includes("cart.html") || 
                          currentUrl.includes("wishlist.html") || 
                          currentUrl.includes("account.html");

  // If you are NOT logged in, and try to enter a protected page -> Kick to login
  if (!currentUser && isProtectedPage) {
    // Optional: Save where they were trying to go, so we could redirect them later
    window.location.href = "login.html";
  } 
  // If you ARE logged in, and try to go to the login page -> Kick to home
  else if (currentUser && isLoginPage) {
    window.location.href = "index.html";
  }
}

// Run the bouncer immediately!
checkAuth();

// 2. Toggle between Login and Sign Up views
function toggleAuthView(view) {
  if (view === 'signup') {
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('signup-view').style.display = 'block';
  } else {
    document.getElementById('login-view').style.display = 'block';
    document.getElementById('signup-view').style.display = 'none';
  }
}

// 3. Create a new account
function signUp() {
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;
  const name = document.getElementById("signup-name").value;

  if (!email || !password || !name) {
    return alert("Please fill in all fields to create an account! 🧸");
  }

  let users = JSON.parse(localStorage.getItem("cuddo_users")) || [];

  if (users.find(u => u.email === email)) {
    return alert("An account with this email already exists!");
  }

  // THE FIX: Give the new user a totally blank cart and wishlist right away!
  users.push({ name, email, password, cart: [], wishlist: [] });
  localStorage.setItem("cuddo_users", JSON.stringify(users));
  
  alert("Account created successfully! You can now log in. 🎉");
  toggleAuthView('login');
}

// 4. Log into an existing account (UPDATED FOR REMEMBER ME)
function login() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;
  const rememberMe = document.getElementById("remember-me-checkbox").checked; // Check the box!

  let users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (user || (email === "admin@gmail.com" && password === "123456")) {
    localStorage.setItem("currentUser", email);
    
    // Unpack cart and wishlist
    if (user) {
      localStorage.setItem("cart", JSON.stringify(user.cart || []));
      localStorage.setItem("wishlist", JSON.stringify(user.wishlist || []));
    }

    // --- REMEMBER ME LOGIC ---
    if (rememberMe) {
      localStorage.setItem("rememberedEmail", email); // Save it for next time!
    } else {
      localStorage.removeItem("rememberedEmail"); // Forget it if unchecked
    }
    
    window.location.href = "index.html";
  } else {
    alert("Invalid email or password! Please try again or create an account.");
  }
}

// 6. Forgot Password Logic
function forgotPassword() {
  const email = prompt("Oh no! Forgot your password? 🧸\n\nEnter your registered email address:");
  if (!email) return; // If they click cancel

  let users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
  let userIndex = users.findIndex(u => u.email === email);

  if (userIndex !== -1) {
    const newPassword = prompt("Account found! ✨\n\nEnter your new password:");
    if (newPassword) {
      users[userIndex].password = newPassword;
      localStorage.setItem("cuddo_users", JSON.stringify(users));
      alert("Password updated successfully! You can now log in with your new password.");
    } else {
      alert("Password reset cancelled.");
    }
  } else {
    alert("We couldn't find an account matching that email. 💔");
  }
}

// 7. Auto-fill the email if "Remember Me" was checked previously
function loadLoginSettings() {
  const savedEmail = localStorage.getItem("rememberedEmail");
  if (savedEmail && document.getElementById("login-email")) {
    document.getElementById("login-email").value = savedEmail;
    document.getElementById("remember-me-checkbox").checked = true;
  }
}

// 5. Log out
function logout() {
  const currentUserEmail = localStorage.getItem("currentUser");
  
  // THE FIX: Save their items to their profile right before they leave!
  if (currentUserEmail) {
    let users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
    let userIndex = users.findIndex(u => u.email === currentUserEmail);
    
    if (userIndex !== -1) {
      users[userIndex].cart = JSON.parse(localStorage.getItem("cart")) || [];
      users[userIndex].wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      localStorage.setItem("cuddo_users", JSON.stringify(users));
    }
  }

  // Wipe the computer's memory clean for the next person
  localStorage.removeItem("currentUser");
  localStorage.removeItem("cart"); 
  localStorage.removeItem("wishlist"); 
  
  window.location.href = "login.html";
}

// --- DYNAMIC ACCOUNT DASHBOARD LOGIC 

// --- ACCOUNT TABS & DATA SAVING ---

// 1. Switch between Dashboard, Edit Profile, Saved Address, etc.
function switchAccountTab(tabId) {
  // Hide all sections
  document.querySelectorAll('.account-section').forEach(sec => sec.classList.remove('active'));
  // Remove active styling from all sidebar links
  document.querySelectorAll('.account-nav a').forEach(link => {
    link.style.background = 'transparent';
    link.style.color = 'var(--text-dark)';
    link.style.borderLeft = 'none';
  });

  // Show the selected section
  document.getElementById(tabId).classList.add('active');
  
  // Highlight the clicked link (using event.currentTarget)
  const clickedLink = event.currentTarget;
  clickedLink.style.background = 'var(--card-bg)';
  clickedLink.style.color = 'var(--primary-orange)';
  clickedLink.style.borderLeft = '3px solid var(--primary-orange)';
}

// 2. Save Edit Profile changes
function saveProfile() {
  const newName = document.getElementById('edit-name').value;
  const newPassword = document.getElementById('edit-password').value;
  
  const currentUserEmail = localStorage.getItem("currentUser");
  let users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
  let userIndex = users.findIndex(u => u.email === currentUserEmail);

  if (userIndex !== -1) {
    if (newName) users[userIndex].name = newName;
    if (newPassword) users[userIndex].password = newPassword;
    
    localStorage.setItem("cuddo_users", JSON.stringify(users));
    alert("Profile updated successfully! ✨");
    loadAccountData(); // Refresh the names on the screen
    document.getElementById('edit-password').value = ""; // clear password field
  }
}

// 3. Save Address with Pincode Validation
function saveAddress() {
  const street = document.getElementById('addr-street').value;
  const city = document.getElementById('addr-city').value;
  const state = document.getElementById('addr-state').value;
  const country = document.getElementById('addr-country').value;
  const pincode = document.getElementById('addr-pincode').value;

  // Validate Pincode is exactly 6 digits
  if (!/^\d{6}$/.test(pincode)) {
    return alert("Please enter a valid 6-digit Pincode! 🚫");
  }

  const currentUserEmail = localStorage.getItem("currentUser");
  let users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
  let userIndex = users.findIndex(u => u.email === currentUserEmail);

  if (userIndex !== -1) {
    users[userIndex].address = { street, city, state, country, pincode };
    localStorage.setItem("cuddo_users", JSON.stringify(users));
    alert("Address saved safely! 🏠");
  }
}

// 4. Update the loadAccountData function to include new stats
function loadAccountData() {
  const currentUserEmail = localStorage.getItem("currentUser");
  if (!currentUserEmail) { window.location.href = "login.html"; return; }

  const users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
  const user = users.find(u => u.email === currentUserEmail);

  if (user) {
    document.getElementById("profile-name").textContent = user.name;
    document.getElementById("profile-email").textContent = user.email;
    
    // Pre-fill Edit Profile input
    document.getElementById("edit-name").value = user.name;

    // Pre-fill Address if it exists
    if (user.address) {
      document.getElementById('addr-street').value = user.address.street || "";
      document.getElementById('addr-city').value = user.address.city || "";
      document.getElementById('addr-state').value = user.address.state || "";
      document.getElementById('addr-country').value = user.address.country || "";
      document.getElementById('addr-pincode').value = user.address.pincode || "";
    }

    // Load Stats (Orders and Reward Points)
    document.getElementById("total-orders-stat").textContent = user.orders ? user.orders.length : 0;
    document.getElementById("reward-points-stat").textContent = user.rewardPoints || 0;
  }

  // Load Wishlist count
  const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  document.getElementById("wishlist-stat-count").textContent = wishlist.length;
}

// --- CHECKOUT & REWARDS LOGIC ---

// --- UPDATED ACCOUNT & ORDER LOGIC ---

function processCheckout() {
  const currentUserEmail = localStorage.getItem("currentUser");
  if (!currentUserEmail) {
    alert("Please log in to place an order!");
    window.location.href = "login.html";
    return;
  }

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) return alert("Your cart is empty!");

  let users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
  let userIndex = users.findIndex(u => u.email === currentUserEmail);

  // SAFETY CHECK: If they are using the dummy admin account, tell them to make a real one!
  if (userIndex === -1) {
    alert("Oops! You are using a guest/admin account. Please 'Create Account' to save real orders! 🧸");
    return;
  }

  // Calculate cart total
  let subtotal = cart.reduce((sum, item) => sum + (item.price * (item.qty || 1)), 0);
  let shipping = subtotal > 999 ? 0 : 150;
  let total = subtotal + shipping;

  // Calculate Reward Points
  let pointsEarned = 0;
  if (total > 1500) { pointsEarned = 200; } 
  else if (total > 1000) { pointsEarned = 150; } 
  else if (total > 500) { pointsEarned = 100; }

  // Save to User Account
  users[userIndex].orders = users[userIndex].orders || [];
  users[userIndex].rewardPoints = (users[userIndex].rewardPoints || 0) + pointsEarned;
  
  users[userIndex].orders.push({
    id: "CUD-" + Math.floor(Math.random() * 10000),
    date: new Date().toLocaleDateString(),
    total: total,
    items: cart
  });

  localStorage.setItem("cuddo_users", JSON.stringify(users));
  localStorage.removeItem("cart"); // Empty the cart

  alert(`Order placed successfully! 🎉 You earned ${pointsEarned} reward points.`);
  window.location.href = "account.html"; 
}

function loadAccountData() {
  const currentUserEmail = localStorage.getItem("currentUser");
  if (!currentUserEmail) { window.location.href = "login.html"; return; }

  const users = JSON.parse(localStorage.getItem("cuddo_users")) || [];
  const user = users.find(u => u.email === currentUserEmail);

  if (user) {
    document.getElementById("profile-name").textContent = user.name;
    document.getElementById("profile-email").textContent = user.email;
    
    if (document.getElementById("edit-name")) {
      document.getElementById("edit-name").value = user.name;
    }

    if (user.address && document.getElementById('addr-street')) {
      document.getElementById('addr-street').value = user.address.street || "";
      document.getElementById('addr-city').value = user.address.city || "";
      document.getElementById('addr-state').value = user.address.state || "";
      document.getElementById('addr-country').value = user.address.country || "";
      document.getElementById('addr-pincode').value = user.address.pincode || "";
    }

    const orderCount = user.orders ? user.orders.length : 0;
    if (document.getElementById("total-orders-stat")) document.getElementById("total-orders-stat").textContent = orderCount;
    if (document.getElementById("reward-points-stat")) document.getElementById("reward-points-stat").textContent = user.rewardPoints || 0;

    // --- DYNAMIC RECENT ORDERS LOGIC ---
    const recentOrdersContainer = document.getElementById("recent-orders-list");
    const myOrdersContainer = document.getElementById("my-orders-list");

    if (orderCount === 0) {
      const emptyStateHTML = `
        <div style="text-align: center; padding: 40px; background: var(--white); border-radius: 15px; border: 1px dashed rgba(235, 94, 40, 0.4);">
          <span style="font-size: 40px;">📦</span>
          <h4 style="margin: 10px 0; font-weight: 800;">NO ORDERS YET</h4>
          <p style="font-size: 13px; color: var(--text-light);">Time to find some cuddly friends!</p>
        </div>
      `;
      if (recentOrdersContainer) recentOrdersContainer.innerHTML = emptyStateHTML;
      if (myOrdersContainer) myOrdersContainer.innerHTML = emptyStateHTML;
    } else {
      let ordersHTML = "";
      // Loop through orders backwards so newest is at the top
      user.orders.slice().reverse().forEach(order => {
        if (!order.items || order.items.length === 0) return; // Safety check
        
        let firstItem = order.items[0]; 
        let extraItems = order.items.length > 1 ? ` (+${order.items.length - 1} more)` : "";
        
        ordersHTML += `
          <div class="order-item">
            <img src="${firstItem.img}" alt="${firstItem.name}">
            <div class="order-details">
              <h4 style="font-family: 'Nunito', sans-serif; font-size: 16px; margin-bottom: 5px; font-weight: 800;">${firstItem.name}${extraItems}</h4>
              <p style="font-size: 12px; color: var(--text-light);">${order.id} &nbsp;•&nbsp; ${order.date}</p>
            </div>
            <span class="order-status" style="background: #a8e6cf; color: #2d6a4f; padding: 6px 15px; border-radius: 20px; font-size: 12px; font-weight: 800; margin-right: 20px;">Order Placed</span>
            <span class="order-price" style="font-weight: 800; font-size: 16px;">₹ ${order.total}</span>
          </div>
        `;
      });
      if (recentOrdersContainer) recentOrdersContainer.innerHTML = ordersHTML;
      if (myOrdersContainer) myOrdersContainer.innerHTML = ordersHTML;
    }
  }

  const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  if (document.getElementById("wishlist-stat-count")) {
    document.getElementById("wishlist-stat-count").textContent = wishlist.length;
  }
}

// --- CONTACT FORM LOGIC ---

function sendMessage() {
  // Grab the elements from the page
  const nameBox = document.getElementById('contact-name');
  const emailBox = document.getElementById('contact-email');
  const messageBox = document.getElementById('contact-message');

  // Quick check to make sure they didn't click send on an empty form!
  if (!nameBox.value || !emailBox.value || !messageBox.value) {
    return alert("Please fill in all the fields before sending! 🧸");
  }

  // Pop up the success alert!
  alert("Message sent! We'll get back to you soon. 💌");

  // Erase the details from the boxes
  nameBox.value = "";
  emailBox.value = "";
  messageBox.value = "";
}

// --- NEWSLETTER SUBSCRIPTION LOGIC ---

function subscribeNewsletter() {
  const emailBox = document.getElementById('newsletter-email');

  // Check if they actually typed an email before clicking Join
  if (!emailBox.value) {
    return alert("Please enter your email first! 🧸");
  }

  // Show your success message
  alert("Subscribed, we will keep u updated 💌");

  // Erase the email from the box
  emailBox.value = "";
}