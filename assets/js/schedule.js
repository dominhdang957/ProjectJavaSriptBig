// ==================== DOM ELEMENTS ====================
const btnOpen = document.querySelector(".btn-add-service");
const modal = document.querySelector(".custome-background");
const btnCancel = document.querySelector("#custome-button-book-course button:first-child");
const header = document.querySelector(".header");
const pageHeader = document.querySelector(".page-header");
const tableSection = document.querySelector(".table-section");

const formBookWorkout = document.querySelector("#form-getbook");
const tableBody = document.querySelector(".table-body");

const selectCourse = document.getElementById("selectCourse");
const selectTime = document.getElementById("selectTime");
const errorCourse = document.querySelector(".error-course");
const errorTime = document.querySelector(".error-selectime");

// ==================== STATE ====================
const currentUser = JSON.parse(localStorage.getItem("currentUser"));
let editingId = null;

const ITEMS_PER_PAGE = 5;
let currentPage = 1;

// ==================== AUTH GUARD ====================
if (!currentUser) {
    window.location.href = "../../pages/auth/login.html";
}

// ==================== SAMPLE DATA ====================
function initSampleData() {
    const existing = JSON.parse(localStorage.getItem("schedules"));
    if (existing && existing.length > 0) return;

    const sampleData = [
        { id: "1", course: "Gym",   date: "26/03/2025", time: "7:00 - 9:00",   name: "Nguyen Van A", email: "nguyenvana@gmail.com" },
        { id: "2", course: "Yoga",  date: "26/03/2025", time: "9:00 - 11:00",  name: "Tran Thi B",   email: "tranthib@gmail.com"   },
        { id: "3", course: "Zumba", date: "27/03/2025", time: "13:00 - 16:00", name: "Le Van C",     email: "levanc@gmail.com"     },
        { id: "4", course: "Gym",   date: "27/03/2025", time: "16:00 - 18:00", name: "Pham Thi D",   email: "phamthid@gmail.com"   },
        { id: "5", course: "Yoga",  date: "28/03/2025", time: "18:00 - 20:00", name: "Hoang Van E",  email: "hoangvane@gmail.com"  },
        { id: "6", course: "Gym",   date: "28/03/2025", time: "7:00 - 9:00",   name: "Nguyen Thi F", email: "nguyenthif@gmail.com" },
        { id: "7", course: "Zumba", date: "29/03/2025", time: "9:00 - 11:00",  name: "Vo Van G",     email: "vovang@gmail.com"     },
    ];

    localStorage.setItem("schedules", JSON.stringify(sampleData));
}

// ==================== MODAL ====================
function openModal() {
    modal.classList.add("active");
    header.classList.add("hidden");
    pageHeader.classList.add("hidden");
    tableSection.classList.add("hidden");
}

function closeModal() {
    modal.classList.remove("active");
    header.classList.remove("hidden");
    pageHeader.classList.remove("hidden");
    tableSection.classList.remove("hidden");
    formBookWorkout.reset();
    clearErrors();
    editingId = null;
}

btnOpen.onclick = openModal;
btnCancel.onclick = (e) => { e.preventDefault(); closeModal(); };
modal.onclick = (event) => { if (event.target === modal) closeModal(); };

// ==================== VALIDATION ====================
function showError(input, error, message) {
    input.classList.add("input-error");
    input.classList.remove("input-success");
    error.classList.remove("hidden");
    error.textContent = message;
    error.classList.add("error");
    error.classList.remove("success");
}

function showSuccess(input, error, message = "Hợp lệ") {
    input.classList.remove("input-error");
    input.classList.add("input-success");
    error.classList.remove("hidden");
    error.textContent = message;
    error.classList.add("success");
    error.classList.remove("error");
}

function clearErrors() {
    errorCourse.classList.add("hidden");
    errorTime.classList.add("hidden");
    selectCourse.classList.remove("input-error", "input-success");
    selectTime.classList.remove("input-error", "input-success");
}

function validateCourse() {
    if (selectCourse.value === "") {
        showError(selectCourse, errorCourse, "Vui lòng chọn khóa tập");
        return false;
    }
    showSuccess(selectCourse, errorCourse, "Hợp lệ");
    return true;
}

function validateTime() {
    if (selectTime.value === "") {
        showError(selectTime, errorTime, "Vui lòng chọn giờ tập");
        return false;
    }
    showSuccess(selectTime, errorTime, "Hợp lệ");
    return true;
}

selectCourse.addEventListener("change", validateCourse);
selectTime.addEventListener("change", validateTime);

