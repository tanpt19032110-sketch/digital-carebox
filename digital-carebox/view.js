const urlParams = new URLSearchParams(window.location.search);
const careboxId = urlParams.get("id");
const SUPABASE_URL = "https://crvuurwgzyvxwtprholi.supabase.co";
const SUPABASE_KEY = "sb_publishable_j55DEvaMWcnnWmPZoq8hSA_8prBqQYa";
const loadingMessage = document.getElementById("loadingMessage");
const careboxContent = document.getElementById("careboxContent");
const messageContent = document.getElementById("messageContent");
const musicContent = document.getElementById("musicContent");
const drawingContent = document.getElementById("drawingContent");
const recordingContent = document.getElementById("recordingContent");
const errorMessage = document.getElementById("errorMessage");
async function loadCarebox() {
    try {
        if (!careboxId) {
            throw new Error("Đường link Carebox không hợp lệ!");
        }
        const response = await fetch(
    `${SUPABASE_URL}/functions/v1/get-carebox?id=${encodeURIComponent(careboxId)}`,
            {
                method: "GET",
                headers: {
                    "apikey": SUPABASE_KEY,
                    "Authorization": `Bearer ${SUPABASE_KEY}`
                }
            }
        );
        if (!response.ok) {
            throw new Error("Không thể tải dữ liệu từ Supabase!");
        }
        const data = await response.json();
        if (data.length === 0) {
            throw new Error("Không tìm thấy món quà này!");
        }
        const carebox = data[0];
        messageContent.textContent = carebox.message || "Không có lời nhắn.";
        if (carebox.music) {
            const musicLink = document.createElement("a");
            musicLink.href = carebox.music;
            musicLink.textContent = "Nghe bài hát 🎵";
            musicLink.target = "_blank";
            musicLink.rel = "noopener noreferrer";
            musicContent.appendChild(musicLink);
        } else {
            musicContent.textContent = "Không có bài hát.";
        }
        if (carebox.drawing_url) {
            const image = document.createElement("img");
            image.src = carebox.drawing_url;
            image.alt = "Bức tranh được gửi tặng";
            drawingContent.appendChild(image);
        } else {
            drawingContent.textContent = "Không có bức tranh.";
        }
        // Hiển thị bản ghi âm
        if (carebox.recording_url) {
            const audio = document.createElement("audio");
            audio.src = carebox.recording_url;
            audio.controls = true;
            recordingContent.appendChild(audio);
        } else {
            recordingContent.textContent = "Không có bản ghi âm.";
        }
        loadingMessage.classList.add("hidden");
        careboxContent.classList.remove("hidden");
    } catch (error) {
        loadingMessage.classList.add("hidden");
        errorMessage.textContent = error.message;
        console.error("Carebox loading error:", error);
    }
}
loadCarebox();
