/** The Giving Well's social profiles, as linked from thegivingwell.ca. */
export const SOCIALS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/thegivingwell.ca",
    path: "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@thegivingwell.ca",
    path: "M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.2 6.2 0 1 0 5.3 6.2V8.6a7.8 7.8 0 0 0 4.4 1.4V6.7A4.5 4.5 0 0 1 16.6 2z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@thegivingwellshop",
    path: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61596352060598",
    path: "M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z",
  },
] as const;

export function SocialLinks() {
  return (
    <nav aria-label="The Giving Well on social media" className="pt-2" data-testid="social-links">
      <p className="text-xs text-espresso/90">Follow The Giving Well for reminders, reflections and updates on the well.</p>
      <ul className="mt-2 flex justify-center gap-3">
        {SOCIALS.map((s) => (
          <li key={s.name}>
            <a
              href={`${s.href}${s.href.includes("?") ? "&" : "?"}utm_source=dua-coach&utm_medium=app`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`The Giving Well on ${s.name}`}
              title={s.name}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-forest ring-1 ring-gold/50 transition hover:bg-forest hover:text-bone"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 fill-current">
                <path d={s.path} />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
