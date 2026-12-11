import { Tick } from "./Doodles";

const points = [
  {
    title: "Your notes are yours",
    body: "Everything you write belongs to you. Beam uses it only to power your own assistant.",
    paper: "var(--note-yellow)",
    tilt: "-rotate-[1.5deg]",
  },
  {
    title: "Never used to train models",
    body: "Your content is not used to train AI models, ours or anyone else's.",
    paper: "var(--note-pink)",
    tilt: "rotate-[1deg] sm:translate-y-3",
  },
  {
    title: "Delete it whenever you like",
    body: "Remove a note, a todo or your whole account. Once it is deleted, it is gone.",
    paper: "var(--note-blue)",
    tilt: "-rotate-[0.5deg]",
  },
];

/** Three promises, each on its own sticky note. */
export function TrustBand() {
  return (
    <section id="privacy" className="scroll-mt-16 pt-24 lg:pt-32">
      <div className="container-beam">
        <div className="max-w-xl">
          <h2 className="display text-[32px] leading-10 text-text sm:text-[40px] sm:leading-[44px]">
            What happens to what you write
          </h2>
          <p className="mt-4 text-base leading-7 text-text-muted">
            Beam works best when you write honestly, and that takes knowing
            where your words go.
          </p>
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {points.map((p) => (
            <div
              key={p.title}
              // Always paper, whatever the theme: it is a sticky note.
              className={`paper sticky-note ${p.tilt}`}
              style={{ backgroundColor: p.paper }}
            >
              <Tick className="h-5 w-6 text-pen" />
              <h3 className="mt-3 text-base font-medium leading-6">
                {p.title}
              </h3>
              <p className="mt-2 text-[15px] leading-6 opacity-80">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
