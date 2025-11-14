import type { Config } from 'jest';

const config: Config = {
  verbose: true,
  testEnvironment: 'node',
  rootDir: '.',
  moduleFileExtensions: ['js', 'json', 'ts'],
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['apps/**/*.ts', 'libs/**/*.ts', '!**/*.module.ts'],
  coverageDirectory: 'coverage',
  moduleNameMapper: {
    '^@pontemesto/types(.*)$': '<rootDir>/../packages/types/src$1',
    '^@pontemesto/utils(.*)$': '<rootDir>/../packages/utils/src$1',
    '^@pontemesto/config(.*)$': '<rootDir>/../packages/config/src$1',
  },
};

export default config;

