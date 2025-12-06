async function _call(uri, method, body = undefined, success, failed) {
	const token = localStorage.getItem("token");
	const headers = {
		Authorization: `Bearer ${token}`,
	};
	const isFormData = body instanceof FormData;

	if (!isFormData) {
		headers["Content-Type"] = "application/json";
	}

	try {
		const res = await fetch(uri, {
			method: method,
			body: isFormData ? body : body ? JSON.stringify(body) : undefined,
			headers: headers,
		});
		const data = await res.json();
		if (res.ok) {
			success(data);
		} else {
			if (res.status === 401) {
				showNotification("session expire ! log in again...");
				localStorage.removeItem("token");
				localStorage.removeItem("role");
				setTimeout(() => (window.location.href = "/auth/login"), 3000);
			} else {
				showNotification(data.detail);
				failed();
			}
		}
	} catch (err) {
		showNotification("Network error");
	}
}

function logout() {
	localStorage.clear();
	window.location.href = "/auth/login";
}

function openModal(id) {
	document.getElementById(id).style.display = "flex";
}
function closeModal(id) {
	const modal = document.getElementById(id);
	modal.children.item(0).classList.add("fade-out");
	setTimeout(() => {
		modal.style.display = "none";
		modal.children.item(0).classList.remove("fade-out");
	}, 400);
}

async function change_password() {
	const new_password = document.getElementById("new-password").value.trim();
	const confirm_password = document
		.getElementById("confirm-password")
		.value.trim();
	if (!new_password || !confirm_password) {
		showNotification("Please fill all fields!");
		return;
	}
	if (new_password !== confirm_password) {
		showNotification("Passords miss match!");
		return;
	}

	const btn = document.getElementById("submit-changepwd-btn");
	const text = document.getElementById("changepwd-submit-text");
	const spinner = document.getElementById("changepwd-submit-spinner");

	btn.disabled = true;
	text.style.display = "none";
	spinner.style.display = "inline-block";

	await _call(
		"/auth/user/change-password",
		"POST",
		{
			password: new_password,
		},
		(data) => {
			showNotification("Password Changed !", true);
			btn.disabled = false;
			text.style.display = "inline";
			spinner.style.display = "none";
			closeModal("change-password-modal");
			document.getElementById("new-password").value = "";
			document.getElementById("confirm-password").value;
		},
		() => {
			btn.disabled = false;
			text.style.display = "inline";
			spinner.style.display = "none";
		}
	);
}
