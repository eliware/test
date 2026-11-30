export default function readJestProgressEvents(text) {
  const events = [];
  for (const line of text.split(/\r?\n/u)) {
    const marker = line.match(/^\[eliware-test-progress\] (.+)$/u);
    if (!marker) continue;
    try {
      const event = JSON.parse(marker[1]);
      if (event && typeof event === "object") events.push(event);
    } catch {
      continue;
    }
  }
  return events;
}
