// ================= GLOBAL DATA =================
let employees = JSON.parse(localStorage.getItem("employees")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

// ================= LOGIN =================
function login() {
    let role = document.getElementById("role").value;
    let user = document.getElementById("username").value.trim();
    let pass = document.getElementById("password").value.trim();

    // ADMIN LOGIN
    if (role === "admin" && user === "admin" && pass === "admin") {
        localStorage.setItem("userRole", "admin");
        localStorage.setItem("loggedUser", "Admin");
        window.location.href = "dashboard.html";
    } 
    // EMPLOYEE LOGIN (email + phone)
    else if (role === "employee") {
        let emp = employees.find(e => e.email === user && e.phone === pass);

        if (emp) {
            localStorage.setItem("userRole", "employee");
            localStorage.setItem("loggedUser", emp.name);
            localStorage.setItem("empId", emp.id);
            window.location.href = "employee_profile.html";
        } else {
            alert("Invalid Employee Credentials\nUse EMAIL as username and PHONE as password");
        }
    } 
    else {
        alert("Invalid Login");
    }
}

// ================= LOGOUT (FIXED - NO DATA LOSS) =================
function logout() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("userRole");
        localStorage.removeItem("loggedUser");
        localStorage.removeItem("empId");
        window.location.href = "index.html";
    }
}

// ================= ADD / UPDATE EMPLOYEE =================
function addEmployee() {
    let editIndex = localStorage.getItem("editIndex");

    let emp = {
        id: editIndex !== null ? employees[editIndex].id : employees.length + 1,
        name: empName.value.trim(),
        dept: empDept.value.trim(),
        desig: empDesig.value.trim(),
        salary: Number(empSalary.value),
        email: empEmail.value.trim(),
        gender: empGender.value,
        address: empAddress.value.trim(),
        phone: empPhone.value.trim()
    };

    if (!emp.name || !emp.email || !emp.phone) {
        alert("Please fill all required fields");
        return;
    }

    if (editIndex !== null) {
        employees[editIndex] = emp;
        localStorage.removeItem("editIndex");
        alert("Employee Updated Successfully!");
    } else {
        employees.push(emp);
        alert("Employee Added Successfully!");
    }

    localStorage.setItem("employees", JSON.stringify(employees));
    window.location.href = "report.html";
}

// ================= LOAD EMPLOYEES INTO DROPDOWNS =================
function loadEmployees() {
    let att = document.getElementById("attEmp");
    let sal = document.getElementById("salEmp");
    let hist = document.getElementById("historyEmp");

    if (att) att.innerHTML = `<option value="">Select Employee</option>`;
    if (sal) sal.innerHTML = `<option value="">Select Employee</option>`;
    if (hist) hist.innerHTML = `<option value="">Select Employee</option>`;

    employees.forEach(e => {
        if (att) att.innerHTML += `<option value="${e.id}">${e.name}</option>`;
        if (sal) sal.innerHTML += `<option value="${e.id}">${e.name}</option>`;
        if (hist) hist.innerHTML += `<option value="${e.id}">${e.name}</option>`;
    });
}

// ================= ATTENDANCE =================
function markAttendance() {
    let empId = attEmp.value;
    let date = attDate.value;
    let status = attStatus.value;
    let late = lateFlag.value;

    if (!empId || !date) {
        alert("Please select employee and date");
        return;
    }

    let existing = attendance.find(a => a.empId == empId && a.date == date);

    if (existing) {
        existing.status = status;
        existing.late = late;
    } else {
        attendance.push({ empId, date, status, late });
    }

    localStorage.setItem("attendance", JSON.stringify(attendance));
    alert("Attendance Saved");
}

// ================= PRESENT DAYS =================
function getPresentDays(empId) {
    let records = attendance.filter(a => a.empId == empId);
    let total = 0;

    records.forEach(r => {
        if (r.status === "Present") total += 1;
        else if (r.status === "Half Day") total += 0.5;
    });

    return total;
}

