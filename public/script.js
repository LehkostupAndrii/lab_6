document.addEventListener("DOMContentLoaded", () => {
    
    // Перевірка та вивід системних даних
    const infoKey = "user_system_info";
    if (!localStorage.getItem(infoKey)) {
        localStorage.setItem(infoKey, navigator.userAgent);
    }
    const systemInfoBox = document.getElementById("system-info");
    if (systemInfoBox) {
        systemInfoBox.textContent = "Конфігурація клієнта: " + localStorage.getItem(infoKey);
    }

    // Динамічне отримання даних за варіантом
    const variantNumber = 15; 
    const commentsBox = document.getElementById("comments-box");

    fetch(`https://jsonplaceholder.typicode.com/posts/${variantNumber}/comments`)
        .then(res => res.json())
        .then(data => {
            commentsBox.innerHTML = "";
            data.slice(0, 2).forEach(item => {
                const node = document.createElement("div");
                node.style.borderBottom = "1px solid var(--border)";
                node.style.paddingBottom = "10px";
                node.style.marginBottom = "10px";
                node.innerHTML = `<strong>${item.name}</strong> <span style="color:var(--accent); font-size:12px;">${item.email}</span><p style="margin:5px 0 0 0;">${item.body}</p>`;
                commentsBox.appendChild(node);
            });
        })
        .catch(() => { commentsBox.textContent = "Не вдалося завантажити дані."; });

    // Модальне вікно
    const modal = document.getElementById("modal-overlay");
    const openBtn = document.getElementById("open-modal-btn");
    const closeBtn = document.getElementById("close-modal-btn");

    setTimeout(() => { if(modal) modal.classList.add("is-open"); }, 60000);
    if (openBtn) openBtn.addEventListener("click", () => modal.classList.add("is-open"));
    if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.remove("is-open"));

    // Обробка форми через свій сервер Express
    const form = document.getElementById("feedback-form");
    const statusMsg = document.getElementById("form-status");

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            statusMsg.textContent = "Відправка...";
            statusMsg.style.color = "var(--text-main)";

            const payload = {
                name: document.getElementById("form-name").value,
                email: document.getElementById("form-email").value,
                message: document.getElementById("form-message").value
            };

            fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    statusMsg.textContent = "Повідомлення успішно надіслано через Mailjet!";
                    statusMsg.style.color = "#10b981";
                    form.reset();
                } else {
                    statusMsg.textContent = "Помилка відправки: " + data.error;
                    statusMsg.style.color = "#ef4444";
                }
            })
            .catch(() => {
                statusMsg.textContent = "Помилка зв'язку з сервером.";
                statusMsg.style.color = "#ef4444";
            });
        });
    }

    // Ручна зміна теми
    const themeBtn = document.getElementById("theme-btn");
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark-theme");
        });
    }
});