'use client';
import './globals.css';
import { Provider } from 'react-redux';
import { store, persistor } from '@/store/store';
import { PersistGate } from 'redux-persist/integration/react';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { useState } from 'react';
import ThemeToggle from '@/components/ThemeToggle';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const theme = createTheme({ palette: { mode: dark ? 'dark' : 'light' } });

  return (
    <html lang="en">
      <body>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <ThemeProvider theme={theme}>
              <CssBaseline />
              <div className="app-root">
                <div style={{display: 'flex', justifyContent: 'flex-end'}}>
                  <ThemeToggle dark={dark} setDark={setDark} />
                </div>
                {children}
              </div>
            </ThemeProvider>
          </PersistGate>
        </Provider>
      </body>
    </html>
  );
}
