const loginForm = document.querySelector("#form-login");
const emailInput = document.querySelector("#login-email");
const passwordInput = document.querySelector("#login-password");
const emailErrorText = document.querySelector("#error-email-login");
const passwordErrorText = document.querySelector("#error-password-login");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

function showError(inputElement, errorElement, message) {
    inputElement.classList.add("input-error");
    inputElement.classList.remove("input-success");
    errorElement.classList.remove("hidden");
    errorElement.textContent = message;
    errorElement.classList.add("error");
    errorElement.classList.remove("success");
}

function showSuccess(inputElement, errorElement, message = "Hợp lệ") {
    inputElement.classList.remove("input-error");
    inputElement.classList.add("input-success");
    errorElement.classList.remove("hidden");
    errorElement.textContent = message;
    errorElement.classList.add("success");
    errorElement.classList.remove("error");
}


function validateEmail() {
    const emailValue = emailInput.value.trim();

    if (emailValue === "") {
        showError(emailInput, emailErrorText, "Email không được để trống");
        return false;
    }

    if (!emailPattern.test(emailValue)) {
        showError(emailInput, emailErrorText, "Email không đúng định dạng");
        return false;
    }

    showSuccess(emailInput, emailErrorText, "Email hợp lệ");
    return true;
}

function validatePassword() {
    const passwordValue = passwordInput.value.trim();

    if (passwordValue === "") {
        showError(passwordInput, passwordErrorText, "Mật khẩu không được để trống");
        return false;
    }

    if (!passwordPattern.test(passwordValue)) {
        showError(passwordInput, passwordErrorText, "Ít nhất 8 ký tự, có chữ và số");
        return false;
    }

    showSuccess(passwordInput, passwordErrorText, "Mật khẩu hợp lệ");
    return true;
}


emailInput.addEventListener("blur", validateEmail);
passwordInput.addEventListener("blur", validatePassword);

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const isEmail = validateEmail();
    const isPassword = validatePassword();

    if (!isEmail || !isPassword) {
        return;
    }

    const emailValue = emailInput.value.trim();
    const passwordValue = passwordInput.value.trim();

    const registeredUsers = JSON.parse(localStorage.getItem("Register")) || [];
    const foundUser = registeredUsers.find(user => user.email === emailValue);

    if (!foundUser) {
        showError(emailInput, emailErrorText, "Email chưa được đăng ký");
        return;
    }

    if (foundUser.password !== passwordValue) {
        showError(passwordInput, passwordErrorText, "Sai mật khẩu");
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify(foundUser));
    alert("Đăng nhập thành công");

    if (foundUser.role === "admin") {
        window.location.href = "../admin/dashboard.html";
    } else {
        window.location.href = "../../index.html";
    }
});