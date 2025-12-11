function getRole() {
	const token = localStorage.getItem("token");
	const role = localStorage.getItem("role");

	if (!token || !role) {
		window.location.href = "/auth/login";
		return;
	}
	const page = window.location.pathname.split("/").pop();

	if (page !== role) {
		window.location.href = `/${role}`;
	}
}
getRole();

const tabLinks = document.querySelectorAll(".tab-link");
const tabContents = document.querySelectorAll(".tab-content");
const patients_table = document.getElementById("patients-table");
const rules_table = document.getElementById("rules-table");

tabLinks.forEach((link) => {
	link.addEventListener("click", (e) => {
		e.preventDefault();
		tabLinks.forEach((l) => l.classList.remove("active"));
		link.classList.add("active");
		const tabId = link.dataset.tab + "-tab";
		tabContents.forEach((tc) => (tc.style.display = "none"));
		document.getElementById(tabId).style.display = "block";
		if (tabId === "patients-tab") {
			patients_table.innerHTML = ``;
			fill_table_patients();
		}
		else if (tabId === "rules-tab") {
			fill_table_rules();
		}
		 else if (tabId === "profile-tab") {
			fill_user_info();
		}
	});
});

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
fill_table_patients();

function add_patient_to_table(patient) {
	const tr = document.createElement("tr");
	tr.id = patient.id;
	tr.innerHTML = `<td>${patient.name + " " + patient.surname} </td>
	<td>${patient.gender == "M" ? "Male" : "Female"}</td>
	<td>${patient.age}</td>
            <td>${patient.antecedents}</td>
            <td>${
							patient.tumor_status !== null
								? `<span class='badge badge-${
										patient.tumor_status == 0 ? "negative" : "positive"
								  }'>${
										patient.tumor_status == 0 ? "negative" : "positive"
								  }<span>`
								: "-"
						}</td>
            <td>${patient.hospitalisation || "-"}</td>
            <td>${patient.final_state || "-"}</td>
            <td>
              <button class="btn-add" onclick="open_detail('${
								patient.id
							}')">View</button>
            </td>`;
	patients_table.appendChild(tr);
}

async function open_detail(id) {
	window.location.href = `/details/${id}`;
}

async function fill_table_patients() {
	await _call(
		"/doctor/get-patients",
		"GET",
		undefined,
		(data) => {
			data.forEach((element) => add_patient_to_table(element));
		},
		() => {}
	);
}
function add_rule_to_table(rule) {
	const tr = document.createElement("tr");
	tr.id = rule.id;
	tr.innerHTML = `<td>${rule.rule_id} </td>
	<td>${rule.rule_description}</td>`;
	rules_table.appendChild(tr);

}

async function fill_table_rules() {
	await _call(
		"/doctor/rules",
		"GET",
		undefined,
		(data) => {
			data.forEach((element) => add_rule_to_table(element));
		},
		() => {}
	);
}


async function fill_user_info() {
	await _call(
		"/auth/profile",
		"GET",
		undefined,
		(data) => {
			document.getElementById("user-phone").innerHTML = data.phone_number;
			document.getElementById("user-role").innerHTML = data.role;
		},
		() => {}
	);
}
