// Получаем элементы DOM
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;
let colorPicker: HTMLInputElement;
let colorSwatches: NodeListOf<HTMLDivElement>;
let brushSize: HTMLInputElement;
let brushSizeValue: HTMLSpanElement;
let newBtn: HTMLButtonElement;
let saveBtn: HTMLButtonElement;
let fileNameInput: HTMLInputElement;
let paitingPriceInput: HTMLInputElement;
let deleteAllBtn: HTMLButtonElement;
let gallery: HTMLDivElement;

// Устанавливаем начальные значения
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentColor = '#000000';

export function init() {
    canvas = document.getElementById('canvas') as HTMLCanvasElement;
    ctx = canvas.getContext('2d')!;
    colorPicker = document.getElementById('colorPicker') as HTMLInputElement;
    colorSwatches = document.querySelectorAll('.color-swatch');
    brushSize = document.getElementById('brushSize') as HTMLInputElement;
    brushSizeValue = document.getElementById('brushSizeValue') as HTMLSpanElement;
    newBtn = document.getElementById('newBtn') as HTMLButtonElement;
    saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
    fileNameInput = document.getElementById('fileName') as HTMLInputElement;
    paitingPriceInput = document.getElementById('paitingPrice') as HTMLInputElement;
    deleteAllBtn = document.getElementById('deleteAllBtn') as HTMLButtonElement;
    gallery = document.getElementById('gallery') as HTMLDivElement;

    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        [lastX, lastY] = [e.offsetX, e.offsetY];
    });
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', () => isDrawing = false);
    canvas.addEventListener('mouseout', () => isDrawing = false);

    newBtn.addEventListener('click', clearCanvas);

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

    brushSize.addEventListener('input', (e) => {
        brushSizeValue.textContent = (e.target as HTMLInputElement).value;
    });

    saveBtn.addEventListener('click', saveDrawing);

    deleteAllBtn.addEventListener('click', deleteAllDrawings);

    loadGallery();
}

// Функция для очистки холста
export function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Функция для рисования
export function draw(e: MouseEvent) {
    if (!isDrawing) return;
    ctx.lineWidth = parseInt(brushSize.value, 10);
    ctx.lineCap = 'round';
    ctx.strokeStyle = currentColor;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
    [lastX, lastY] = [e.offsetX, e.offsetY];
}

// Функция для сохранения рисунка
export async function saveDrawing() {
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
    loadGallery();
}

// Функция для удаления рисунка
export async function deleteDrawing(filename: string) {
    const response = await fetch(`/images/${filename}`, {
        method: 'DELETE'
    });
    const data = await response.json();
    console.log(data.message);
    loadGallery();
}

// Функция для удаления всех рисунков
export async function deleteAllDrawings() {
    const response = await fetch('/images', {
        method: 'DELETE'
    });
    const data = await response.json();
    console.log(data.message);
    loadGallery();
}

export async function loadGallery() {
    const response = await fetch('/images');
    const images = await response.json();
    gallery.innerHTML = '';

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

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', init);
}
