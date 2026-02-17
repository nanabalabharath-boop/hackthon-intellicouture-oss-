// ================= USER DATA =================
const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
  window.location.href = "login.html";
}

// Show user details
document.getElementById("uName").innerText = user.name;
document.getElementById("uEmail").innerText = user.email;
document.getElementById("uPhone").innerText = user.phone;
document.getElementById("uRoom").innerText = user.room;


// ================= TOGGLE MENU =================
function toggleMenu() {
  const menu = document.getElementById("slideMenu");
  menu.classList.toggle("active");
}

// ================= SCROLL TO SECTION =================
function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
  toggleMenu();
}


// ================= MENU DATA =================
const menu = [
  { id: 1, name: "Chicken Biryani", price: 250, image: "images/chick bir.jfif" },
  { id: 2, name: "Bucket Biryani", price: 950, image: "images/Bucket Biryani.jfif" },
  { id: 3, name: "Mutton Biryani", price: 450, image: "images/motton bir.jfif" },
  { id: 4, name: "Fish Biryani", price: 300, image: "images/fish bir.jfif" },
  { id: 5, name: "Chicken Rice", price: 150, image: "images/Chicken Rice.jfif" },
  { id: 6, name: "Chicken Lollipop", price: 270, image: "images/chi loli.jfif" },
  { id: 7, name: "Chicken 65", price: 150, image: "images/chicken 65.jfif" },
  { id: 8, name: "Egg Rice", price: 110, image: "images/egg rise.jfif" }
];


// ================= VARIABLES =================
let cart = [];

const menuDiv = document.getElementById("menu-items");
const orderList = document.getElementById("order-list");
const totalText = document.getElementById("total");
const historyDiv = document.getElementById("order-history");
const searchInput = document.getElementById("search");


// ================= LOAD MENU =================
function loadMenu(list = menu) {
  menuDiv.innerHTML = "";

  list.forEach(item => {
    const imageHtml = item.image
      ? `<img src="${item.image}" alt="${item.name}" style="width:100px; height:100px;">`
      : "";

    menuDiv.innerHTML += `
      <div class="card">
        ${imageHtml}
        <h3>${item.name}</h3>
        <p>₹${item.price}</p>
        <button onclick="addItem(${item.id})">Add</button>
      </div>
    `;
  });
}

loadMenu();


// ================= SEARCH =================
function searchFood() {
  const value = searchInput.value.toLowerCase();

  const filtered = menu.filter(item =>
    item.name.toLowerCase().includes(value)
  );

  loadMenu(filtered);
}


// ================= ADD ITEM =================
function addItem(id) {
  const foundItem = cart.find(item => item.id === id);

  if (foundItem) {
    foundItem.qty++;
  } else {
    const item = menu.find(item => item.id === id);
    cart.push({ ...item, qty: 1 });
  }

  updateCart();
}


// ================= CHANGE QTY =================
function changeQty(id, type) {
  const item = cart.find(item => item.id === id);
  if (!item) return;

  if (type === "inc") item.qty++;
  if (type === "dec" && item.qty > 1) item.qty--;

  updateCart();
}


// ================= UPDATE CART =================
function updateCart() {
  orderList.innerHTML = "";
  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;

    orderList.innerHTML += `
      <p>
        ${item.name} - ₹${item.price} × ${item.qty}
        <button class="qty-btn" onclick="changeQty(${item.id}, 'inc')">+</button>
        <button class="qty-btn" onclick="changeQty(${item.id}, 'dec')">-</button>
      </p>
    `;
  });

  totalText.innerText = "Total: ₹" + total;
}


// ================= CANCEL ORDER =================
function cancelOrder() {
  if (confirm("Are you sure you want to cancel the order?")) {
    cart = [];
    updateCart();
  }
}


// ================= PLACE ORDER =================
function placeOrder() {
  if (cart.length === 0) {
    alert("Please add items first");
    return;
  }

  const payment = document.querySelector('input[name="payment"]:checked').value;
  const orderId = "ORD-" + Date.now();

  const order = {
    orderId: orderId,
    items: cart,
    payment: payment,
    date: new Date().toLocaleString(),
    status: "Cooking" // 👈 NEW
  };

  let orders = JSON.parse(localStorage.getItem(user.email)) || [];
  orders.push(order);
  localStorage.setItem(user.email, JSON.stringify(orders));

  alert("✅ Order Placed!\nOrder ID: " + orderId);

  cart = [];
  updateCart();
  showOrders();
}



// ================= UPDATE ORDER STATUS =================
function updateOrderStatus(index, newStatus) {
  let orders = JSON.parse(localStorage.getItem(user.email)) || [];
  
  // reverse index because we used reverse() in showOrders
  const realIndex = orders.length - 1 - index;
  
  orders[realIndex].status = newStatus;
  localStorage.setItem(user.email, JSON.stringify(orders));
  
  showOrders();
}

// ================= SHOW PREVIOUS ORDERS =================
function showOrders() {
  const orders = JSON.parse(localStorage.getItem(user.email)) || [];
  historyDiv.innerHTML = "";

  orders.slice().reverse().forEach((order, index) => {
    const itemsList = order.items
      .map(item => `${item.name} (x${item.qty})`)
      .join(", ");

    let statusColor = "orange";
    let statusClass = "cooking";
    if (order.status === "Finished") {
      statusColor = "blue";
      statusClass = "completed";
    }
    if (order.status === "Delivered") {
      statusColor = "green";
      statusClass = "delivered";
    }

    // Generate buttons based on current status
    let actionButtons = "";
    
    if (order.status === "Cooking") {
      actionButtons = `<button class="status-btn finished-btn" onclick="updateOrderStatus(${index}, 'Finished')">Mark as Finished</button>`;
    } else if (order.status === "Finished") {
      actionButtons = `<button class="status-btn delivered-btn" onclick="updateOrderStatus(${index}, 'Delivered')">Mark as Delivered</button>`;
    } else if (order.status === "Delivered") {
      actionButtons = `<button class="cancel" onclick="deleteOrder(${index})">Delete Order</button>`;
    }

    historyDiv.innerHTML += `
      <div class="order-box">
        <b>Order ID:</b> ${order.orderId}<br>
        <b>Items:</b> ${itemsList}<br>
        <b>Payment:</b> ${order.payment}<br>
        <b>Status:</b> 
        <span class="status ${statusClass}">
          ${order.status}
        </span><br>
        <b>Date:</b> ${order.date}
        <br><br>
        ${actionButtons}
      </div>
    `;
  });
}
function deleteOrder(index) {
  if (!confirm("Do you want to delete this delivered order?")) return;

  let orders = JSON.parse(localStorage.getItem(user.email)) || [];

  // reverse index because we used reverse()
  const realIndex = orders.length - 1 - index;

  orders.splice(realIndex, 1);
  localStorage.setItem(user.email, JSON.stringify(orders));

  showOrders();
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}


// ================= INIT =================
showOrders();
