"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
// Получаем элементы DOM
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const colorPicker = document.getElementById('colorPicker');
const colorSwatches = document.querySelectorAll('.color-swatch');
const brushSize = document.getElementById('brushSize');
const brushSizeValue = document.getElementById('brushSizeValue');
const newBtn = document.getElementById('newBtn');
const saveBtn = document.getElementById('saveBtn');
const fileNameInput = document.getElementById('fileName');
const paitingPriceInput = document.getElementById('paitingPrice');
const deleteAllBtn = document.getElementById('deleteAllBtn');
const gallery = document.getElementById('gallery');
// Устанавливаем начальные значения
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentColor = '#000000';
// Функция для очистки холста
function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}
// Функция для рисования
function draw(e) {
    if (!isDrawing)
        return; // если не в режиме рисования, выходим
    ctx.lineWidth = parseInt(brushSize.value, 10);
    ctx.lineCap = 'round';
    ctx.strokeStyle = currentColor; // устанавливаем цвет линии
    ctx.beginPath();
    ctx.moveTo(lastX, lastY); // начинаем с последней позиции
    ctx.lineTo(e.offsetX, e.offsetY); // рисуем линию до текущей позиции
    ctx.stroke();
    [lastX, lastY] = [e.offsetX, e.offsetY]; // обновляем последнюю позицию
}
// Обработчики событиый мыши
canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    [lastX, lastY] = [e.offsetX, e.offsetY];
});
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', () => isDrawing = false);
canvas.addEventListener('mouseout', () => isDrawing = false);
// Обработчики для кнопки "New"
newBtn.addEventListener('click', clearCanvas);
// Обработчики для палитры цветов
colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
        var _a;
        currentColor = swatch.dataset.color;
        (_a = document.querySelector('.color-swatch.active')) === null || _a === void 0 ? void 0 : _a.classList.remove('active');
        swatch.classList.add('active');
    });
});
colorPicker.addEventListener('input', (e) => {
    currentColor = e.target.value;
});
// Обработчик для размера кисти
brushSize.addEventListener('input', (e) => {
    brushSizeValue.textContent = e.target.value;
});
// Функция для сохранения рисунка
function saveDrawing() {
    return __awaiter(this, void 0, void 0, function* () {
        const fileName = fileNameInput.value.trim();
        const paitingPrice = paitingPriceInput.value.trim();
        if (!fileName) {
            alert('Please enter a file name before saving!');
            return;
        }
        if (!paitingPrice) {
            alert('Please enter a painting price before saving!');
            return;
        }
        const safeName = fileName.replace(/[^a-z0-9_\-]/gi, '_');
        const safePrice = paitingPrice.replace(/[^0-9.]/g, '');
        const encodedPrice = safePrice.replace('.', '-');
        const fullName = `${safeName}_${encodedPrice}`;
        const image = canvas.toDataURL('image/png');
        const response = yield fetch('/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ image, fileName: fullName })
        });
        const data = yield response.json();
        console.log(data.message);
        loadGallery(); // перезагружаем галерею
    });
}
saveBtn.addEventListener('click', saveDrawing);
// Функция для удаления рисунка
function deleteDrawing(filename) {
    return __awaiter(this, void 0, void 0, function* () {
        const response = yield fetch(`/images/${filename}`, {
            method: 'DELETE'
        });
        const data = yield response.json();
        console.log(data.message);
        loadGallery(); // перезагружаем галерею
    });
}
deleteAllBtn.addEventListener('click', deleteAllDrawings);
// Функция для удаления всех рисунков
function deleteAllDrawings() {
    return __awaiter(this, void 0, void 0, function* () {
        const response = yield fetch('/images', {
            method: 'DELETE'
        });
        const data = yield response.json();
        console.log(data.message);
        loadGallery(); // перезагружаем галерею
    });
}
function loadGallery() {
    return __awaiter(this, void 0, void 0, function* () {
        const response = yield fetch('/images');
        const images = yield response.json();
        gallery.innerHTML = ''; // очищаем галерею
        images.forEach((image) => {
            const imgContainer = document.createElement('div');
            imgContainer.className = 'gallery-item';
            const imgElement = document.createElement('img');
            imgElement.src = `img/${image}`;
            const nameWithoutExt = image.replace(/\.[^/.]+$/, '');
            const parts = nameWithoutExt.split('_');
            const name = parts.slice(0, -1).join('_') || 'Untitled';
            const priceRaw = parts.length > 1 ? parts[parts.length - 1] : '';
            const price = priceRaw.replace('-', '.');
            const caption = document.createElement('div');
            caption.className = 'image-caption';
            caption.innerHTML = `<strong>${name}</strong><br>💲${price}`;
            caption.style.textAlign = 'center';
            caption.style.fontWeight = 'bold';
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
            deleteBtn.addEventListener('click', () => deleteDrawing(image));
            imgContainer.appendChild(imgElement);
            imgContainer.appendChild(caption);
            imgContainer.appendChild(deleteBtn);
            gallery.appendChild(imgContainer);
        });
    });
}
// Загружаем галерею при загрузке страницы
loadGallery();
// Export functions for testing
window.clearCanvas = clearCanvas;
window.draw = draw;
window.saveDrawing = saveDrawing;
window.deleteDrawing = deleteDrawing;
window.deleteAllDrawings = deleteAllDrawings;
window.loadGallery = loadGallery;
