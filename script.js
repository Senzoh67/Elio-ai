
document.addEventListener("DOMContentLoaded", () => {

  // Update copyright year automatically
  const copyright = document.querySelector("footer small");

  if (copyright) {
    copyright.textContent =
      `© ${new Date().getFullYear()} Elio AI. All rights reserved.`;
  }

  // Smooth scrolling for internal links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(
        link.getAttribute("href")
      );

      if (target) {
        event.preventDefault();
        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });

  console.log("Elio AI interface initialized.");
});
