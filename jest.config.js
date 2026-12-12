module.exports = {
  preset: '@react-native/jest-preset',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/jest.env.js'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        jsx: 'react',
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        rootDir: '.',
      },
    }],
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|react-native-feather|react-native-svg|@react-native(-community)?|@react-navigation)/)',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
