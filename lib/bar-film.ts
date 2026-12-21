export type FilmSignals = {
  reducedMotion: boolean;
  saveData: boolean;
};

/** Autoplay only when motion and data are unrestricted. A click can still play. */
export function shouldAutoplayFilm(signals: FilmSignals): boolean {
  return !signals.reducedMotion && !signals.saveData;
}

type FilmConnection = {
  saveData?: boolean;
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
};

export function readFilmSignals(): FilmSignals {
  const connection = (navigator as Navigator & { connection?: FilmConnection }).connection;
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: connection?.saveData === true,
  };
}

export function filmConnection(): FilmConnection | undefined {
  return (navigator as Navigator & { connection?: FilmConnection }).connection;
}
