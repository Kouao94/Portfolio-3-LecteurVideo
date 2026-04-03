const { app, BrowserWindow } = require('electron');
const path = require('path');

// Un critère usuel pour détecter si l'app est lancée localement en mode développement 
// est de vérifier app.isPackaged (qui vaut false quand on lance `electron .`)
const isDev = !app.isPackaged;

function createWindow () {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true, // Cache la barre "Fichier, Edition, Affichage..." de Windows
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  if (isDev) {
    // En développement, Electron charge le serveur Vite
    win.loadURL('http://localhost:5173');
    // Facultatif: win.webContents.openDevTools();
  } else {
    // En production, il charge le fichier dist buildé par Vite
    win.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // Sur macOS, il est habituel de recréer une fenêtre si le dock est cliqué et qu'il n'y a pas d'autres fenêtres
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // Quitte l'application complètement sur Windows et Linux quand on ferme la dernière fenêtre.
  // Sur macOS, les applications restent généralement actives jusqu'à ce que l'utilisateur quitte avec Cmd + Q.
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
