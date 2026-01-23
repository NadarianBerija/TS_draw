module.exports = {
  projects: [
    {
      displayName: 'backend',
      preset: 'ts-jest',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/test/server.test.ts'],
      setupFilesAfterEnv: ['<rootDir>/test/jest-setup.d.ts'],
    },
    {
      displayName: 'frontend',
      preset: 'ts-jest',
      testEnvironment: 'jsdom',
      testMatch: ['<rootDir>/test/app.test.ts'],
      setupFilesAfterEnv: ['<rootDir>/test/jest-setup.d.ts'], // This might not be needed for type declarations
    },
  ],
};
