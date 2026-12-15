import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SampleCounter } from './components/SampleCounter';
import { container } from './components/styles';

export function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className={`${container} flex-1 py-8`}>
        <SampleCounter />
      </main>
      <Footer />
    </div>
  );
}
