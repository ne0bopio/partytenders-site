"use client";

import { useEffect, useRef, useState } from "react";
import { filmConnection, readFilmSignals, shouldAutoplayFilm } from "@/lib/bar-film";

const POSTER_AVIF = "/media/bartender-pour-poster.avif";
const POSTER_JPG = "/media/bartender-pour-poster.jpg";
const WEBM = "/media/bartender-pour.webm";
const MP4 = "/media/bartender-pour.mp4";

const LABEL =
  "A PartyTenders bartender in a black suit pours a drink, shakes it, and finishes the glass at a white bar with flowers, bottles, dried orange, and cinnamon.";

const PLAY_AT = 0.35;
const PAUSE_BELOW = 0.12;

export function BarFilm() {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const blocked = useRef(true);
  const optIn = useRef(false);
  const hold = useRef(false);
  const wantPlay = useRef(false);
  const [armed, setArmed] = useState(false);
  const [ticket, setTicket] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);

  const canPlay = () => !hold.current && (optIn.current || !blocked.current);

  function requestPlay() {
    if (wantPlay.current) return;
    wantPlay.current = true;
    setArmed(true);
    setTicket((n) => n + 1);
  }

  function requestPause() {
    wantPlay.current = false;
    videoRef.current?.pause();
  }

  useEffect(() => {
    const root = rootRef.current;
    const video = videoRef.current;
    if (!root || !video) return;

    video.muted = true;
    let cancel = false;

    const syncGate = () => {
      blocked.current = !shouldAutoplayFilm(readFilmSignals());
      if (blocked.current && !optIn.current) requestPause();
    };
    syncGate();

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = filmConnection();
    motion.addEventListener("change", syncGate);
    connection?.addEventListener?.("change", syncGate);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (cancel || !entry) return;
        if (entry.isIntersecting && entry.intersectionRatio >= PLAY_AT) {
          if (canPlay()) requestPlay();
          return;
        }
        if (!entry.isIntersecting || entry.intersectionRatio < PAUSE_BELOW) requestPause();
      },
      { threshold: [0, PAUSE_BELOW, PLAY_AT] },
    );
    observer.observe(root);

    return () => {
      cancel = true;
      observer.disconnect();
      motion.removeEventListener("change", syncGate);
      connection?.removeEventListener?.("change", syncGate);
      video.pause();
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !armed || !wantPlay.current) return;
    let stopped = false;
    video.muted = true;

    const kick = () => {
      if (stopped || !wantPlay.current) return;
      video.play().then(() => {
        if (!wantPlay.current) video.pause();
      }).catch(() => {});
    };

    kick();
    video.addEventListener("loadeddata", kick);
    return () => {
      stopped = true;
      video.removeEventListener("loadeddata", kick);
    };
  }, [armed, ticket]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused && !video.ended) {
      hold.current = true;
      optIn.current = false;
      requestPause();
      return;
    }
    hold.current = false;
    optIn.current = true;
    requestPlay();
  }

  return (
    <div className="behind-film">
      <figure
        className="behind-stage"
        ref={rootRef}
        data-film={playing ? "playing" : "poster"}
      >
        <picture
          className={
            shown
              ? "behind-poster is-hidden"
              : "behind-poster"
          }
        >
          <source
            srcSet={POSTER_AVIF}
            type="image/avif"
          />

          <img
            src={POSTER_JPG}
            alt=""
            width={720}
            height={1280}
            decoding="async"
            loading="lazy"
          />
        </picture>

        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          width={720}
          height={1280}
          aria-label={LABEL}
          onPlaying={() => {
            setPlaying(true);
            setShown(true);
          }}
          onPause={() => setPlaying(false)}
        >
          {armed ? (
            <>
              <source src={WEBM} type="video/webm" />
              <source src={MP4} type="video/mp4" />
            </>
          ) : null}
        </video>
      </figure>

      <button
        type="button"
        className="behind-toggle"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={
          playing
            ? "Pause the bar film"
            : "Play the bar film"
        }
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {playing ? (
            <path d="M7 4v12M13 4v12" />
          ) : (
            <path d="M6 4l10 6-10 6V4Z" />
          )}
        </svg>

        <span>
          {playing ? "Pause film" : "Play film"}
        </span>
      </button>
    </div>
  );
}