// ==================== RENDER ====================
function renderSchedulesData(schedule) {
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
        <td>${schedule.course}</td>
        <td>${schedule.date}</td>
        <td>${schedule.time}</td>
        <td>${schedule.name}</td>
        <td>${schedule.email}</td>
        <td class="custome-btn-schedule">
            <div>
                <button class="edit-btn-schedule" data-id="${schedule.id}">Sửa</button>
                <button class="delete-btn-schedule" data-id="${schedule.id}">Xóa</button>
            </div>
        </td>
    `;
    tableBody.appendChild(tableRow);
}

// ==================== PAGINATION ====================
function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

    let pagination = document.querySelector(".pagination");
    if (!pagination) {
        pagination = document.createElement("div");
        pagination.classList.add("pagination");
        tableSection.appendChild(pagination);
    }

    pagination.innerHTML = "";

    if (totalPages <= 1) return;

    // Nút Previous
    const prevBtn = document.createElement("button");
    prevBtn.textContent = "«";
    prevBtn.classList.add("page-btn");
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => { currentPage--; loadSchedules(); };
    pagination.appendChild(prevBtn);

    // Các nút số trang
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement("button");
        pageBtn.textContent = i;
        pageBtn.classList.add("page-btn");
        if (i === currentPage) pageBtn.classList.add("active");
        pageBtn.onclick = () => { currentPage = i; loadSchedules(); };
        pagination.appendChild(pageBtn);
    }

    // Nút Next
    const nextBtn = document.createElement("button");
    nextBtn.textContent = "»";
    nextBtn.classList.add("page-btn");
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => { currentPage++; loadSchedules(); };
    pagination.appendChild(nextBtn);
}

function loadSchedules() {
    tableBody.innerHTML = "";

    const schedules = JSON.parse(localStorage.getItem("schedules")) || [];
    const totalItems = schedules.length;

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const pageItems = schedules.slice(startIndex, endIndex);

    pageItems.forEach(schedule => renderSchedulesData(schedule));
    renderPagination(totalItems);
}

// ==================== SUBMIT FORM ====================
formBookWorkout.addEventListener("submit", (event) => {
    event.preventDefault();

    const isCourseValid = validateCourse();
    const isTimeValid = validateTime();
    if (!isCourseValid || !isTimeValid) return;

    const courseValue = selectCourse.value;
    const timeValue = selectTime.value;
    const dateToday = new Date().toLocaleDateString("vi-VN");

    let schedules = JSON.parse(localStorage.getItem("schedules")) || [];

    // Kiểm tra trùng lịch (chỉ khi thêm mới)
    if (editingId === null) {
        const isDuplicate = schedules.some(schedule =>
            schedule.email === currentUser.email &&
            schedule.course === courseValue &&
            schedule.date === dateToday &&
            schedule.time === timeValue
        );

        if (isDuplicate) {
            showError(selectTime, errorTime, "Bạn đã đặt lịch trùng giờ này rồi");
            return;
        }

        const newSchedule = {
            id: Date.now().toString(),
            course: courseValue,
            date: dateToday,
            time: timeValue,
            name: currentUser.name,
            email: currentUser.email,
        };

        schedules.push(newSchedule);
        // Chuyển đến trang cuối để thấy bản ghi vừa thêm
        currentPage = Math.ceil(schedules.length / ITEMS_PER_PAGE);
    } else {
        const index = schedules.findIndex(s => s.id === editingId);
        if (index !== -1) {
            schedules[index].course = courseValue;
            schedules[index].time = timeValue;
        }
        editingId = null;
    }

    localStorage.setItem("schedules", JSON.stringify(schedules));
    loadSchedules();
    closeModal();
});

// ==================== EDIT / DELETE ====================
tableBody.addEventListener("click", (event) => {
    const editBtn = event.target.closest(".edit-btn-schedule");
    const deleteBtn = event.target.closest(".delete-btn-schedule");
    let schedules = JSON.parse(localStorage.getItem("schedules")) || [];

    if (editBtn) {
        const id = editBtn.dataset.id;
        const schedule = schedules.find(s => s.id === id);
        if (!schedule) return;

        selectCourse.value = schedule.course;
        selectTime.value = schedule.time;
        editingId = id;
        openModal();
    }

    if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        const isConfirm = confirm("Bạn có chắc muốn xóa lịch tập này không?");
        if (!isConfirm) return;

        const index = schedules.findIndex(s => s.id === id);
        if (index !== -1) {
            schedules.splice(index, 1);
            localStorage.setItem("schedules", JSON.stringify(schedules));

            // Về trang trước nếu trang hiện tại không còn dữ liệu
            const totalPages = Math.ceil(schedules.length / ITEMS_PER_PAGE);
            if (currentPage > totalPages) currentPage = totalPages || 1;

            loadSchedules();
        }
    }
});


initSampleData();
loadSchedules();