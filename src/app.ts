// Получаем элементы DOM
const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const colorPicker = document.getElementById('colorPicker') as HTMLInputElement;
const colorSwatches = document.querySelectorAll('.color-swatch');
const brushSize = document.getElementById('brushSize') as HTMLInputElement;
const brushSizeValue = document.getElementById('brushSizeValue') as HTMLSpanElement;
const newBtn = document.getElementById('newBtn') as HTMLButtonElement;
const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
const fileNameInput = document.getElementById('fileName') as HTMLInputElement;
const paitingPriceInput = document.getElementById('paitingPrice') as HTMLInputElement;
const deleteAllBtn = document.getElementById('deleteAllBtn') as HTMLButtonElement;
const gallery = document.getElementById('gallery') as HTMLDivElement;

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
function draw(e: MouseEvent) {
    if (!isDrawing) return; // если не в режиме рисования, выходим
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
        currentColor = (swatch as HTMLElement).dataset.color!;
        document.querySelector('.color-swatch.active')?.classList.remove('active');
        swatch.classList.add('active');
    });
});

colorPicker.addEventListener('input', (e) => {
    currentColor = (e.target as HTMLInputElement).value;
});

// Обработчик для размера кисти
brushSize.addEventListener('input', (e) => {
    brushSizeValue.textContent = (e.target as HTMLInputElement).value;
})

// Функция для сохранения рисунка
async function saveDrawing() {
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
    const response = await fetch('/save', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ image, fileName: fullName })
    });
    const data = await response.json();
    console.log(data.message);
    loadGallery(); // перезагружаем галерею
}

saveBtn.addEventListener('click', saveDrawing);

// Функция для удаления рисунка
async function deleteDrawing(filename: string) {
    const response = await fetch(`/images/${filename}`, {
        method: 'DELETE'
    });
    const data = await response.json();
    console.log(data.message);
    loadGallery(); // перезагружаем галерею
}

deleteAllBtn.addEventListener('click', deleteAllDrawings);

// Функция для удаления всех рисунков
async function deleteAllDrawings() {
    const response = await fetch('/images', {
        method: 'DELETE'
    });
    const data = await response.json();
    console.log(data.message);
    loadGallery(); // перезагружаем галерею
}

async function loadGallery() {
    const response = await fetch('/images');
    const images = await response.json();
    gallery.innerHTML = ''; // очищаем галерею

    images.forEach((image: string) => {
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
}

// Загружаем галерею при загрузке страницы
loadGallery();