// Required for CSS to work on Expo Web.
import './src/strict.css';

// Required for Fast Refresh to work on Expo Web.
import '@expo/metro-runtime';

import { registerRootComponent } from 'expo';
import App from './src/App';

registerRootComponent(App);
