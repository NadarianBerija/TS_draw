import path from 'path';

export interface FS {
    __esModule: boolean;
    writeFile: jest.Mock;
    readdir: jest.Mock;
    unlink: jest.Mock;
    __setMockFiles: (newMockFiles: { [key: string]: string }) => void;
    __getMockFiles: () => { [key: string]: string };
    reset: () => void;
}

let mockFiles: { [key: string]: string } = {};

const fs: FS = {
    __esModule: true,
    // Exporting the mocked functions directly
    writeFile: jest.fn((filePath, data, encoding, callback) => {
        mockFiles[filePath.toString()] = data;
        callback(null);
    }),
    readdir: jest.fn((dirPath, callback) => {
        const normalizedDirPath = path.normalize(dirPath.toString());
        const filesInDir = Object.keys(mockFiles).filter(file => {
            const normalizedFileDir = path.normalize(path.dirname(file));
            return normalizedFileDir === normalizedDirPath;
        }).map(file => path.basename(file));
        callback(null, filesInDir);
    }),
    unlink: jest.fn((path, callback) => {
        delete mockFiles[path.toString()];
        callback(null);
    }),
    // Exposing the helper functions directly on the mock
    __setMockFiles: (newMockFiles: { [key: string]: string }) => {
        mockFiles = { ...newMockFiles };
    },
    __getMockFiles: () => {
        return mockFiles;
    },
    reset: () => {
        mockFiles = {};
    }
};

export default fs;