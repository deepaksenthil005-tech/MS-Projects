import React from 'react';
import ReactDOM from 'react-dom/client';
// import App from './App';\
// import { ReduxComponent } from './components/redux';
import { Provider } from 'react-redux';
import { store } from './store';
import ParentComponent from './components/reduxToolkit/parent';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ParentComponent />
    </Provider>
  </React.StrictMode>
);
