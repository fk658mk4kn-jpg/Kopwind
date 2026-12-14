// Pure helper, los van next/cache zodat de tests hem kunnen laden (v3.41.0).

/** Seconden tot de volgende middernacht in Nederland, plus een minuut marge. */
export function secondenTotMiddernachtNL(nu = new Date()) {
  const delen = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Amsterdam",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(nu);
  const deel = (t) => Number(delen.find((d) => d.type === t)?.value ?? 0);
  const verstreken = deel("hour") * 3600 + deel("minute") * 60 + deel("second");
  return 86400 - verstreken + 60;
}
