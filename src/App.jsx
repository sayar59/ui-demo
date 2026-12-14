import ParticleCanvas from './components/ParticleCanvas';

const sections = [
  { id: 'start', title: 'Made of stardust', text: 'Every point of light here is alive. Move your pointer through it, click to make it burst, and scroll to reshape it.', button: ['Start the journey', 'knot'] },
  { id: 'knot', title: 'Tied in light', text: 'The sphere unravels into an endless knot, one loop flowing into the next.' },
  { id: 'galaxy', title: 'A galaxy in your hand', text: 'Three spiral arms curl around a bright core.' },
  { id: 'ocean', title: 'Back to the ocean', text: 'The stars settle into rolling waves that never repeat in quite the same way.', button: ['Return to the start', 'start'] },
];

export default function App() {
  return (
    <>
      <ParticleCanvas />
      <main>
        {sections.map(({ id, title, text, button }, i) => {
          const Heading = i === 0 ? 'h1' : 'h2';
          return (
            <section key={id} id={id}>
              <Heading>{title}</Heading>
              <p>{text}</p>
              {button && (
                <button onClick={() => document.getElementById(button[1]).scrollIntoView()}>
                  {button[0]}
                </button>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
