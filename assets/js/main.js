const nameUser = document.querySelector("#name-user");
const btnCancel = document.querySelector(".btnCancel");
const anchorManage = document.querySelector("#anchorManage");

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || [];
if (!currentUser) {
   window.location.href = "/pages/auth/login.html";
}

function loginAccount () {
    if (currentUser.role === "user") {
        nameUser.classList.remove("hidden");
        nameUser.classList.add("user-primary");
        nameUser.textContent = `Xin chào, ${currentUser.name}`;
        btnCancel.textContent = "Đăng xuất";
    }else if (currentUser.role === "admin") {
        nameUser.classList.remove("hidden");
        anchorManage.classList.remove("hidden");
        nameUser.classList.add("user-primary");
        nameUser.textContent = `Xin chào, ${currentUser.name}`;
        btnCancel.textContent = "Đăng xuất";

    }
}
btnCancel.addEventListener("click" , () => {
    localStorage.removeItem("currentUser");
})
loginAccount();