// ================= SALARY =================
function calculateSalary() {
    let empId = salEmp.value;
    let totalDays = Number(totalDaysInput.value);
    let bonus = Number(bonusInput.value || 0);

    if (!empId || !totalDays) {
        alert("Select employee and enter total days");
        return;
    }

    let emp = employees.find(e => e.id == empId);
    let presentDays = getPresentDays(empId);

    let perDay = emp.salary / totalDays;
    let basicPay = perDay * presentDays;
    let netSalary = basicPay + bonus;

    salaryResult.innerHTML = `
        <h3>Payslip</h3>
        <b>Name:</b> ${emp.name}<br>
        <b>Department:</b> ${emp.dept}<br>
        <b>Basic Pay:</b> ₹${basicPay.toFixed(2)}<br>
        <b>Bonus:</b> ₹${bonus}<br>
        <b>Net Salary:</b> ₹${netSalary.toFixed(2)}
    `;
}

// ================= REPORT =================
function loadReport() {
    let table = document.getElementById("empTable");
    let totalExp = 0;

    if (!table) return;

    table.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Dept</th>
            <th>Designation</th>
            <th>Salary</th>
            <th>Gender</th>
            <th>Actions</th>
        </tr>
    `;

    employees.forEach((e, i) => {
        totalExp += e.salary;

        let row = table.insertRow();
        row.insertCell(0).innerText = e.id;
        row.insertCell(1).innerText = e.name;
        row.insertCell(2).innerText = e.dept;
        row.insertCell(3).innerText = e.desig;
        row.insertCell(4).innerText = e.salary;
        row.insertCell(5).innerText = e.gender;
        row.insertCell(6).innerHTML = `
            <button class="action-btn edit-btn" onclick="editEmployee(${i})">Edit</button>
            <button class="action-btn delete-btn" onclick="deleteEmployee(${i})">Delete</button>
        `;
    });

    let totalBox = document.getElementById("totalExpense");
    if (totalBox) {
        totalBox.innerHTML = "Total Company Salary Expense: ₹" + totalExp;
    }
}

// ================= EDIT =================
function editEmployee(index) {
    localStorage.setItem("editIndex", index);
    window.location.href = "add_employee.html";
}

// ================= DELETE =================
function deleteEmployee(index) {
    if (confirm("Are you sure you want to delete this employee?")) {
        employees.splice(index, 1);
        localStorage.setItem("employees", JSON.stringify(employees));
        loadReport();
    }
}

// ================= LOAD EDIT =================
function loadEditEmployee() {
    let editIndex = localStorage.getItem("editIndex");

    if (editIndex !== null) {
        let emp = employees[editIndex];

        empName.value = emp.name;
        empDept.value = emp.dept;
        empDesig.value = emp.desig;
        empSalary.value = emp.salary;
        empEmail.value = emp.email;
        empGender.value = emp.gender;
        empAddress.value = emp.address;
        empPhone.value = emp.phone;
    }
}

// ================= EMPLOYEE PROFILE =================
function loadProfile() {
    let empId = localStorage.getItem("empId");
    let emp = employees.find(e => e.id == empId);

    if (emp && profileBox) {
        profileBox.innerHTML = `
            <h3>${emp.name}</h3>
            <b>Department:</b> ${emp.dept}<br>
            <b>Designation:</b> ${emp.desig}<br>
            <b>Email:</b> ${emp.email}<br>
            <b>Phone:</b> ${emp.phone}<br>
            <b>Address:</b> ${emp.address}
        `;
    }
}

// ================= EXPORT TO EXCEL (FIXED) =================
function exportToExcel() {
    let table = document.getElementById("empTable");
    if (!table) {
        alert("No data to export");
        return;
    }

    let html = table.outerHTML.replace(/ /g, '%20');
    let url = 'data:application/vnd.ms-excel,' + html;

    let link = document.createElement("a");
    link.href = url;
    link.download = "Employee_Report.xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ================= EXPORT TO PDF (FIXED) =================
function exportToPDF() {
    if (!window.jspdf) {
        alert("PDF library not loaded. Check internet connection.");
        return;
    }

    const { jsPDF } = window.jspdf;
    let doc = new jsPDF();

    doc.text("Employee Report", 14, 15);
    doc.autoTable({ html: '#empTable', startY: 20 });
    doc.save("Employee_Report.pdf");
}

// ================= AUTO LOAD =================
document.addEventListener("DOMContentLoaded", function () {
    loadEmployees();
    loadReport();
    loadEditEmployee();
    loadProfile();
});
