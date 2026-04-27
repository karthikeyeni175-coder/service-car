// ================= SHOW ERROR MESSAGE =================//
function showError(message) {
  const errorDiv = document.getElementById("errorMessage");
  errorDiv.innerText = message;
  errorDiv.style.display = "block";
  errorDiv.scrollIntoView({ behavior: "smooth", block: "center" });
  
  setTimeout(() => {
    errorDiv.style.display = "none";
  }, 5000);
}

// ================= BOOKING FORM =================//
document.getElementById("bookingForm").addEventListener("submit", async function(e){
  e.preventDefault();

  const btn = document.querySelector("button[type='submit']");
  const errorDiv = document.getElementById("errorMessage");
  errorDiv.style.display = "none";

  btn.innerText = "Booking...";
  btn.disabled = true;

  // GET SELECTED SERVICES
  let selectedServices = [];
  document.querySelectorAll(".service-option:checked").forEach(el => {
    selectedServices.push(el.value);
  });

  // VALIDATION - CHECK SERVICES
  if(selectedServices.length === 0){
    showError("❌ Select at least one service!");
    btn.innerText = "Book Now";
    btn.disabled = false;
    return;
  }

  const rawDate = document.getElementById("date").value;

  const data = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    car: document.getElementById("car").value.trim(),
    services: selectedServices,
    date: rawDate
  };

  // VALIDATION - CHECK ALL FIELDS
  if(!data.name || !data.phone || !data.car || !rawDate){
    showError("❌ Please fill all fields!");
    btn.innerText = "Book Now";
    btn.disabled = false;
    return;
  }

  // SEND TO BACKEND
  let saved = false;

  try{
    const res = await fetch("http://localhost:5000/api/bookings", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify(data)
    });

    const result = await res.json();
    console.log(result);

    if(res.ok) {
      saved = true;
    } else {
      showError("❌ Booking failed! " + result.message);
      btn.innerText = "Book Now";
      btn.disabled = false;
      return;
    }

  } catch(err){
    console.log("Server not running");
  }

  // FINAL MESSAGE
  if(saved){
    showError("✅ Booking Saved Successfully to Database!");
  } else {
    showError("❌ Failed to save booking");
  }

  // RESET
  this.reset();
  btn.innerText = "Book Now";
  btn.disabled = false;

  // AUTO REFRESH ADMIN
  if(localStorage.getItem("admin") === "true"){
    loadBookings();
  }
});


// ================= LOGIN POPUP =================//
function openLogin(){
  document.getElementById("loginPopup").style.display = "flex";
}


// ================= LOGIN =================//
function login(){
  let user = document.getElementById("adminUser").value;
  let pass = document.getElementById("adminPass").value;

  if(user === "admin" && pass === "1234"){
    localStorage.setItem("adminToken", "true");
    document.getElementById("loginPopup").style.display = "none";
    window.location.href = "admin.html";
  } else {
    alert("❌ Wrong Login! Use admin / 1234");
  }
}


// ================= LOGOUT =================//
function logout(){
  localStorage.removeItem("admin");
  document.getElementById("adminPanel").style.display = "none";
}


// ================= LOAD BOOKINGS =================//
async function loadBookings() {
  // LOAD BOOKINGS FROM DATABASE
  try{
    const res = await fetch("http://localhost:5000/api/bookings");
    const data = await res.json();

    let table = document.getElementById("table");
    if(!table) return;

    table.innerHTML = `
      <tr>
        <th>Name</th>
        <th>Phone</th>
        <th>Car</th>
        <th>Services</th>
        <th>Date</th>
      </tr>
    `;

    data.forEach(b => {
      let row = table.insertRow();
      row.insertCell(0).innerText = b.name;
      row.insertCell(1).innerText = b.phone;
      row.insertCell(2).innerText = b.car;
      row.insertCell(3).innerText = Array.isArray(b.services) ? b.services.join(", ") : b.services;
      row.insertCell(4).innerText = new Date(b.date).toLocaleDateString();
    });

  } catch(err){
    console.log("Cannot load bookings", err);
  }
}


// ================= ADD SERVICE =================//
function addService(){
  let name = document.getElementById("serviceName").value;
  let img = document.getElementById("serviceImg").value;

  if(name === "" || img === ""){
    alert("Enter all fields!");
    return;
  }

  let services = JSON.parse(localStorage.getItem("services")) || [];

  services.push({name, img});
  localStorage.setItem("services", JSON.stringify(services));

  renderServices();
  renderServiceOptions();

  document.getElementById("serviceName").value = "";
  document.getElementById("serviceImg").value = "";

  alert("Service Added!");
}


// ================= RENDER SLIDER =================//
function renderServices(){
  let track = document.querySelector(".slide-track");
  let services = JSON.parse(localStorage.getItem("services")) || [];

  if(!track) return;

  track.innerHTML = "";

  services.forEach(s => {
    track.innerHTML += `
      <div class="slide">
        <img src="${s.img}">
        <p>${s.name}</p>
      </div>
    `;
  });

  // duplicate for smooth loop
  services.forEach(s => {
    track.innerHTML += `
      <div class="slide">
        <img src="${s.img}">
        <p>${s.name}</p>
      </div>
    `;
  });
}


// ================= SERVICE SELECT =================//
function renderServiceOptions(){
  let container = document.getElementById("serviceList");
  let services = JSON.parse(localStorage.getItem("services")) || [];

  if(!container) return;

  container.innerHTML = "";

  services.forEach(s => {
    let div = document.createElement("div");
    div.className = "service-option";
    div.innerText = s.name;

    div.onclick = function(){
      div.classList.toggle("selected");
    };

    container.appendChild(div);
  });
}


// ================= REVIEWS =================//
function addReview(){
  let text = document.getElementById("reviewText").value;
  let rating = document.getElementById("rating").value;

  if(!text){
    alert("Enter review!");
    return;
  }

  let div = document.createElement("div");
  div.innerHTML = `<p>${"⭐".repeat(rating)} - ${text}</p>`;

  document.getElementById("reviewList").appendChild(div);

  document.getElementById("reviewText").value = "";
}


// ================= PAGE LOAD =================//
window.onload = function(){

  // DEFAULT SERVICES
  if(!localStorage.getItem("services")){
    let defaultServices = [
      {name:"Oil Change", img:"https://parkers-images.bauersecure.com/wp-images/177357/gettyimages-adding-engine-oil.jpg"},
      {name:"Full Service", img:"https://images.unsplash.com/photo-1503376780353-7e6692767b70"},
      {name:"AC Repair", img:"https://images.unsplash.com/photo-1487754180451-c456f719a1fc"},
      {name:"Brake Service", img:"https://images.unsplash.com/photo-1493238792000-8113da705763"}
    ];

    localStorage.setItem("services", JSON.stringify(defaultServices));
  }

  renderServices();
  renderServiceOptions();

  // AUTO ADMIN LOGIN
  if(localStorage.getItem("admin") === "true"){
    document.getElementById("adminPanel").style.display = "flex";
    loadBookings();
  }

  // LOADER HIDE
  let loader = document.getElementById("loader");
  if(loader) loader.style.display = "none";
};