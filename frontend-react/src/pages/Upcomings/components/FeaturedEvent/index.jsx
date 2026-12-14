import { useState } from "react";
import Icon from "@/components/Icon";
import SmartLink from "@/components/SmartLink";
import { ButtonLink } from "@/components/ui";
import seriesData from "@/data/series.yml";
import { eventPoster } from "@/lib/eventPoster";
import Tabs from "./components/Tabs";

// [field, label, optional field holding a link for it]
const DETAILS = [
  ["date", "Date"],
  ["time", "Time"],
  ["where", "Where"],
  ["speaker", "Speaker", "speakerLink"],
];

export default function FeaturedEvent({ event }) {
  const poster = eventPoster(event);
  const [failedPoster, setFailedPoster] = useState(null);
  const series = seriesData[event.series];
  const details = DETAILS.filter(([key]) => event[key]);
  const tabs = (event.tabs ?? []).filter((t) => t?.label);
  return (
    <article className="grid overflow-hidden rounded-xl border border-line md:grid-cols-[260px_1fr]">
      <div className="flex min-h-40 flex-col justify-between gap-4 bg-ink p-5 text-on-ink">
        {event.series && (
          <span className="self-start rounded-full border border-ink-edge px-2.5 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-on-ink-link">
            {event.series}
          </span>
        )}
        {poster && failedPoster !== poster ? (
          <img src={poster} alt={`Poster: ${event.title}`} onError={() => setFailedPoster(poster)} className="w-full rounded-lg object-contain" />
        ) : (
          <div className="flex flex-col gap-2">
            <span className="font-mono text-5xl leading-none font-medium tracking-[-0.03em]">χ²</span>
            {series && <span className="text-sm text-on-ink-muted">{series.name} · {series.topic}</span>}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4 p-6">
        {event.status && (
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-accent-soft px-3 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-accent-strong">
            <span className="size-2 rounded-full bg-accent" />
            {event.status}
          </span>
        )}
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.02em]">{event.title}</h2>
        {details.length > 0 && (
          <dl className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-x-6 gap-y-3">
            {details.map(([key, label, linkKey]) => (
              // The speaker line is usually long, so it gets a row of its own.
              <div key={key} className={`flex flex-col gap-1 ${key === "speaker" ? "col-span-full" : ""}`}>
                <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted">{label}</dt>
                <dd className="text-[15px] font-medium">
                  {linkKey && event[linkKey] ? (
                    <SmartLink
                      href={event[linkKey]}
                      className="text-accent underline underline-offset-2 hover:text-accent-strong"
                    >
                      {event[key]}
                    </SmartLink>
                  ) : (
                    event[key]
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {tabs.length > 0 && <Tabs tabs={tabs} />}
        {(event.registerLink || event.calendarLink) && (
          <div className="mt-auto flex flex-wrap gap-3">
            {event.registerLink && <ButtonLink href={event.registerLink}>Register</ButtonLink>}
            {event.calendarLink && (
              <ButtonLink href={event.calendarLink} variant="secondary">
                <Icon name="calendar" size={18} />
                Add to calendar
              </ButtonLink>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
