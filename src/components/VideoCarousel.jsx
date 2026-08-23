import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";
import { useEffect, useRef, useState } from "react";
import { hightlightsSlides } from "../constants";
import { pauseImg, playImg, replayImg } from "../utils";

gsap.registerPlugin(ScrollTrigger);

const CLIP_SECONDS = 4;

const VideoCarousel = () => {
  const videoRef = useRef([]);
  const trackRef = useRef(null);
  const sectionRef = useRef(null);

  const [videoId, setVideoId] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLastVideo, setIsLastVideo] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [readyCount, setReadyCount] = useState(0);

  useGSAP(() => {
    if (!trackRef.current) return;
    gsap.to(trackRef.current, {
      xPercent: -100 * videoId,
      duration: 0.85,
      ease: "power3.inOut",
      overwrite: true,
    });
  }, [videoId]);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top 75%",
      onEnter: () => {
        setHasStarted(true);
        setIsPlaying(true);
      },
    });
    return () => trigger.kill();
  }, []);

  useEffect(() => {
    videoRef.current.forEach((el, i) => {
      if (!el) return;
      if (i === videoId && isPlaying && hasStarted && !isLastVideo) {
        const p = el.play();
        if (p?.catch) p.catch(() => {});
      } else {
        el.pause();
      }
    });
  }, [videoId, isPlaying, hasStarted, isLastVideo, readyCount]);

  useEffect(() => {
    const el = videoRef.current[videoId];
    if (!el) return;
    try {
      el.currentTime = 0;
    } catch {
      /* ignore seek race */
    }
    setProgress(0);
    setIsLastVideo(false);
  }, [videoId]);

  const goNext = (fromIndex) => {
    if (fromIndex < hightlightsSlides.length - 1) {
      setVideoId(fromIndex + 1);
      setIsPlaying(true);
    } else {
      setIsLastVideo(true);
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = (i, e) => {
    if (i !== videoId) return;
    const el = e.currentTarget;
    const dur = Math.min(el.duration || CLIP_SECONDS, CLIP_SECONDS);
    const t = el.currentTime;
    setProgress(Math.min(1, t / dur));
    if (t >= CLIP_SECONDS - 0.05) {
      el.pause();
      goNext(i);
    }
  };

  const handleControl = () => {
    if (isLastVideo) {
      setVideoId(0);
      setIsLastVideo(false);
      setIsPlaying(true);
      setHasStarted(true);
      return;
    }
    setIsPlaying((p) => !p);
  };

  return (
    <div ref={sectionRef}>
      <div className="overflow-hidden rounded-3xl">
        <div ref={trackRef} className="flex items-stretch will-change-transform">
          {hightlightsSlides.map((list, i) => (
            <div key={list.id} className="min-w-full shrink-0 pr-0 sm:pr-6">
              <div className="relative w-full h-[38vh] sm:h-[52vh] md:h-[68vh] rounded-3xl overflow-hidden bg-black">
                <video
                  playsInline
                  muted
                  preload="auto"
                  className="absolute inset-0 w-full h-full object-cover"
                  ref={(el) => {
                    videoRef.current[i] = el;
                  }}
                  onLoadedData={() => setReadyCount((c) => c + 1)}
                  onTimeUpdate={(e) => handleTimeUpdate(i, e)}
                  onEnded={() => i === videoId && goNext(i)}
                >
                  <source src={list.video} type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25 pointer-events-none" />
                <div className="absolute bottom-8 left-6 sm:left-10 z-10 max-w-xl">
                  {list.textLists.map((text) => (
                    <p
                      key={text}
                      className="md:text-3xl text-xl font-semibold text-white leading-snug"
                    >
                      {text}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative flex-center mt-8">
        <div className="flex-center py-4 px-6 bg-gray-300 backdrop-blur rounded-full gap-1">
          {hightlightsSlides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Highlight ${i + 1}`}
              className={`mx-1 h-2.5 rounded-full bg-gray-200 relative overflow-hidden transition-all duration-500 ${
                i === videoId ? "w-14 sm:w-16" : "w-2.5"
              }`}
              onClick={() => {
                setVideoId(i);
                setIsPlaying(true);
                setIsLastVideo(false);
                setHasStarted(true);
              }}
            >
              <span
                className="absolute left-0 top-0 h-full rounded-full bg-white transition-[width] duration-100 linear"
                style={{ width: i === videoId ? `${progress * 100}%` : "0%" }}
              />
            </button>
          ))}
        </div>

        <button type="button" className="control-btn" onClick={handleControl}>
          <img
            src={isLastVideo ? replayImg : !isPlaying ? playImg : pauseImg}
            alt={isLastVideo ? "replay" : !isPlaying ? "play" : "pause"}
          />
        </button>
      </div>
    </div>
  );
};

export default VideoCarousel;
