const tabLinks = document.querySelectorAll(".tab-link");
const tabContents = document.querySelectorAll(".tab-content");
const patient_info_table = document.getElementById("patient-info");
const gs_info_table = document.getElementById("general-symptoms-info");
const ss_info_table = document.getElementById("specific-symptoms-info");
const rd_info_table = document.getElementById("radio-image-info");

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

tabLinks.forEach((link) => {
	link.addEventListener("click", (e) => {
		e.preventDefault();
		tabLinks.forEach((l) => l.classList.remove("active"));
		link.classList.add("active");
		const tabId = link.dataset.tab + "-tab";
		tabContents.forEach((tc) => (tc.style.display = "none"));
		document.getElementById(tabId).style.display = "block";
		if (tabId === "info-tab") {
			fill_info();
		} else if (tabId === "profile-tab") {
			fill_user_info();
		}
	});
});
fill_info();

function fill_table_patient(patient) {
	patient_info_table.innerHTML = `
	<tr>
        <th>Name</th>
         <td>${patient.name}</td>
    </tr>
    <tr>
        <th>Surname</th>
        <td>${patient.surname}</td>
    </tr>
            <tr>
                <th>Age</th>
                <td>${patient.age}</td>
            </tr>
            <tr>
                <th>Gender</th>
                <td>${patient.gender == "M" ? "Male" : "Female"}</td>
            </tr>
            <tr>
                <th>Antecedents</th>
                <td>${patient.antecedents}</td>
            </tr>
            <tr>
                <th>Tumor Status</th>
                <td>${
									patient.tumor_status !== null
										? `<span class='badge badge-${
												patient.tumor_status == 0 ? "negative" : "positive"
										  }'>${
												patient.tumor_status == 0 ? "negative" : "positive"
										  }<span>`
										: "-"
								}</td>
            </tr>
            <tr>
                <th>Hospitalisation</th>
                <td>${
									patient.hospitalisation != null
										? patient.hospitalisation
										: "-"
								}</td>
            </tr>
            <tr>
                <th>Final State</th>
                <td>${
									patient.final_state != null ? patient.final_state : "-"
								}</td>
            </tr>
							${
								patient.doctor
									? `
		<tr>
                <th>Doctor</th>
                <td>${patient.doctor.name}</td>
        </tr>
		`
									: ""
							}
            
			`;
}

function fill_info() {
	_call(
		"/patient/me",
		"GET",
		undefined,
		(data) => {
			fill_table_patient(data);
		},
		() => {}
	);
	_call(
		"patient/get-latest-symptoms",
		"GET",
		undefined,
		(data) => {
			console.log(data);

			fill_table_general_symptoms(data.general_symptoms);
			fill_table_specific_symptoms(data.specific_symptoms);
			fill_table_radio_image(data.radio_image);
		},
		() => {}
	);
}

function fill_table_general_symptoms(general_symptoms) {
	if (general_symptoms) {
		gs_info_table.innerHTML = `
	<tr>
    	<th>Headaches</th>
        <td>${general_symptoms.headaches}</td>
    </tr>
    <tr>
        <th>Seizures</th>
         <td>${general_symptoms.seizures}</td>
    </tr>
    <tr>
        <th>Fatigue</th>
        <td>${general_symptoms.fatigue}</td>
    </tr>
    <tr>
        <th>Drowsiness</th>
       <td>${general_symptoms.drowsiness}</td>
    </tr>
    <tr>
        <th>Sleep Problems</th>
       <td>${general_symptoms.sleep_pb}</td>
    </tr>
    <tr>
        <th>Memory Problems</th>
       <td>${general_symptoms.memory_pb}</td>
    </tr> `;
	} else {
		gs_info_table.innerHTML = `<tr><th> No General Symptoms added. </th></tr > `;
	}
}

function fill_table_specific_symptoms(specific_symptoms) {
	if (specific_symptoms) {
		ss_info_table.innerHTML = `
	<tr>
    <th>Pressure</th>
        <td>${specific_symptoms.pressure}</td>
    </tr>
    <tr>
        <th>Balance Loss</th>
       <td>${specific_symptoms.balance_loss}</td>
    </tr>
    <tr>
        <th>Judgment Degradation</th>
       <td>${specific_symptoms.judgment_degradation}</td>
    </tr>
    <tr>
        <th>Sense Degradation</th>
        <td>${specific_symptoms.sense_degradation}</td>
    </tr>
    <tr>
        <th>Lactation</th>
      <td>${specific_symptoms.lactation}</td>
    </tr>
    <tr>
        <th>Swallowing</th>
     <td>${specific_symptoms.swallowing}</td>
    </tr>
    <tr>
        <th>Muscle Issues</th>
      <td>${specific_symptoms.muscle}</td>
    </tr>`;
	} else {
		ss_info_table.innerHTML = `<tr><th> No Specific Symptoms added. </th></tr > `;
	}
}
function fill_table_radio_image(rd_image) {
	if (rd_image) {
		rd_info_table.innerHTML = `
	<tr>
        <th>Type</th>
      <td>${rd_image.type}</td>
    </tr>
	<tr>
        <th>Image</th>
      <td><a href=${rd_image.image} target='_blank'>view</a></td>
    </tr>
	`;
	} else {
		rd_info_table.innerHTML = `<tr><th> No Radio images added. </th></tr > `;
	}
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
