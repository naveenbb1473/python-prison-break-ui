import tkinter as tk
from tkinter import messagebox
import re
import random
import string

# ---------------- USER STORAGE ----------------
users = {}
MAX_USERS = 15

# ---------------- PASSWORD CHECK LOGIC ----------------
common_words = ["password", "admin", "user", "tamila", "qwerty", "123", "abc"]

def check_password_strength(password):
    score = 0

    if len(password) >= 8:
        score += 20
    if len(password) >= 12:
        score += 15
    if len(password) >= 16:
        score += 15

    if re.search(r"[A-Z]", password):
        score += 10
    if re.search(r"[a-z]", password):
        score += 10
    if re.search(r"[0-9]", password):
        score += 10
    if re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        score += 10

    lower_pass = password.lower()

    for word in common_words:
        if word in lower_pass:
            score -= 30

    if re.search(r"(.)\1\1", password):
        score -= 10

    for seq in ["123", "abc", "qwerty"]:
        if seq in lower_pass:
            score -= 20

    score = max(0, min(score, 100))

    if score >= 80:
        strength = "Strong 💪"
    elif score >= 50:
        strength = "Moderate ⚠️"
    else:
        strength = "Weak ❌"

    return score, strength


# ---------------- REGISTER ----------------
def register():
    username = reg_username.get()
    password = reg_password.get()

    if username in users:
        messagebox.showerror("Error", "Username already exists!")
    elif len(users) >= MAX_USERS:
        messagebox.showerror("Error", "Maximum 15 users allowed!")
    elif username == "" or password == "":
        messagebox.showerror("Error", "Fields cannot be empty!")
    else:
        users[username] = password
        messagebox.showinfo("Success", "Registration Successful!")
        reg_username.delete(0, tk.END)
        reg_password.delete(0, tk.END)


# ---------------- LOGIN ----------------
def login():
    username = entry_username.get()
    password = entry_password.get()

    if username in users and users[username] == password:
        messagebox.showinfo("Python Prison Break", "Login Successful!")
        open_password_checker()
    else:
        messagebox.showerror("Python Prison Break", "Invalid Credentials")


# ---------------- PASSWORD CHECKER WINDOW ----------------
def open_password_checker():
    checker_window = tk.Toplevel(root)
    checker_window.title("Password Strength Checker")
    checker_window.geometry("350x380")

    tk.Label(checker_window, text="Check Your Password Strength",
             font=("Arial", 12, "bold")).pack(pady=10)

    entry_pwd = tk.Entry(checker_window, show="*")
    entry_pwd.pack(pady=5)

    result_label = tk.Label(checker_window, text="", font=("Arial", 11))
    result_label.pack(pady=10)

    # 🔴 Alert label
    message_label = tk.Label(checker_window, text="", font=("Arial", 10, "bold"))
    message_label.pack(pady=5)

    # 🔐 Suggestion label
    suggestion_label = tk.Label(checker_window, text="", font=("Arial", 9))
    suggestion_label.pack(pady=5)

    # 🔐 Strong password generator
    def generate_strong_password(length=12):
        upper = random.choice(string.ascii_uppercase)
        lower = random.choice(string.ascii_lowercase)
        digit = random.choice(string.digits)
        special = random.choice("!@#$%^&*")

        others = ''.join(random.choice(
            string.ascii_letters + string.digits + "!@#$%^&*"
        ) for _ in range(length - 4))

        password = upper + lower + digit + special + others
        password_list = list(password)
        random.shuffle(password_list)

        return ''.join(password_list)

    def evaluate():
        pwd = entry_pwd.get()
        score, strength = check_password_strength(pwd)

        result_label.config(text=f"Strength: {strength}\nScore: {score}%")

        if "Weak" in strength:
            message_label.config(
                text="⚠️ Your password is weak. Please create a strong password!",
                fg="red"
            )

            suggestions = "\n".join([generate_strong_password() for _ in range(3)])

            suggestion_label.config(
                text="Suggested Strong Passwords:\n" + suggestions,
                fg="blue"
            )

        else:
            message_label.config(
                text="✅ Your password is strong!",
                fg="green"
            )
            suggestion_label.config(text="")

    tk.Button(checker_window, text="Check Strength",
              command=evaluate).pack(pady=10)


# ---------------- MAIN WINDOW ----------------
root = tk.Tk()
root.title("User System")
root.geometry("350x350")

# -------- REGISTER --------
tk.Label(root, text="Register", font=("Arial", 14, "bold")).pack(pady=5)

tk.Label(root, text="Username").pack()
reg_username = tk.Entry(root)
reg_username.pack()

tk.Label(root, text="Password").pack()
reg_password = tk.Entry(root, show="*")
reg_password.pack()

tk.Button(root, text="Register", command=register).pack(pady=10)

# -------- LOGIN --------
tk.Label(root, text="Login (Python Prison Break)",
         font=("Arial", 14, "bold")).pack(pady=10)

tk.Label(root, text="Username").pack()
entry_username = tk.Entry(root)
entry_username.pack()

tk.Label(root, text="Password").pack()
entry_password = tk.Entry(root, show="*")
entry_password.pack()

tk.Button(root, text="Login", command=login).pack(pady=10)

root.mainloop()
