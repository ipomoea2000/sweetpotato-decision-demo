import './globals.css';
import Header from '../components/Header';
import { Analytics } from '@vercel/analytics/next';

export const metadata = {
  title: 'Sweetpotato Decision Support Demo',
  description: 'Ground-truthed, AI-assisted decision-support demonstration for sweetpotato.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">
          Ground truth before guidance. Local data first. Consistency next. Automation and AI after that.
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
