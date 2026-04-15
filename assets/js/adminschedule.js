const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser || currentUser.role !== "admin") {
    alert("Bạn không có quyền truy cập trang này!");
    window.location.href = "../auth/login.html";
}

const ROWS_PER_PAGE = 8;
const CHART_COLORS = [
    '#b3aaff', '#a8d8b9', '#c9b8e8', '#f7c6d0',
    '#ffe0a0', '#a8d4f5', '#f5c6a8', '#c6f5e8'
];
 

let schedules = [];
let services = [];
let filteredData = [];
let currentPage = 1;
let editingId = null;
let deletingId = null;
let chartInstance = null;
 

function loadData() {
    schedules = JSON.parse(localStorage.getItem('schedules') || '[]');

    const savedServices = JSON.parse(localStorage.getItem('services') || '[]');
    if (savedServices.length > 0) {
        services = savedServices.map(s => {
            if (typeof s === 'string') return s;
            return s.course || s.name || '';
        }).filter(Boolean);
    } else {
        const fromData = [...new Set(schedules.map(s => s.course).filter(Boolean))];
        services = fromData.length > 0 ? fromData : ['Gym', 'Yoga', 'Zumba'];
    }

    services = [...new Set(services)];
}
 

function renderStats() {
    const grid = document.getElementById('stats-grid');
    const total = schedules.length;
    const counts = {};
    services.forEach(s => counts[s] = 0);
    schedules.forEach(s => {
        if (counts[s.course] !== undefined) counts[s.course]++;
        else counts[s.course] = (counts[s.course] || 0) + 1;
    });
 
    let html = `
        <div class="stat-card">
            <div class="stat-label">Tổng số lịch tập</div>
            <div class="stat-value">${total}</div>
        </div>
    `;
    services.forEach(s => {
        html += `
            <div class="stat-card">
                <div class="stat-label">Tổng số lịch ${s}</div>
                <div class="stat-value">${counts[s] || 0}</div>
            </div>
        `;
    });
    grid.innerHTML = html;
}
 

function renderChart() {
    const counts = {};
    services.forEach(s => counts[s] = 0);
    schedules.forEach(s => {
        if (counts[s.course] !== undefined) counts[s.course]++;
        else counts[s.course] = (counts[s.course] || 0) + 1;
    });
 
    const labels = services;
    const data = services.map(s => counts[s] || 0);
    const colors = services.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]);
 
    if (chartInstance) chartInstance.destroy();
 
    const ctx = document.getElementById('scheduleChart').getContext('2d');
    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Số lịch tập',
                data,
                backgroundColor: colors,
                borderRadius: 8,
                borderSkipped: false,
                barPercentage: 0.5,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => ` ${ctx.parsed.y} lịch tập`
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 13 }, color: '#666' }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        font: { size: 12 },
                        color: '#999'
                    },
                    grid: { color: '#f0f0f0' }
                }
            }
        }
    });
}
 

function renderFilterOptions() {
    const sel = document.getElementById('filter-course');
    sel.innerHTML = '<option value="">Tất cả</option>';
    services.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        sel.appendChild(opt);
    });
 
  
    const editSel = document.getElementById('edit-course');
    editSel.innerHTML = '';
    services.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        editSel.appendChild(opt);
    });
}
 

function applyFilter() {
    const course = document.getElementById('filter-course').value;
    const email = document.getElementById('filter-email').value.trim().toLowerCase();
    const date = document.getElementById('filter-date').value;
 
    filteredData = schedules.filter(s => {
        const matchCourse = !course || s.course === course;
        const matchEmail = !email || (s.email || '').toLowerCase().includes(email);
        const matchDate = !date || s.date === date;
        return matchCourse && matchEmail && matchDate;
    });
 
    currentPage = 1;
    renderTable();
    renderPagination();
}
 

function getBadgeClass(course) {
    const map = { 'gym': 'badge-gym', 'yoga': 'badge-yoga', 'zumba': 'badge-zumba' };
    return map[(course || '').toLowerCase()] || 'badge-other';
}
 

