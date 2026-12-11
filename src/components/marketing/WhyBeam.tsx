const items = [
  {
    title: "Note and todos on one page",
    body: "Write in today's note while the day's tasks sit beside it. There is nothing to copy between apps.",
  },
  {
    title: "An assistant with your context",
    body: "Beam reads the note and the todos before it answers, so its advice is about your actual day.",
  },
  {
    title: "A new page each day",
    body: "One note per day keeps the page light. Step back through recent days when you need the thread.",
  },
  {
    title: "Quick todos",
    body: "Type a todo and press Enter. Check it off, drag it into order, and add a due date if it needs one.",
  },
  {
    title: "Private by default",
    body: "Your notes run your own Beam and nothing else. They are never used to train models, and you can delete them at any time.",
  },
];

/** What you get, as a plain ruled list. */
export function WhyBeam() {
  return (
    <section id="features" className="scroll-mt-16 pt-24 lg:pt-32">
      <div className="container-beam grid gap-8 lg:grid-cols-12">
        <h2 className="display text-[32px] leading-10 text-text sm:text-[40px] sm:leading-[44px] lg:col-span-5">
          What you get
        </h2>

        <dl className="border-b border-border lg:col-span-7">
          {items.map((item) => (
            <div
              key={item.title}
              className="grid gap-2 border-t border-border py-6 sm:grid-cols-[200px_1fr] sm:gap-8"
            >
              <dt className="text-base font-medium leading-7 text-text">
                {item.title}
              </dt>
              <dd className="text-base leading-7 text-text-muted">
                {item.body}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
