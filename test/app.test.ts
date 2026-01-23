// Polyfill TextEncoder and TextDecoder
if (typeof global.TextEncoder === 'undefined') {
    global.TextEncoder = require('util').TextEncoder;
}
if (typeof global.TextDecoder === 'undefined') {
    global.TextDecoder = require('util').TextDecoder;
}

import 'jest-canvas-mock';
import { JSDOM } from 'jsdom';
import * as app from '../src/app';

// Create a mock DOM environment
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
// @ts-ignore
global.window = dom.window;
global.document = dom.window.document;
global.alert = jest.fn();

// Mock the fetch API
global.fetch = jest.fn(async (url, options) => {
    if (url === '/images') {
        return {
            json: async () => [],
            status: 200,
            ok: true,
        } as Response;
    }
    return {
        json: async () => ({ message: 'Mock response' }),
        status: 200,
        ok: true,
    } as Response;
}) as jest.Mock;

describe('Drawing App Frontend', () => {
    let canvas: HTMLCanvasElement;
    let ctx: CanvasRenderingContext2D;
    let fileNameInput: HTMLInputElement;
    let paitingPriceInput: HTMLInputElement;

    beforeEach(() => {
        document.body.innerHTML = `
            <canvas id="canvas" width="800" height="600"></canvas>
            <input type="color" id="colorPicker">
            <div class="color-swatch active" style="background-color: #000000;" data-color="#000000"></div>
            <div class="color-swatch" style="background-color: #ff0000;" data-color="#ff0000"></div>
            <input type="range" id="brushSize" min="1" max="20" value="5">
            <span id="brushSizeValue">5</span>
            <button id="newBtn"></button>
            <button id="saveBtn"></button>
            <input type="text" id="fileName">
            <input type="number" id="paitingPrice">
            <button id="deleteAllBtn"></button>
            <div id="gallery"></div>
        `;
        app.init();
        canvas = document.getElementById('canvas') as HTMLCanvasElement;
        ctx = canvas.getContext('2d')!;
        fileNameInput = document.getElementById('fileName') as HTMLInputElement;
        paitingPriceInput = document.getElementById('paitingPrice') as HTMLInputElement;
        jest.clearAllMocks();
    });

    // Test case: Should clear the canvas when the clearCanvas function is called
    it('should clear the canvas', () => {
        const clearRectSpy = jest.spyOn(ctx, 'clearRect');
        app.clearCanvas();
        expect(clearRectSpy).toHaveBeenCalledWith(0, 0, canvas.width, canvas.height);
    });

    // Test case: Should save a drawing when saveDrawing is called with valid inputs
    it('should save a drawing with valid inputs', async () => {
        fileNameInput.value = 'MyDrawing';
        paitingPriceInput.value = '10.50';
        canvas.toDataURL = jest.fn().mockReturnValue('data:image/png;base64,mockImageData');

        await app.saveDrawing();

        expect(global.fetch).toHaveBeenCalledWith('/save', expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({ image: 'data:image/png;base64,mockImageData', fileName: 'MyDrawing_10-50' })
        }));
        expect(global.alert).not.toHaveBeenCalled();
    });

    // Test case: Should show an alert if the file name is empty when attempting to save a drawing
    it('should show alert if file name is empty on save', async () => {
        fileNameInput.value = '';
        paitingPriceInput.value = '10.50';
        await app.saveDrawing();
        expect(global.alert).toHaveBeenCalledWith('Please enter a file name before saving!');
        expect(global.fetch).not.toHaveBeenCalled();
    });

    // Test case: Should show an alert if the painting price is empty when attempting to save a drawing
    it('should show alert if painting price is empty on save', async () => {
        fileNameInput.value = 'MyDrawing';
        paitingPriceInput.value = '';
        await app.saveDrawing();
        expect(global.alert).toHaveBeenCalledWith('Please enter a painting price before saving!');
        expect(global.fetch).not.toHaveBeenCalled();
    });

    // Test case: Should delete a specific drawing when deleteDrawing is called
    it('should delete a drawing', async () => {
        const filename = 'test_image.png';
        await app.deleteDrawing(filename);
        expect(global.fetch).toHaveBeenCalledWith(`/images/${filename}`, { method: 'DELETE' });
    });

    // Test case: Should delete all drawings when deleteAllDrawings is called
    it('should delete all drawings', async () => {
        await app.deleteAllDrawings();
        expect(global.fetch).toHaveBeenCalledWith('/images', { method: 'DELETE' });
    });

    // Test case: Should load gallery images when loadGallery is called
    it('should load gallery images', async () => {
        (global.fetch as jest.Mock).mockImplementationOnce(() =>
            Promise.resolve({
                json: () => Promise.resolve(['image1.png', 'image2.png']),
                status: 200,
                ok: true,
            })
        );
        await app.loadGallery();
        const gallery = document.getElementById('gallery') as HTMLDivElement;
        expect(gallery.innerHTML).toContain('<img src="img/image1.png">');
        expect(gallery.innerHTML).toContain('<img src="img/image2.png">');
    });
});
