import type { Rates } from "./calc";

const FALLBACK: Rates = {
  KRW: 0.0616562,
  USD: 82.0458,
  EUR: 87.6085,
  RUB: 1,
};

const CACHE_KEY = "sarafan-cbr";

type Packed = { rates: Rates; live: boolean };

let memory: Packed | null = null;
let inflight: Promise<Packed> | null = null;

function pick(xml: string, code: string): number {
  const block = xml.split(`<CharCode>${code}</CharCode>`)[1];
  if (!block) throw new Error(`нет курса ${code}`);
  const nom = Number(block.split("<Nominal>")[1].split("</Nominal>")[0].replace(",", "."));
  const val = Number(block.split("<Value>")[1].split("</Value>")[0].replace(",", "."));
  return val / nom;
}

function fromSession(): Packed | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function save(pack: Packed) {
  memory = pack;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(pack));
  } catch {
    /* ignore */
  }
}

async function fetchLive(): Promise<Packed> {
  const xml = await fetch("/api/cbr", { signal: AbortSignal.timeout(2500) }).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.text();
  });
  return {
    rates: {
      KRW: pick(xml, "KRW"),
      USD: pick(xml, "USD"),
      EUR: pick(xml, "EUR"),
      RUB: 1,
    },
    live: true,
  };
}

export function prefetchRates() {
  void loadRates();
}

export async function loadRates(): Promise<Packed> {
  if (memory) return memory;
  const cached = fromSession();
  if (cached) {
    memory = cached;
    return cached;
  }
  if (inflight) return inflight;
  inflight = fetchLive()
    .then((pack) => {
      save(pack);
      return pack;
    })
    .catch(() => {
      const pack = { rates: FALLBACK, live: false };
      save(pack);
      return pack;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
