const openButton = document.getElementById("openButton");
const carebox = document.getElementById("carebox");
openButton.addEventListener("click", function(){carebox.classList.remove("hidden")});
const MusicButton = document.getElementById("MusicButton");
const RecordButton= document.getElementById("RecordButton");
const DrawButton= document.getElementById("DrawButton");
const MessageButton= document.getElementById("MessageButton");
MessageButton.addEventListener("click", function(){const messageBox = document.getElementById("messageBox"); messageBox.classList.remove("hidden")});
const MusicBox = document.getElementById("MusicBox");
MusicButton.addEventListener("click", function(){MusicBox.classList.remove("hidden")});
const musicInput = document.getElementById("musicInput");
const addMusicButton = document.getElementById("addMusicButton");
const musicResult = document.getElementById("musicResult");
addMusicButton.addEventListener("click", function(){musicLink = musicInput.value.trim();
    if (musicLink === "") {alert("Bạn chưa nhập link nhạc!"); return;}
    musicResult.innerHTML = `
    <p>Bài hát bạn muốn gửi:</p>
    <a href="${musicLink}" target="_blank">
    Mở bài hát</a>
    <button id="removeMusicButton">Xóa bài</button>
     `;
const removeMusicButton = document.getElementById("removeMusicButton");
removeMusicButton.addEventListener("click", function(){musicResult.innerHTML=""; musicInput.value="";});
})
const drawingSection = document.getElementById("drawingSection");
const drawingCanvas = document.getElementById("drawingCanvas");
const brushColor = document.getElementById("brushColor");
const brushSize = document.getElementById("brushSize");
const clearDrawingButton = document.getElementById("clearDrawingButton");
const saveDrawingButton = document.getElementById("saveDrawingButton");
saveDrawingButton.addEventListener("click", function() {
    drawingCanvas.toBlob(function(blob) {
        if (!blob) {
            drawingStatus.textContent = "Không thể lưu tranh!";
            return;
        }
        drawingBlob = blob;
        const downloadLink = document.createElement("a");
        downloadLink.download = "digital-carebox.png";
        downloadLink.href = URL.createObjectURL(blob);
        downloadLink.click();
        drawingStatus.textContent = "Đã lưu tranh!";
    }, "image/png");
});
const drawingStatus = document.getElementById("drawingStatus");
DrawButton.addEventListener("click", function() {
    drawingSection.classList.remove("hidden");
});
const context = drawingCanvas.getContext("2d");
let isDrawing = false;
context.lineCap = "round";
context.lineJoin = "round";

function getCanvasPosition(event) {
    const bounds = drawingCanvas.getBoundingClientRect();
    return {
        x: (event.clientX - bounds.left) * drawingCanvas.width / bounds.width,
        y: (event.clientY - bounds.top) * drawingCanvas.height / bounds.height
    };
}

drawingCanvas.addEventListener("pointerdown", function(event) {
    isDrawing = true;
    drawingCanvas.setPointerCapture(event.pointerId);
    const position = getCanvasPosition(event);
    context.beginPath();
    context.moveTo(position.x, position.y);
    context.strokeStyle = brushColor.value;
    context.lineWidth = brushSize.value;
});

drawingCanvas.addEventListener("pointermove", function(event) {
    if (!isDrawing) return;
    const position = getCanvasPosition(event);
    context.lineTo(position.x, position.y);
    context.stroke();
});

function stopDrawing() {
    isDrawing = false;
    context.closePath();
}

drawingCanvas.addEventListener("pointerup", stopDrawing);
drawingCanvas.addEventListener("pointercancel", stopDrawing);

clearDrawingButton.addEventListener("click", function() {
    context.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    drawingStatus.textContent = "Đã xóa tranh.";
});

const recordingSection = document.getElementById("recordingSection");

RecordButton.addEventListener("click", function() {
    recordingSection.classList.remove("hidden");
});

const startRecordButton = document.getElementById("startRecordButton");
const stopRecordButton = document.getElementById("stopRecordButton");

const audioPlayback = document.getElementById("audioPlayback");
const downloadAudioButton = document.getElementById("downloadAudioButton");
const recordingStatus = document.getElementById("recordingStatus");

let mediaRecorder;
let audioChunks = [];
let recordingStream;
let audioObjectUrl;
let musicLink = "";
let drawingBlob = null;
let recordingBlob = null;

