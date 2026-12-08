/* Court & registry wedding enquiry form: opens WhatsApp with the details filled in.
   Sends one GA4 inquiry_form_submit event (not whatsapp_book_click), so form
   enquiries and WhatsApp button clicks stay separate metrics. */
(function () {
  "use strict";
  var form = document.getElementById("registry-form");
  if (!form) return;

  var nameInput = form.querySelector("[name=name]");
  var nameError = document.getElementById("rw-name-error");

  function showNameError(show) {
    if (show) nameInput.setAttribute("aria-invalid", "true");
    else nameInput.removeAttribute("aria-invalid");
    nameError.hidden = !show;
  }
  nameInput.addEventListener("input", function () {
    if (nameInput.value.trim()) showNameError(false);
  });

  function readableDate(value) {
    if (!value) return "";
    var d = new Date(value + "T12:00:00");
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = nameInput.value.trim();
    if (!name) { showNameError(true); nameInput.focus(); return; }

    var date = readableDate(form.querySelector("[name=date]").value);
    var registry = form.querySelector("[name=registry]").value;
    var pkg = form.querySelector("[name=package]").value;
    var notes = form.querySelector("[name=notes]").value.trim();

    var msg = "Hello DPlanner Weddings! My name is " + name + ". I'd like to enquire about court/registry wedding photography.";
    msg += " Wedding date: " + (date || "not fixed yet") + ".";
    msg += " Registry: " + (registry || "not sure yet") + ".";
    msg += " Preferred package: " + (pkg || "not sure yet") + ".";
    if (/Registry (Express|Luxury)/.test(pkg) && form.hasAttribute("data-promo")) msg += " I'd like the free 16 x 20-inch frame promo bonus.";
    if (notes) msg += " Notes: " + notes;

    if (window.dpTrack) {
      window.dpTrack("inquiry_form_submit", {
        delivery_method: "whatsapp",
        service_type: "Registry Wedding",
        package_name: pkg || "Not sure yet",
        source_page: "registry_form"
      });
    }
    var number = form.getAttribute("data-wa");
    window.open("https://wa.me/" + number + "?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
  });
})();
