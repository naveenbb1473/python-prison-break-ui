const commonWords = ["password", "admin", "user", "tamila", "qwerty", "123", "abc"];
const MAX_USERS = 15;

function checkPasswordStrength(password) {
    let score = 0;

    if (password.length >= 8) score += 20;
    if (password.length >= 12) score += 15;
    if (password.length >= 16) score += 15;

    if (/[A-Z]/.test(password)) score += 10;
    if (/[a-z]/.test(password)) score += 10;
    if (/[0-9]/.test(password)) score += 10;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 10;

    let lowerPass = password.toLowerCase();

    for (let word of commonWords) {
        if (lowerPass.includes(word)) {
            score -= 30;
        }
    }

    if (/(.)\1\1/.test(password)) {
        score -= 10;
    }

    for (let seq of ["123", "abc", "qwerty"]) {
        if (lowerPass.includes(seq)) {
            score -= 20;
        }
    }

    score = Math.max(0, Math.min(score, 100));

    let strength = "";
    if (score >= 80) strength = "Strong 💪";
    else if (score >= 50) strength = "Moderate ⚠️";
    else strength = "Weak ❌";

    return { score, strength };
}

function generateStrongPassword(length = 12) {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const digits = "0123456789";
    const special = "!@#$%^&*";
    const allChars = uppercase + lowercase + digits + special;
    
    let password = "";
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += digits[Math.floor(Math.random() * digits.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    for (let i = 0; i < length - 4; i++) {
        password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    password = password.split('').sort(() => 0.5 - Math.random()).join('');
    
    return password;
}

// Data persistence with LocalStorage
function getUsers() {
    return JSON.parse(localStorage.getItem("prison_users") || "{}");
}
function setUsers(users) {
    localStorage.setItem("prison_users", JSON.stringify(users));
}

// Global functions attached to window for HTML inline handlers
window.logout = function() {
    document.getElementById("login-view").checked = true;
    document.getElementById("login-form").reset();
    document.getElementById("register-form").reset();
    document.getElementById("check-pwd").value = "";
    document.getElementById("results-section").style.display = "none";
    window.clearMessages();
};

window.clearMessages = function() {
    const loginMsg = document.getElementById("login-msg");
    const regMsg = document.getElementById("reg-msg");
    if(loginMsg) loginMsg.innerText = "";
    if(regMsg) regMsg.innerText = "";
};

window.removeUser = function(username) {
    const users = getUsers();
    if(users[username]) {
        delete users[username];
        setUsers(users);
        renderAdminDashboard();
    }
};

function renderAdminDashboard() {
    const users = getUsers();
    const userList = document.getElementById("user-list");
    const userCount = document.getElementById("user-count");
    
    userList.innerHTML = "";
    let count = 0;
    
    for (const [username, pwd] of Object.entries(users)) {
        count++;
        const li = document.createElement("li");
        li.className = "user-item";
        
        // Slightly masked password
        const maskedPwd = pwd.length > 2 ? pwd.substring(0,2) + "***" : "***";
        
        li.innerHTML = `
            <div>
                <span class="user-name">${username}</span><br>
                <span class="user-pwd">pwd: ${maskedPwd}</span>
            </div>
            <button class="remove-btn" onclick="removeUser('${username}')">Remove</button>
        `;
        userList.appendChild(li);
    }
    
    userCount.innerText = count;
}

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    
    const loginUser = document.getElementById("login-username");
    const loginPass = document.getElementById("login-password");
    const regUser = document.getElementById("reg-username");
    const regPass = document.getElementById("reg-password");
    
    const loginMsg = document.getElementById("login-msg");
    const regMsg = document.getElementById("reg-msg");
    const currentUsername = document.getElementById("current-username");

    // Handle Registration
    registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = regUser.value.trim();
        const password = regPass.value.trim();

        if (username.toLowerCase() === "admin") {
            regMsg.className = "msg-text msg-error";
            regMsg.innerText = "Cannot register 'admin'. Reserved username.";
            return;
        }

        const users = getUsers();
        if (users[username]) {
            regMsg.className = "msg-text msg-error";
            regMsg.innerText = "Username already exists!";
        } else if (Object.keys(users).length >= MAX_USERS) {
            regMsg.className = "msg-text msg-error";
            regMsg.innerText = "Maximum 15 users allowed!";
        } else {
            users[username] = password;
            setUsers(users);
            regMsg.className = "msg-text msg-success";
            regMsg.innerText = "Registration Successful! You can login now.";
            registerForm.reset();
        }
    });

    // Handle Login
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = loginUser.value.trim();
        const password = loginPass.value.trim();

        // Admin built-in authentication
        if (username === "admin" && password === "admin") {
            document.getElementById("admin-view").checked = true;
            renderAdminDashboard();
            loginMsg.innerText = "";
            return;
        }

        const users = getUsers();
        if (users[username] && users[username] === password) {
            document.getElementById("checker-view").checked = true;
            currentUsername.innerText = username;
            loginMsg.innerText = "";
        } else {
            loginMsg.className = "msg-text msg-error";
            loginMsg.innerText = "Invalid Credentials!";
        }
    });

    // Password Checker logic
    const analyzeBtn = document.getElementById("analyze-btn");
    const checkPwd = document.getElementById("check-pwd");
    const resultsSection = document.getElementById("results-section");
    const meterFill = document.getElementById("meter-fill");
    const scoreText = document.getElementById("score-text");
    const alertBox = document.getElementById("alert-box");
    const suggestionsBox = document.getElementById("suggestions-box");
    const passwordSuggestions = document.getElementById("password-suggestions");

    checkPwd.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            analyzeBtn.click();
        }
    });

    analyzeBtn.addEventListener("click", () => {
        const pwd = checkPwd.value;
        if (!pwd) return;

        const { score, strength } = checkPasswordStrength(pwd);

        resultsSection.style.display = "block";
        scoreText.innerText = `Strength: ${strength} | Score: ${score}%`;
        
        meterFill.className = "meter-fill";
        alertBox.className = "alert-box";
        
        meterFill.style.width = `${score}%`;

        if (score >= 80) {
            meterFill.style.background = "linear-gradient(to right, #11998e, #38ef7d)";
            alertBox.classList.add("green-alert");
            alertBox.innerText = "✅ Your password is strong!";
            suggestionsBox.style.display = "none";
        } else {
            if (score >= 50) {
                meterFill.style.background = "linear-gradient(to right, #f2c94c, #f2994a)";
            } else {
                meterFill.style.background = "linear-gradient(to right, #ff416c, #ff4b2b)";
            }
            alertBox.classList.add("weak-alert");
            alertBox.innerText = "⚠️ Your password is weak or moderate. Please create a strong password!";
            suggestionsBox.style.display = "block";
            
            passwordSuggestions.innerHTML = "";
            for (let i = 0; i < 3; i++) {
                const sugg = document.createElement("div");
                sugg.className = "suggestion-box";
                const pwdText = generateStrongPassword();
                sugg.innerText = pwdText;
                
                sugg.addEventListener("click", () => {
                    navigator.clipboard.writeText(pwdText).then(() => {
                        const originalColor = sugg.style.color;
                        sugg.innerText = "✓ Copied!";
                        sugg.style.color = "#38ef7d";
                        setTimeout(() => {
                            sugg.innerText = pwdText;
                            sugg.style.color = originalColor;
                        }, 1000);
                    });
                });
                
                passwordSuggestions.appendChild(sugg);
            }
        }
    });
});