function renderTable() {
    const tbody = document.getElementById('schedule-tbody');
    const start = (currentPage - 1) * ROWS_PER_PAGE;
    const pageData = filteredData.slice(start, start + ROWS_PER_PAGE);
 
    if (pageData.length === 0) {
        tbody.innerHTML = `<tr class="empty-row"><td colspan="6">Không có dữ liệu lịch tập</td></tr>`;
        return;
    }
 
    tbody.innerHTML = pageData.map(s => `
        <tr>
            <td><span class="badge-course ${getBadgeClass(s.course)}">${s.course || '—'}</span></td>
            <td>${s.date || '—'}</td>
            <td>${s.time || '—'}</td>
            <td>${s.name || '—'}</td>
            <td>${s.email || '—'}</td>
            <td>
                <button class="btn-edit-schedule" data-id="${s.id}">Sửa</button>
                <button class="btn-delete-schedule" data-id="${s.id}">Xóa</button>
            </td>
        </tr>
    `).join('');
 
  
    tbody.querySelectorAll('.btn-edit-schedule').forEach(btn => {
        btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });
    tbody.querySelectorAll('.btn-delete-schedule').forEach(btn => {
        btn.addEventListener('click', () => openDeleteModal(btn.dataset.id));
    });
}
 

function renderPagination() {
    const total = Math.ceil(filteredData.length / ROWS_PER_PAGE);
    const el = document.getElementById('pagination');
    if (total <= 1) { el.innerHTML = ''; return; }
 
    let html = '';
    for (let i = 1; i <= total; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    el.innerHTML = html;
 
    el.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentPage = parseInt(btn.dataset.page);
            renderTable();
            renderPagination();
        });
    });
}
 

function openEditModal(id) {
    const item = schedules.find(s => s.id === id);
    if (!item) return;
    editingId = id;
    document.getElementById('edit-course').value = item.course || '';
    document.getElementById('edit-date').value = item.date || '';
    document.getElementById('edit-time').value = item.time || '';
    document.getElementById('edit-name').value = item.name || '';
    document.getElementById('edit-email').value = item.email || '';
    document.getElementById('modal-edit').classList.add('active');
}
 
document.getElementById('edit-cancel').addEventListener('click', () => {
    document.getElementById('modal-edit').classList.remove('active');
    editingId = null;
});
document.getElementById('modal-edit').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-edit')) {
        document.getElementById('modal-edit').classList.remove('active');
        editingId = null;
    }
});
document.getElementById('edit-save').addEventListener('click', () => {
    if (!editingId) return;
    const idx = schedules.findIndex(s => s.id === editingId);
    if (idx === -1) return;
 
    schedules[idx].course = document.getElementById('edit-course').value;
    schedules[idx].date   = document.getElementById('edit-date').value;
    schedules[idx].time   = document.getElementById('edit-time').value;
    schedules[idx].name   = document.getElementById('edit-name').value;
    schedules[idx].email  = document.getElementById('edit-email').value;
 
    localStorage.setItem('schedules', JSON.stringify(schedules));
    document.getElementById('modal-edit').classList.remove('active');
    editingId = null;
    refresh();
});
 

function openDeleteModal(id) {
    deletingId = id;
    document.getElementById('modal-delete').classList.add('active');
}
 
document.getElementById('delete-cancel').addEventListener('click', () => {
    document.getElementById('modal-delete').classList.remove('active');
    deletingId = null;
});
document.getElementById('modal-delete').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-delete')) {
        document.getElementById('modal-delete').classList.remove('active');
        deletingId = null;
    }
});
document.getElementById('delete-confirm').addEventListener('click', () => {
    if (!deletingId) return;
    schedules = schedules.filter(s => s.id !== deletingId);
    localStorage.setItem('schedules', JSON.stringify(schedules));
    document.getElementById('modal-delete').classList.remove('active');
    deletingId = null;
    refresh();
});
 

document.getElementById('filter-course').addEventListener('change', applyFilter);
document.getElementById('filter-email').addEventListener('input', applyFilter);
document.getElementById('filter-date').addEventListener('change', applyFilter);
document.getElementById('btn-reset-filter').addEventListener('click', () => {
    document.getElementById('filter-course').value = '';
    document.getElementById('filter-email').value = '';
    document.getElementById('filter-date').value = '';
    applyFilter();
});
 

function refresh() {
    loadData();
    renderStats();
    renderChart();
    renderFilterOptions();
    applyFilter();
}
 
refresh();
 

window.addEventListener('storage', (e) => {
    if (e.key === 'schedules' || e.key === 'services') refresh();
});