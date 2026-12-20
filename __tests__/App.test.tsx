/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('react-native-gesture-handler', () => ({GestureHandlerRootView: require('react-native').View}));
jest.mock('react-native-image-picker', () => ({launchImageLibrary: jest.fn()}));
jest.mock('../src/navigation/Navigation', () => ({Navigation: () => null}));
jest.mock('../src/store/budgetStore', () => ({useBudgetStore: (select: (state: unknown) => unknown) => select({initialize: () => Promise.resolve(),ready: true,error: null,onboardingStage:'complete',guideOpen:false,closeGuide:()=>{}})}));

test('renders the app shell', async () => {
  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(<App />);
  });
});
