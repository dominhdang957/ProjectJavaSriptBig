const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser || currentUser.role !== "admin") {
    alert("Bạn không có quyền truy cập trang này!");
    window.location.href = "../auth/login.html";
}


const dataDefault = [
    { course: "Gym", description: "Tập luyện với các thiết bị hiện đại", img: "../../assets/images/gym.jpg" },
    { course: "Yoga", description: "Thư giãn và cân bằng tâm trí", img: "../../assets/images/zoga.yoga.jpg" },
    { course: "Zumba", description: "Đốt cháy calories với những điệu nhảy sôi động", img: "../../assets/images/zumba.jpg" }
];


const existingServices = JSON.parse(localStorage.getItem('services')) || [];
const isOldFormat = existingServices.length > 0 && existingServices[0].name !== undefined;
if (existingServices.length === 0 || isOldFormat) {
    localStorage.setItem('services', JSON.stringify(dataDefault));
}


function syncServicesToStorage() {
    const rows = document.querySelectorAll('.service-table tbody tr');
    const services = [];
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        const course = cells[0]?.textContent.trim();
        const description = cells[1]?.textContent.trim();
        const img = cells[2]?.querySelector('img');
        const imgSrc = img ? img.getAttribute('src') : '';
        if (course) services.push({ course, description, img: imgSrc });
    });
    localStorage.setItem('services', JSON.stringify(services));
}


