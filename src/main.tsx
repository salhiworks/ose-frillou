import { startStore } from '@profitstudio/online-store-engine/react';
import { source } from 'virtual:online-store';
import App from './App.tsx';

void startStore(App, source);
