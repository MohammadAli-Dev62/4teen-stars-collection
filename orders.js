// Apna Google Apps Script ka URL yahan paste karo
const scriptURL = "https://script.google.com/macros/s/AKfycbwmuSGo8mWLLbSPqHgwEkmyXW1Wssxj2njZ3mQYtBWoNl774cvNeItw2PL5AeQmPKTM/exec";

// Order form ko pakadna
const form = document.getElementById("orderForm");

// Jab user form submit karega
form.addEventListener("submit", (e) => {
  e.preventDefault(); // page refresh hone se rokna

  // Form ke andar ka sara data lena
  const formData = new FormData(form);

  // Google Apps Script ko bhejna
  fetch(scriptURL, { method: "POST", body: formData })
    .then((response) => {
      alert("✅ Order placed successfully!");
      form.reset(); // form ko khali karna
    })
    .catch((error) => {
      alert("❌ Error! Something went wrong.");
      console.error("Error:", error);
    });
});
