const questions = {
    anime: "Your School Name",
    superhero: "Your Favorite Superhero",
    cricketer: "Your Favorite Cricketer",
    lucky: "Your Lucky Number",
    nickname: "Your Childhood Nickname"
};

let currentUser = "";
let currentQuestion = "";

// STEP 1
function searchUser() {
    const user = document.getElementById("username").value.trim();
    const resetForm = document.getElementById("resetForm");
    const message = document.getElementById("resetMessage");

    currentUser = "";
    currentQuestion = "";
    resetForm.style.display = "none";
    message.style.display = "none";
    document.getElementById("answer").value = "";
    document.getElementById("question").style.display = "none";
    document.getElementById("answer").style.display = "none";
    document.getElementById("verifyBtn").style.display = "none";

    if (user === "") {
        alert("Enter username");
        return;
    }

    fetch("/get-question?username=" + encodeURIComponent(user))
        .then(res => res.text())
        .then(data => {
            const key = data.trim();

            if (key === "NOT_FOUND") {
                alert("User not found");
                return;
            }

            currentUser = user;
            currentQuestion = key;

            document.getElementById("question").style.display = "block";
            document.getElementById("answer").style.display = "block";
            document.getElementById("verifyBtn").style.display = "block";

            document.getElementById("question").value = questions[key] || key;
            message.textContent = "";
        })
        .catch(err => {
            console.error("Error searching user:", err);
            alert("Error communicating with server.");
        });
}

// STEP 2
function verifyAnswer() {
    if (document.getElementById("username").value.trim() !== currentUser) {
        document.getElementById("resetForm").style.display = "none";
        alert("Search for the username again before verifying the answer.");
        return;
    }

    const answer = document.getElementById("answer").value.trim();
    const message = document.getElementById("resetMessage");
    const verifyButton = document.getElementById("verifyBtn");
    const submittedUser = currentUser;
    const submittedAnswer = answer;

    if (answer === "") {
        alert("Enter answer");
        return;
    }

    verifyButton.disabled = true;
    message.style.display = "block";
    message.textContent = "Checking your answer...";

    fetch("/verify-security-answer", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: new URLSearchParams({ username: submittedUser, answer: submittedAnswer })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to verify the answer.");
            }
            return response.json();
        })
        .then(result => {
            const resetForm = document.getElementById("resetForm");

            if (currentUser !== submittedUser
                    || document.getElementById("username").value.trim() !== submittedUser
                    || document.getElementById("answer").value.trim() !== submittedAnswer) {
                return;
            }

            if (!result.verified) {
                resetForm.style.display = "none";
                message.textContent = "That answer is incorrect. Please try again.";
                return;
            }

            document.getElementById("hiddenUsername").value = submittedUser;
            document.getElementById("hiddenQ").value = currentQuestion;
            document.getElementById("hiddenAnswer").value = answer;
            resetForm.style.display = "block";
            message.textContent = "Answer verified. You can now choose a new password.";
        })
        .catch(err => {
            console.error("Error verifying security answer:", err);
            message.textContent = "Could not verify your answer. Please try again.";
        })
        .finally(() => {
            verifyButton.disabled = false;
        });
}

document.getElementById("username").addEventListener("input", () => {
    currentUser = "";
    currentQuestion = "";
    document.getElementById("question").style.display = "none";
    document.getElementById("answer").style.display = "none";
    document.getElementById("verifyBtn").style.display = "none";
    document.getElementById("resetForm").style.display = "none";
    document.getElementById("resetMessage").style.display = "none";
});

document.getElementById("answer").addEventListener("input", () => {
    document.getElementById("resetForm").style.display = "none";
    document.getElementById("resetMessage").style.display = "none";
});
