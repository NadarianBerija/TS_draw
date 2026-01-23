import request from 'supertest';
import createServer from '../src/server'; // Import the function that creates the server
import mockFs from '../__mocks__/fs'; // Import the mock fs module explicitly
import path from 'path';

let app: any; // Declare app with a broader type for dynamic import

const mockImgDir = path.join(__dirname, '..', 'public', 'img');

describe('Image API', () => {
    beforeAll(() => {
        app = createServer(mockFs); // Pass the mock fs to the server creation function
    });

    afterEach(() => {
        mockFs.reset(); // Use the reset function from the explicitly imported mock
    });

    describe('POST /save', () => {
        // Test case: Should save an image successfully with valid data
        it('should save an image and return a success message', async () => {
            const response = await request(app)
                .post('/save')
                .send({ image: 'data:image/png;base64,test', fileName: 'test_image' });

            expect(response.status).toBe(200);
            expect(response.body.message).toBe('Image saved successfully');
        });

        // Test case: Should return a 400 error if fileName is missing in the request body
        it('should return a 400 error if fileName is not provided', async () => {
            const response = await request(app)
                .post('/save')
                .send({ image: 'data:image/png;base64,test' });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe('File name is required');
        });
    });

    describe('GET /images', () => {
        // Test case: Should return a list of image filenames
        it('should return a list of images', async () => {
            const imagePath = path.join(mockImgDir, 'test_image.png');
            mockFs.__setMockFiles({ [imagePath]: 'test' }); // Simulate an image file existing
            const response = await request(app).get('/images');

            expect(response.status).toBe(200);
            expect(response.body).toEqual(['test_image.png']);
        });
    });

    describe('DELETE /images/:filename', () => {
        // Test case: Should delete a specific image file by its filename
        it('should delete an image and return a success message', async () => {
            const imageName = 'test_image.png';
            const imagePath = path.join(mockImgDir, imageName);
            mockFs.__setMockFiles({ [imagePath]: 'test' }); // Simulate an image file existing

            const response = await request(app).delete(`/images/${imageName}`);

            expect(response.status).toBe(200);
            expect(response.body.message).toBe('Image deleted successfully');
        });
    });

    describe('DELETE /images', () => {
        // Test case: Should delete all image files
        it('should delete all images and return a success message', async () => {
            const image1Path = path.join(mockImgDir, 'test_image1.png');
            const image2Path = path.join(mockImgDir, 'test_image2.png');
            mockFs.__setMockFiles({
                [image1Path]: 'test1',
                [image2Path]: 'test2'
            }); // Simulate multiple image files existing

            const response = await request(app).delete('/images');

            expect(response.status).toBe(200);
            expect(response.body.message).toBe('All images deleted successfully');
        });
    });
});