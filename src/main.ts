import './style.css' // Note: Vite default uses style.css, but I created index.css. I'll rename my file or update this.
import { Globe } from './globe';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

class App {
  private lenis!: Lenis;
  private networkGlobe!: Globe;
  constructor() {
    this.initSmoothScroll();
    this.initNetworkGlobe();
    this.initAnimations();
    this.initNavbar();
    this.initHeroSlider();
  }

  private initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length === 0) return;

    let currentSlide = 0;
    setInterval(() => {
      slides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add('active');
    }, 3000);
  }

  private initSmoothScroll() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    const raf = (time: number) => {
      this.lenis.raf(time);
      requestAnimationFrame(raf);
    };

    requestAnimationFrame(raf);
  }

  private initNetworkGlobe() {
    this.networkGlobe = new Globe('network-globe');
    
    // City Coordinates
    const cities = {
      dubai: { lat: 25.2048, lng: 55.2708 },
      newYork: { lat: 40.7128, lng: -74.0060 },
      london: { lat: 51.5074, lng: -0.1278 },
      tokyo: { lat: 35.6762, lng: 139.6503 },
      singapore: { lat: 1.3521, lng: 103.8198 },
      paris: { lat: 48.8566, lng: 2.3522 }
    };

    this.networkGlobe.addFlightPath(cities.dubai, cities.london);
    this.networkGlobe.addFlightPath(cities.london, cities.newYork);
    this.networkGlobe.addFlightPath(cities.dubai, cities.tokyo);
    this.networkGlobe.addFlightPath(cities.tokyo, cities.singapore);
    this.networkGlobe.addFlightPath(cities.paris, cities.newYork);
    this.networkGlobe.addFlightPath(cities.dubai, cities.paris);
  }

  private initAnimations() {
    // Reveal animations
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach((el) => {
      gsap.fromTo(el, 
        { 
          opacity: 0, 
          y: 50 
        }, 
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
          }
        }
      );
    });

    // Aircraft Transformation Animation
    const plane = document.querySelector('.layer-plane');
    const blueprint = document.querySelector('.layer-blueprint');
    const interior = document.querySelector('.layer-interior');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#showcase',
        start: 'top 20%',
        end: 'bottom 20%',
        scrub: 1,
        pin: true
      }
    });

    tl.to(plane, { opacity: 0, duration: 1 })
      .to(blueprint, { opacity: 1, duration: 1 }, '<')
      .to(blueprint, { opacity: 0, duration: 1, delay: 1 })
      .to(interior, { opacity: 1, duration: 1 }, '<');

    // Aircraft Showcase Cards
    const infoBlocks = document.querySelectorAll('.info-block');
    infoBlocks.forEach((block) => {
      block.addEventListener('mouseenter', () => {
        gsap.to(block, { scale: 1.1, color: '#F5C77A', duration: 0.3 });
      });
      block.addEventListener('mouseleave', () => {
        gsap.to(block, { scale: 1, color: '#E8E1D8', duration: 0.3 });
      });
    });

    this.initAircraftSelection();
  }

  private initAircraftSelection() {
    const options = document.querySelectorAll('.aircraft-option');
    const hiddenInput = document.getElementById('aircraft-preference') as HTMLInputElement;

    options.forEach((option) => {
      option.addEventListener('click', () => {
        options.forEach((opt) => opt.classList.remove('active'));
        option.classList.add('active');
        hiddenInput.value = option.getAttribute('data-value') || '';
        
        // Visual feedback
        gsap.to(option, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1 });
      });
    });
  }

  private initNavbar() {
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar?.classList.add('scrolled');
        gsap.to(navbar, { backgroundColor: 'rgba(11, 11, 11, 0.8)', padding: '0.5rem 2rem', duration: 0.3 });
      } else {
        navbar?.classList.remove('scrolled');
        gsap.to(navbar, { backgroundColor: 'rgba(255, 255, 255, 0.03)', padding: '0.75rem 2rem', duration: 0.3 });
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
