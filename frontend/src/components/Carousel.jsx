import { useState, useEffect } from 'react'
import './Carousel.css'
const images = [
  '/cardapio/hamburgueimg.jpg',
  '/cardapio/cachorroquente img1.jpg',
  '/cardapio/combo2.jpg',
  '/cardapio/batata-frita-na-airfryer-capa.webp',
  '/cardapio/chocolate-milkshake-with-icecream-scaled.jpg'
]

function Carousel() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [isPaused])

  const goToSlide = (index) => {
    setCurrentSlide(index)
  }

  return (
    <section className="carousel">
      <button 
        className="carousel-btn prev" 
        onClick={() => setCurrentSlide((prev) => (prev - 1 + images.length) % images.length)}
      >
        &lt;
      </button>
      <div className="slides-container">
        <div 
          className="slides" 
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {images.map((img, index) => (
            <img key={index} src={img} alt={`Slide ${index + 1}`} />
          ))}
        </div>
      </div>
      <button 
        className="carousel-btn next" 
        onClick={() => setCurrentSlide((prev) => (prev + 1) % images.length)}
      >
        &gt;
      </button>
      <div className="dots">
        {images.map((_, index) => (
          <span
            key={index}
            className={index === currentSlide ? 'active' : ''}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>
    </section>
  )
}

export default Carousel

