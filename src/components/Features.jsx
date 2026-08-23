import { useGSAP } from '@gsap/react'
import React, { useRef } from 'react'
import { animateWithGsap } from '../utils/animations';
import { explore1Img, explore2Img, exploreVideo } from '../utils';
import gsap from 'gsap';

const Features = () => {
  const videoRef = useRef();

  useGSAP(() => {
    gsap.to('#exploreVideo', {
      scrollTrigger: {
        trigger: '#exploreVideo',
        toggleActions: 'play pause reverse restart',
        start: '-10% bottom',
      },
      onComplete: () => {
        videoRef.current?.play?.();
      }
    })

    animateWithGsap('#features_title', { y: 0, opacity: 1 })
    animateWithGsap(
      '.g_grow',
      { scale: 1, opacity: 1, ease: 'power1' },
      { scrub: 5.5 }
    );
    animateWithGsap(
      '.g_text',
      { y: 0, opacity: 1, ease: 'power2.inOut', duration: 1 }
    )
  }, []);

  return (
    <section className="h-full common-padding bg-zinc relative overflow-hidden">
      <div className="screen-max-width">
        <div className="mb-12 w-full">
          <h1 id="features_title" className="section-heading">Explore the full story.</h1>
        </div>
        
        <div className="flex flex-col justify-center items-center overflow-hidden">
          <div className="mt-24 mb-16 md:mt-32 md:mb-24 md:pl-24 px-5">
            <h2 className="text-5xl lg:text-7xl font-semibold">Pixel.</h2>
            <h2 className="text-5xl lg:text-7xl font-semibold">Designed with Gemini.</h2>
          </div>

          <div className="flex-center flex-col sm:px-10 w-full">
            <div className="relative h-[40vh] md:h-[50vh] w-full flex items-center rounded-3xl overflow-hidden">
              <video
                playsInline
                id="exploreVideo"
                className="w-full h-full object-cover object-center"
                preload="metadata"
                muted
                loop
                ref={videoRef}
              >
                <source src={exploreVideo} type="video/mp4" />
              </video>
            </div>

            <div className="flex flex-col w-full relative">
              <div className="feature-video-container">
                <div className="overflow-hidden flex-1 h-[40vh] md:h-[50vh] rounded-2xl">
                  <img src={explore1Img} alt="Pixel camera bar" className="feature-video g_grow" />
                </div>
                <div className="overflow-hidden flex-1 h-[40vh] md:h-[50vh] rounded-2xl">
                  <img src={explore2Img} alt="Pixel matte design" className="feature-video g_grow" />
                </div>
              </div>

              <div className="feature-text-container">
                <div className="flex-1 flex-center">
                  <p className="feature-text g_text">
                    Pixel 10 Pro is{' '}
                    <span className="text-white">
                      crafted with a matte finish and the signature camera bar
                    </span>
                    , built for a grip that feels deliberate — not slippery.
                  </p>
                </div>

                <div className="flex-1 flex-center">
                  <p className="feature-text g_text">
                    Super Actua display up to{' '}
                    <span className="text-white">
                      3300 nits peak brightness
                    </span>
                    {' '}with Gorilla Glass Victus 2 — vivid outdoors, smooth at 120 Hz.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Features
