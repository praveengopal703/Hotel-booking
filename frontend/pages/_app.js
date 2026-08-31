import Head from 'next/head';
import '../styles/globals.css';

import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function MyApp({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Head>
        <title>LUXY HOTEL</title>

        <meta
          name="description"
          content="Experience Comfort. Stay Beautiful."
        />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />

        <meta
          name="theme-color"
          content="#111111"
        />
      </Head>

      <div className="appLayout">
        <Navbar />

        <main className="mainContent">
          <Component {...pageProps} />
        </main>

        <Footer />
      </div>
    </AuthProvider>
  );
}

export default MyApp;