function renderServicesFromStorage() {
    const services = JSON.parse(localStorage.getItem('services')) || [];
    const tbody = document.querySelector('.service-table tbody');
    tbody.innerHTML = '';
    services.forEach(service => {
        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td>${service.course || ''}</td>
            <td>${service.description || ''}</td>
            <td>${service.img ? `<img src="${service.img}" class="custome-img" alt="${service.course}">` : '—'}</td>
            <td>
                <div>
                    <button class="btn-edit-course">Sửa</button>
                    <button class="btn-delete-course">Xóa</button>
                </div>
            </td>
        `;
        tbody.appendChild(newRow);
        attachEditEvent(newRow.querySelector('.btn-edit-course'));
        attachDeleteEvent(newRow.querySelector('.btn-delete-course'));
    });
}

const btnAddService = document.querySelector('.btn-add-service');
const modalAddService = document.getElementById('modal-add-service');
const btnCancel = modalAddService.querySelector('.btn-cancel');
const formAddService = modalAddService.querySelector('form');
const btnLogoutPage = document.querySelector(".btn-logout");

btnLogoutPage.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
});

btnAddService.addEventListener('click', () => {
    modalAddService.classList.add('active');
});

btnCancel.addEventListener('click', () => {
    modalAddService.classList.remove('active');
    formAddService.reset();
});

modalAddService.addEventListener('click', (e) => {
    if (e.target === modalAddService) {
        modalAddService.classList.remove('active');
        formAddService.reset();
    }
});

formAddService.addEventListener('submit', (e) => {
    e.preventDefault();

    const inputs = formAddService.querySelectorAll('input, textarea');
    const tenDichVu = inputs[0].value.trim();
    const moTa = inputs[1].value.trim();
    const urlAnh = inputs[2].value.trim();

    if (!tenDichVu || !moTa) {
        alert('Vui lòng điền đầy đủ thông tin!');
        return;
    }

    const tbody = document.querySelector('.service-table tbody');
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${tenDichVu}</td>
        <td>${moTa}</td>
        <td>${urlAnh ? `<img src="${urlAnh}" class="custome-img" alt="${tenDichVu}">` : '—'}</td>
        <td>
            <div>
                <button class="btn-edit-course">Sửa</button>
                <button class="btn-delete-course">Xóa</button>
            </div>
        </td>
    `;
    tbody.appendChild(newRow);

    attachEditEvent(newRow.querySelector('.btn-edit-course'));
    attachDeleteEvent(newRow.querySelector('.btn-delete-course'));

    syncServicesToStorage();

    modalAddService.classList.remove('active');
    formAddService.reset();
});


const modalDelete = document.createElement('div');
modalDelete.className = 'modal';
modalDelete.id = 'modal-delete-service';
modalDelete.innerHTML = `
    <div class="modal-content">
        <h3>Xác nhận xóa</h3>
        <p>Bạn có chắc chắn muốn xóa dịch vụ này?</p>
        <div class="modal-buttons">
            <button type="button" class="btn-cancel">Hủy</button>
            <button type="button" class="btn-delete-confirm">Xóa</button>
        </div>
    </div>
`;
document.querySelector('.layout').appendChild(modalDelete);

const btnDeleteConfirm = modalDelete.querySelector('.btn-delete-confirm');
const btnDeleteCancel = modalDelete.querySelector('.btn-cancel');

let rowToDelete = null;

function attachDeleteEvent(btn) {
    btn.addEventListener('click', () => {
        rowToDelete = btn.closest('tr');
        modalDelete.classList.add('active');
    });
}

btnDeleteConfirm.addEventListener('click', () => {
    if (rowToDelete) {
        rowToDelete.remove();
        rowToDelete = null;
        syncServicesToStorage();
    }
    modalDelete.classList.remove('active');
});

btnDeleteCancel.addEventListener('click', () => {
    rowToDelete = null;
    modalDelete.classList.remove('active');
});

modalDelete.addEventListener('click', (e) => {
    if (e.target === modalDelete) {
        rowToDelete = null;
        modalDelete.classList.remove('active');
    }
});


const modalEdit = document.createElement('div');
modalEdit.className = 'modal';
modalEdit.id = 'modal-edit-service';
modalEdit.innerHTML = `
    <div class="modal-content">
        <h3>Sửa dịch vụ</h3>
        <form id="form-edit-service">
            <label>Tên dịch vụ</label>
            <input type="text" id="edit-ten" placeholder="Tên dịch vụ">

            <label>Mô tả</label>
            <textarea id="edit-mota" placeholder="Mô tả"></textarea>

            <label>URL Hình ảnh</label>
            <input type="text" id="edit-url" placeholder="URL hình ảnh">

            <div class="modal-buttons">
                <button type="button" class="btn-cancel">Hủy</button>
                <button type="submit" class="btn-save">Lưu</button>
            </div>
        </form>
    </div>
`;
document.querySelector('.layout').appendChild(modalEdit);

const formEdit = document.getElementById('form-edit-service');
const editTen = document.getElementById('edit-ten');
const editMota = document.getElementById('edit-mota');
const editUrl = document.getElementById('edit-url');
const btnEditCancel = modalEdit.querySelector('.btn-cancel');

let rowToEdit = null;

function attachEditEvent(btn) {
    btn.addEventListener('click', () => {
        rowToEdit = btn.closest('tr');
        const cells = rowToEdit.querySelectorAll('td');
        editTen.value = cells[0].textContent.trim();
        editMota.value = cells[1].textContent.trim();
        const img = cells[2].querySelector('img');
        editUrl.value = img ? img.getAttribute('src') : '';
        modalEdit.classList.add('active');
    });
}

formEdit.addEventListener('submit', (e) => {
    e.preventDefault();

    const tenDichVu = editTen.value.trim();
    const moTa = editMota.value.trim();
    const urlAnh = editUrl.value.trim();

    if (!tenDichVu || !moTa) {
        alert('Vui lòng điền đầy đủ thông tin!');
        return;
    }

    if (rowToEdit) {
        const cells = rowToEdit.querySelectorAll('td');
        cells[0].textContent = tenDichVu;
        cells[1].textContent = moTa;
        cells[2].innerHTML = urlAnh
            ? `<img src="${urlAnh}" class="custome-img" alt="${tenDichVu}">`
            : '—';
        rowToEdit = null;
        syncServicesToStorage();
    }

    modalEdit.classList.remove('active');
    formEdit.reset();
});

btnEditCancel.addEventListener('click', () => {
    rowToEdit = null;
    modalEdit.classList.remove('active');
    formEdit.reset();
});

modalEdit.addEventListener('click', (e) => {
    if (e.target === modalEdit) {
        rowToEdit = null;
        modalEdit.classList.remove('active');
        formEdit.reset();
    }
});

renderServicesFromStorage();