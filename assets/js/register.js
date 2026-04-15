const inputRegisterName = document.querySelector(".register-input-name");
const inputRegisterEmail = document.querySelector(".register-input-email");
const inputRegisterPassword = document.querySelector(".register-input-password");
const inputRegisterConfirmPassword = document.querySelector(".register-input-confirm-password");

const formRegister = document.querySelector("#form-register");

const errorName = document.querySelector("#error-name");
const errorEmail = document.querySelector("#error-email");
const errorPassword = document.querySelector("#error-password");
const errorConfirmPassword = document.querySelector("#error-cofirmpassword");

let registers = JSON.parse(localStorage.getItem("Register")) || [
    {
        name: "Admin",
        email: "admin@gmail.com",
        password: "admin123",
        role: "admin"
    }
];

localStorage.setItem("Register", JSON.stringify(registers));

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



function validateName() {
    const value = inputRegisterName.value.trim();
    if (value === "") {
        showError(inputRegisterName, errorName, "Tên không được để trống");
        return false;
    }
    showSuccess(inputRegisterName, errorName);
    return true;
}

function validateEmail() {
    const value = inputRegisterEmail.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (value === "") {
        showError(inputRegisterEmail, errorEmail, "Email không được để trống");
        return false;
    }

    if (!emailRegex.test(value)) {
        showError(inputRegisterEmail, errorEmail, "Email không đúng định dạng");
        return false;
    }

    let registers = JSON.parse(localStorage.getItem("Register")) || [];
    let emailExist = registers.some(user => user.email === value);

    if (emailExist) {
        showError(inputRegisterEmail, errorEmail, "Email đã tồn tại");
        return false;
    }

    showSuccess(inputRegisterEmail, errorEmail, "Email hợp lệ");
    return true;
}

function validatePassword() {
    const value = inputRegisterPassword.value.trim();
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

    if (value === "") {
        showError(inputRegisterPassword, errorPassword, "Mật khẩu không được để trống");
        return false;
    }

    if (!passwordRegex.test(value)) {
        showError(inputRegisterPassword, errorPassword, "Ít nhất 8 ký tự, có chữ và số");
        return false;
    }

    showSuccess(inputRegisterPassword, errorPassword);
    return true;
}

function validateConfirmPassword() {
    const password = inputRegisterPassword.value.trim();
    const confirm = inputRegisterConfirmPassword.value.trim();

    if (confirm === "") {
        showError(inputRegisterConfirmPassword, errorConfirmPassword, "Mật khẩu xác nhận không được để trống");
        return false;
    }

    if (password !== confirm) {
        showError(inputRegisterConfirmPassword, errorConfirmPassword, "Mật khẩu không trùng khớp");
        return false;
    }

    showSuccess(inputRegisterConfirmPassword, errorConfirmPassword);
    return true;
}


inputRegisterName.addEventListener("blur", validateName);
inputRegisterEmail.addEventListener("blur", validateEmail);
inputRegisterPassword.addEventListener("blur", validatePassword);
inputRegisterConfirmPassword.addEventListener("blur", validateConfirmPassword);


formRegister.addEventListener("submit", (e) => {
    e.preventDefault();

    const isName = validateName();
    const isEmail = validateEmail();
    const isPassword = validatePassword();
    const isConfirmPassword = validateConfirmPassword();

    if (!isName || !isEmail || !isPassword || !isConfirmPassword) {
        return;
    }

    let registers = JSON.parse(localStorage.getItem("Register")) || [];

    let newUser = {
        name: inputRegisterName.value.trim(),
        email: inputRegisterEmail.value.trim(),
        password: inputRegisterPassword.value.trim(),
        role: "user"
    };

    registers.push(newUser);
    localStorage.setItem("Register", JSON.stringify(registers));

    alert("Bạn đã đăng ký thành công");
    window.location.href = "login.html";
});