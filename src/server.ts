import express, { Request, Response } from 'express';
import path from 'path';
import { FS } from '../__mocks__/fs'; // Import the mock FS type

export default (fs: FS) => {
    const app = express();
    const port = 3000;

    app.use(express.static(path.join(__dirname, '..', 'public')));
    app.use(express.json({ limit: '10mb' }));

    app.post('/save', (req: Request, res: Response) => {
        const { image, fileName } = req.body;

        if (!fileName) {
            return res.status(400).json({ message: 'File name is required' });
        }

        const safeName = fileName.replace(/[^a-z0-9_\-]/gi, '_');
        const base64Data = image.replace(/^data:image\/png;base64,/, "");
        const imageName = `${safeName}.png`;
        const imagePath = path.join(__dirname, '..', 'public', 'img', imageName);

        fs.writeFile(imagePath, base64Data, 'base64', (err: NodeJS.ErrnoException | null) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Failed to save image' });
            }
            res.json({ message: 'Image saved successfully' });
        });
    });

    app.get('/images', (req: Request, res: Response) => {
        const imgDir = path.join(__dirname, '..', 'public', 'img');
        fs.readdir(imgDir, (err: NodeJS.ErrnoException | null, files: string[]) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Failed to read images' });
            }
            res.json(files);
        });
    });

    app.delete('/images/:filename', (req: Request, res: Response) => {
        const { filename } = req.params;
        const imagePath = path.join(__dirname, '..', 'public', 'img', filename);

        fs.unlink(imagePath, (err: NodeJS.ErrnoException | null) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Failed to delete image' });
            }
            res.json({ message: 'Image deleted successfully' });
        });
    });

    app.delete('/images', (req: Request, res: Response) => {
        const imgDir = path.join(__dirname, '..', 'public', 'img');

        fs.readdir(imgDir, (err: NodeJS.ErrnoException | null, files: string[]) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Failed to read images directory' });
            }

            files.forEach((file: string) => {
                fs.unlink(path.join(imgDir, file), (err: NodeJS.ErrnoException | null) => {
                    if (err) console.error(`Failed to delete ${file}:`, err);
                });
            });
        });

        res.json({ message: 'All images deleted successfully' });
    });

    if (require.main === module) {
        app.listen(port, () => {
            console.log(`Server is running at http://localhost:${port}`);
        });
    }

    return app;
};