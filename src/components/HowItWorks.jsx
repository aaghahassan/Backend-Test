import React, { useRef } from 'react'
import { chipImg, frameVideo } from '../utils'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap';
import { animateWithGsap } from '../utils/animations';

const HowItWorks = () => {
  const videoRef = useRef();

  useGSAP(() => {
    gsap.from('#chip', {
      scrollTrigger: {
        trigger: '#chip',
        start: '20% bottom'
      },
      opacity: 0,
      scale: 2,
      duration: 2,
      ease: 'power2.inOut'
    })

    animateWithGsap('.g_fadeIn', {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power2.inOut'
    })
  }, []);

  return (
    <section className="common-padding">
      <div className="screen-max-width">
        <div id="chip" className="flex-center w-full my-20">
          <img src={chipImg} alt="Tensor G5" width={180} height={180} className="rounded-2xl" />
        </div>

        <div className="flex flex-col items-center">
          <h2 className="hiw-title">
            Tensor G5 chip.
            <br /> A monster win for AI.
          </h2>

          <p className="hiw-subtitle">
            Custom-built for Gemini — faster on-device intelligence, all day.
          </p>
        </div>

        <div className="mt-10 md:mt-20 mb-14 flex-center">
          <div className="relative w-[280px] sm:w-[320px] md:w-[360px] aspect-[9/19]">
            {/* Pixel-style bezel */}
            <div className="absolute inset-0 rounded-[2.5rem] border border-white/15 bg-[#1a1a1c] shadow-2xl p-3 z-10 pointer-events-none">
              <div className="absolute left-1/2 top-3 -translate-x-1/2 w-16 h-4 rounded-full bg-black/80 z-20" />
            </div>
            <div className="absolute inset-3 rounded-[2rem] overflow-hidden bg-black">
              <video
                className="w-full h-full object-cover pointer-events-none"
                playsInline
                preload="metadata"
                muted
                loop
                autoPlay
                ref={videoRef}
              >
                <source src={frameVideo} type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
        <p className="text-gray font-semibold text-center mt-3">Video Boost · Cinematic AI</p>

        <div className="hiw-text-container mt-14">
          <div className="flex flex-1 justify-center flex-col">
            <p className="hiw-text g_fadeIn">
              Tensor G5 is Pixel’s biggest leap yet — a TPU up to{' '}
              <span className="text-white">60% more powerful</span>
              {' '}and a CPU up to 25% faster for Google’s most advanced AI.
            </p>

            <p className="hiw-text g_fadeIn mt-6">
              Photos and videos look{' '}
              <span className="text-white">more cinematic by default</span>
              , with an upgraded ISP and Pro Zoom up to 100x.
            </p>
          </div>

          <div className="flex-1 flex justify-center flex-col g_fadeIn">
            <p className="hiw-text">New</p>
            <p className="hiw-bigtext">Tensor G5</p>
            <p className="hiw-text">with Gemini AI</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
