import BlurText from './BlurText.jsx';

export default function App() {
  return (
    <main>
      <h1>
        <BlurText text="Creative Kiri" delay={180} />
      </h1>
      <p>
        <BlurText text="Coming soon..." delay={140} startDelay={620} blur={8} distance={18} />
      </p>
    </main>
  );
}
