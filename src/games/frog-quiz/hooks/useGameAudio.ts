import { useEffect, useMemo, useRef } from "react";
import { Howl } from "howler";

export function useGameAudio() {
  const ambientRef = useRef<Howl | null>(null);
  const jumpRef = useRef<Howl | null>(null);
  const splashRef = useRef<Howl | null>(null);
  const successRef = useRef<Howl | null>(null);
  const winRef = useRef<Howl | null>(null);

  useEffect(() => {
    ambientRef.current = new Howl({
      src: ["/audio/river-ambient.mp3"],
      loop: true,
      volume: 0.22,
      html5: true,
    });

    jumpRef.current = new Howl({
      src: ["/audio/frog-jump.mp3"],
      volume: 0.55,
    });

    splashRef.current = new Howl({
      src: ["/audio/splash.mp3"],
      volume: 0.6,
    });

    successRef.current = new Howl({
      src: ["/audio/success-soft.mp3"],
      volume: 0.45,
    });

    winRef.current = new Howl({
      src: ["/audio/finale-win.mp3"],
      volume: 0.7,
    });

    return () => {
      ambientRef.current?.unload();
      jumpRef.current?.unload();
      splashRef.current?.unload();
      successRef.current?.unload();
      winRef.current?.unload();
    };
  }, []);

  return useMemo(
    () => ({
      startAmbient() {
        const sound = ambientRef.current;
        if (sound && !sound.playing()) sound.play();
      },
      stopAmbient() {
        ambientRef.current?.stop();
      },
      playJump() {
        jumpRef.current?.stop();
        jumpRef.current?.play();
      },
      playSplash() {
        splashRef.current?.stop();
        splashRef.current?.play();
      },
      playSuccess() {
        successRef.current?.stop();
        successRef.current?.play();
      },
      playWin() {
        winRef.current?.stop();
        winRef.current?.play();
      },
    }),
    []
  );
}