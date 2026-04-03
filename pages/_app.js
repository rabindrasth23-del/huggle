import '../styles/globals.css';
import Head from 'next/head';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
        <title>Huggle — AI Conversation Copilot</title>
        <meta name="description" content="Paste a message, pick a mode, get instant AI-powered replies, rewrites, and roasts. Ultra-fast, viral-ready conversation tool." />
        <meta name="theme-color" content="#06060f" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✨</text></svg>" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
