import { FeatureRow } from "./FeatureRow";
import { WriteDemo, AskDemo, TodosDemo } from "./demos";
import { DayPage } from "./Doodles";
import { DAYS, dateParts } from "./day";

// The tear-off calendar shows the same day as the page at the top.
const pageDate = dateParts(DAYS.hero);

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 pt-24 lg:pt-32">
      <div className="container-beam">
        <div className="flex items-end justify-between gap-8 pb-12 lg:pb-16">
          <h2 className="display max-w-xl text-[32px] leading-10 text-text sm:text-[40px] sm:leading-[44px]">
            How a day goes in Beam
          </h2>
          {/* One sheet per day: the idea of the product, as an object. */}
          <DayPage
            month={pageDate.month}
            day={pageDate.day}
            weekday={pageDate.weekday}
            className="mr-4 hidden rotate-[5deg] sm:block"
          />
        </div>

        <FeatureRow index="1" title="Write the day down" demo={<WriteDemo />}>
          <p>
            Each day opens on a blank note. Write plans, half-thoughts, what
            happened. It saves as you type, and there are no folders or
            formatting menus to set up.
          </p>
        </FeatureRow>

        <FeatureRow
          index="2"
          title="Ask an assistant that has read it"
          demo={<AskDemo />}
          note="it only knows what's on today's page"
        >
          <p>
            Beam sees today&apos;s note and your todos before it answers. Ask
            what to focus on, or talk a problem through, and the answer is
            about your day.
          </p>
        </FeatureRow>

        <FeatureRow
          index="3"
          title="Keep the todos beside the note"
          demo={<TodosDemo />}
        >
          <p>
            Todos sit next to the note, on the same page. Check them off as
            you go, and step back through recent days when you need the
            thread.
          </p>
        </FeatureRow>
      </div>
    </section>
  );
}