startRecordButton.addEventListener("click", async function() {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
        recordingStatus.textContent = "Trình duyệt không hỗ trợ microphone hoặc trang cần chạy trên HTTPS hay localhost.";
        return;
    }

    if (typeof MediaRecorder === "undefined") {
        recordingStatus.textContent = "Trình duyệt này không hỗ trợ ghi âm.";
        return;
    }

    startRecordButton.disabled = true;
    recordingStatus.textContent = "Đang chờ quyền truy cập microphone...";

    try {
        recordingStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });
        audioChunks = [];

        mediaRecorder = new MediaRecorder(recordingStream);
        mediaRecorder.addEventListener("dataavailable", function(event) {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        });
        mediaRecorder.addEventListener("stop", function() {
            recordingStream.getTracks().forEach(track => track.stop());
            recordingStream = null;
            startRecordButton.disabled = false;
            stopRecordButton.disabled = true;

            const audioBlob = new Blob(audioChunks, {
                type: mediaRecorder.mimeType || (audioChunks.length > 0 ? audioChunks[0].type : "")
            });

            if (audioBlob.size === 0) {
                recordingStatus.textContent = "Không có âm thanh nào được ghi lại. Hãy thử ghi âm lại.";
                return;
            }
            recordingBlob = audioBlob;

            if (audioObjectUrl) {
                URL.revokeObjectURL(audioObjectUrl);
            }
            audioObjectUrl = URL.createObjectURL(audioBlob);
            audioPlayback.src = audioObjectUrl;
            downloadAudioButton.disabled = false;

            recordingStatus.textContent = "Đã ghi âm xong! Bạn có thể nghe lại hoặc lưu file.";
        });

        mediaRecorder.start();
        stopRecordButton.disabled = false;
        recordingStatus.textContent = "Đang ghi âm...";
    } catch (error) {
        if (recordingStream) {
            recordingStream.getTracks().forEach(track => track.stop());
            recordingStream = null;
        }
        startRecordButton.disabled = false;
        stopRecordButton.disabled = true;

        if (error.name === "NotAllowedError" || error.name === "SecurityError") {
            recordingStatus.textContent = "Quyền truy cập microphone bị từ chối. Hãy cấp quyền rồi thử lại.";
        } else if (error.name === "NotFoundError") {
            recordingStatus.textContent = "Không tìm thấy microphone trên thiết bị.";
        } else {
            recordingStatus.textContent = "Không thể bắt đầu ghi âm: " + error.message;
        }
    }
});

stopRecordButton.addEventListener("click", function() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
        stopRecordButton.disabled = true;
        recordingStatus.textContent = "Đang hoàn tất bản ghi...";
    }
});

downloadAudioButton.addEventListener("click", function() {
    if (!audioObjectUrl) return;
    const fileExtension = mediaRecorder.mimeType.includes("mp4") ? "m4a" : "webm";
    const downloadLink = document.createElement("a");
    downloadLink.href = audioObjectUrl;
    downloadLink.download = "digital-carebox-recording." + fileExtension;
    downloadLink.click();
});
const messageInput = document.getElementById("messageInput");
const finishCareboxButton = document.getElementById("finishCareboxButton");
const finishStatus = document.getElementById("finishStatus");

finishCareboxButton.addEventListener("click", async function() {
    finishStatus.textContent = "Đang đóng gói Carebox...";
    finishCareboxButton.disabled = true;

    try {
        const drawingData = drawingCanvas.toDataURL("image/png");
        const drawingFile = await fetch(drawingData).then(response => response.blob());
        const formData = new FormData();
        formData.append("music", musicInput.value);
        formData.append("message", messageInput.value);
        formData.append("drawing", drawingFile, "drawing.png");
        if (recordingBlob && recordingBlob.size > 0) {
            formData.append("recording", recordingBlob, "recording.webm");
        }
        const response = await fetch(
            "https://crvuurwgzyvxwtprholi.supabase.co/functions/v1/create-carebox",
            {
                method: "POST",
                headers: {
                    "apikey": "sb_publishable_j55DEvaMWcnnWmPZoq8hSA_8prBqQYa",
                    "Authorization": "Bearer sb_publishable_j55DEvaMWcnnWmPZoq8hSA_8prBqQYa"
                },
                body: formData
            }
        );
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Không thể tạo Carebox");
        }
        const shareLink =
    window.location.origin +
    "/digital-carebox/view.html?id=" +
    encodeURIComponent(result.public_id);
        finishStatus.textContent = "Carebox đã được đóng gói thành công!";
        finishStatus.innerHTML = `
            <p>🎁 Món quà của bạn đã sẵn sàng!</p>
            <a href="${shareLink}" target="_blank">${shareLink}</a>
            <button id="copyCareboxLink">Sao chép đường link</button>
        `;
        document.getElementById("copyCareboxLink")
            .addEventListener("click", async function() {
                await navigator.clipboard.writeText(shareLink);
                this.textContent = "Đã sao chép!";
            });
    } catch (error) {
        console.error("Carebox error:", error);
        finishStatus.textContent = "Có lỗi: " + error.message;
    } finally {
        finishCareboxButton.disabled = false;
    }
});
