declare module 'fs' {
  interface WriteStream {
    __setMockFiles: (newMockFiles: { [key: string]: string }) => void;
    __getMockFiles: () => { [key: string]: string };
  }
  export function __setMockFiles(newMockFiles: { [key: string]: string }): void;
  export function __getMockFiles(): { [key: string]: string };
}
