const URL = "https://teachablemachine.withgoogle.com/models/HE_KySAT3/";

let model, webcam, labelContainer, maxPredictions;
let isRunning = false;
let tayNguoiChoi = "Luot_Cho";

const tenHienThi = {
    "Keo": "Kéo",
    "Bua": "Búa",
    "Bao": "Bao",
    "Luot_Cho": "Lượt Chờ"
};

async function init() {
    if (isRunning) return;

    if (!model) {
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";
        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();
    }

    webcam = new tmImage.Webcam(320, 320, true);
    await webcam.setup();
    await webcam.play();

    const webcamBox = document.getElementById("webcam-container");
    webcamBox.innerHTML = "";
    webcamBox.appendChild(webcam.canvas);
    labelContainer = document.getElementById("label-container");

    isRunning = true;
    window.requestAnimationFrame(loop);
    mayChonTruoc();
}

async function loop() {
    if (!isRunning) return;
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const prediction = await model.predict(webcam.canvas);
    if (!isRunning) return;

    let best = prediction[0];
    for (let i = 1; i < maxPredictions; i++) {
        if (prediction[i].probability > best.probability) {
            best = prediction[i];
        }
    }

    tayNguoiChoi = best.className;
    const ketQua = tenHienThi[best.className] || best.className;
    labelContainer.textContent = ketQua;
}

function stopCam() {
    isRunning = false;
    tayNguoiChoi = "Luot_Cho";
    localStorage.removeItem("aiMove");

    if (webcam) {
        webcam.stop();
    }

    document.getElementById("webcam-container").innerHTML = "";
    document.getElementById("label-container").textContent = "";
    document.getElementById("thong-bao").textContent = "Chưa bắt đầu ván nào.";
}

function mayChonTruoc() {
    const thongBao = document.getElementById("thong-bao");

    if (!isRunning) {
        thongBao.textContent = "Hãy bấm 'Bắt đầu game' để bật camera trước nhé!";
        return;
    }

    const luaChon = ["Keo", "Bua", "Bao"];
    const soNgauNhien = Math.floor(Math.random() * 3);
    const aiMove = luaChon[soNgauNhien];

    localStorage.setItem("aiMove", aiMove);
}

function chupVaSoSanh() {
    const thongBao = document.getElementById("thong-bao");
    const aiMove = localStorage.getItem("aiMove");

    if (!aiMove) {
        thongBao.textContent = "Hãy bấm 'Bắt đầu game' để bật camera trước nhé!";
        return;
    }

    const playerMove = tayNguoiChoi;
    if (playerMove === "Luot_Cho") {
        thongBao.textContent = "Chưa thấy tay bạn! Hãy giơ Kéo, Búa hoặc Bao rồi bấm Chụp lại.";
        return;
    }

    let ketQuaVan = "";
    if (playerMove === aiMove) {
        ketQuaVan = "HÒA!";
    } else if (
        (playerMove === "Keo" && aiMove === "Bao") ||
        (playerMove === "Bua" && aiMove === "Keo") ||
        (playerMove === "Bao" && aiMove === "Bua")
    ) {
        ketQuaVan = "BẠN THẮNG!";
    } else {
        ketQuaVan = "AI THẮNG!";
    }

    thongBao.textContent =
        "Bạn ra: " + tenHienThi[playerMove] +
        " | AI ra: " + tenHienThi[aiMove] +
        " => " + ketQuaVan;

    mayChonTruoc();
}