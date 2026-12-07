document.addEventListener("DOMContentLoaded", function () {
  const userDataString = localStorage.getItem("npcRealm_user");

  if (userDataString) {
    const userData = JSON.parse(userDataString);

    const displayElement = document.getElementById("nomeDisplay");
    if (displayElement) {
      displayElement.textContent = userData.name;
    }

    const navLinks = document.querySelectorAll("nav a");
    navLinks.forEach((link) => {
      if (
        link.textContent.trim().toUpperCase().includes("LOGIN") ||
        link.id === "login"
      ) {
        link.innerHTML = `<i class="bi bi-shield-check me-1"></i> ${userData.name}`;
        link.classList.add("text-gold");
      }
    });
  }
});
