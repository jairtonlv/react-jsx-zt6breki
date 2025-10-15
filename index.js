import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './components/App.js';

function checkForFirebase() {
  if (window.firebase && window.firebase.auth && window.firebase.firestore) {
    startApp();
  } else {
    setTimeout(checkForFirebase, 100);
  }
}

function startApp() {
  // Inicializa o Firebase AQUI, uma única vez.
  if (!firebase.apps.length) {
    const firebaseConfig = {
      apiKey: "AIzaSyA_ckxRxf8JL8B363wzw1r5LVtaEFOogRg",
      authDomain: "meomei-5d40a.firebaseapp.com",
      projectId: "meomei-5d40a",
      storageBucket: "meomei-5d40a.appspot.com",
      messagingSenderId: "144562228077",
      appId: "1:144562228077:web:08d166677cb809c0ee2864",
    };
    firebase.initializeApp(firebaseConfig);
  }
  
  // Pega as instâncias da autenticação e do banco de dados.
  const auth = firebase.auth();
  const db = firebase.firestore();
  const appId = firebase.app().options.appId;

  const container = document.getElementById('root');
  const root = createRoot(container);
  
  // Renderiza o App e entrega as conexões como "props".
  root.render(<App auth={auth} db={db} appId={appId} />);
}

checkForFirebase();