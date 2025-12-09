const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
	e.preventDefault();

	const submitBtn = document.getElementById("submitBtn");
	const text = document.getElementById("btn-text");
	const spinner = document.getElementById("spinner");

	const phone = document.getElementById("phone").value.trim();
	const password = document.getElementById("password").value;

	submitBtn.disabled = true;
	text.style.display = "none";
	spinner.style.display = "block";

	if (!phone || !password) {
		showNotification("Fill all fields");
		submitBtn.disabled = false;
		text.style.display = "block";
		spinner.style.display = "none";
		return;
	}

	try {
		const res = await fetch("/auth/login", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ phone_number: phone, password }),
		});

		const data = await res.json();

		if (res.ok) {
			localStorage.setItem("token", data.access_token);
			localStorage.setItem("role", data.role);
			submitBtn.disabled = false;
			text.style.display = "block";
			spinner.style.display = "none";
			const role = data.role;

			if (role === "admin") window.location.href = "/admin";
			else if (role === "doctor") window.location.href = "/doctor";
			else window.location.href = "/patient";

			return;
		} else {
			showNotification(data.detail, false);
		}
		submitBtn.disabled = false;
		text.style.display = "block";
		spinner.style.display = "none";
	} catch (err) {
		showNotification("Network error", false);
		submitBtn.disabled = false;
		text.style.display = "block";
		spinner.style.display = "none";
	}
});
