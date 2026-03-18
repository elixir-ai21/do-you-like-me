"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import confetti from "canvas-confetti"
import { Heart } from "lucide-react"

export default function LovePage() {
  const [showCelebration, setShowCelebration] = useState(false)
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 })
  const [isNoButtonMoved, setIsNoButtonMoved] = useState(false)
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const fireConfetti = useCallback(() => {
    const duration = 3000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 }

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

    const interval = window.setInterval(() => {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ["#ff69b4", "#ff1493", "#ff6b6b", "#ffd700", "#ff85a2"],
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ["#ff69b4", "#ff1493", "#ff6b6b", "#ffd700", "#ff85a2"],
      })
    }, 250)
  }, [])

  const handleYesClick = () => {
    setShowCelebration(true)
    fireConfetti()
  }

  const moveNoButton = useCallback(() => {
    if (!containerRef.current || !noButtonRef.current) return;
  
    const container = containerRef.current.getBoundingClientRect();
    const button = noButtonRef.current.getBoundingClientRect();
  
    // 1. 이동 거리 (한 번에 80px 정도 슥- 이동)
    const moveDistance = 80;
    const angle = Math.random() * Math.PI * 2;
  
    // 2. 현재 위치 기준 새로운 좌표 계산
    let newX = noButtonPosition.x + Math.cos(angle) * moveDistance;
    let newY = noButtonPosition.y + Math.sin(angle) * moveDistance;
  
    // 3. 컨테이너 경계 계산 (중앙 0,0 기준일 때)
    const maxX = (container.width - button.width) / 2 - 10;
    const maxY = (container.height - button.height) / 2 - 10;
  
    // 4. 화면 밖으로 나가지 않게 가두기 (Clamp)
    newX = Math.max(-maxX, Math.min(maxX, newX));
    newY = Math.max(-maxY, Math.min(maxY, newY));
  
    setNoButtonPosition({ x: newX, y: newY });
    setIsNoButtonMoved(true);
  }, [noButtonPosition]);
  
  // 마우스가 근처에 오면 실행되는 감지 로직
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!noButtonRef.current) return;
  
      const button = noButtonRef.current.getBoundingClientRect();
      const buttonCenterX = button.left + button.width / 2;
      const buttonCenterY = button.top + button.height / 2;
  
      // 마우스와 버튼 중심 사이의 거리 계산
      const distance = Math.sqrt(
        Math.pow(e.clientX - buttonCenterX, 2) + 
        Math.pow(e.clientY - buttonCenterY, 2)
      );
  
      // 150px 근처까지 오면 버튼이 도망감 (수치 조절 가능)
      if (distance < 150) {
        moveNoButton();
      }
    };
  
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [moveNoButton]);

  // 마우스가 버튼에 가까워지면 도망
  const handleNoButtonMouseMove = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!noButtonRef.current) return

      const button = noButtonRef.current.getBoundingClientRect()
      const buttonCenterX = button.left + button.width / 2
      const buttonCenterY = button.top + button.height / 2

      let clientX: number, clientY: number

      if ("touches" in e) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      } else {
        clientX = e.clientX
        clientY = e.clientY
      }

      const distance = Math.sqrt(
        Math.pow(clientX - buttonCenterX, 2) + Math.pow(clientY - buttonCenterY, 2)
      )

      // 버튼에서 80px 이내로 접근하면 도망
      if (distance < 80) {
        moveNoButton()
      }
    },
    [moveNoButton]
  )

  // 터치 이벤트 핸들러
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (!noButtonRef.current) return

      const button = noButtonRef.current.getBoundingClientRect()
      const buttonCenterX = button.left + button.width / 2
      const buttonCenterY = button.top + button.height / 2

      const touch = e.touches[0]
      const distance = Math.sqrt(
        Math.pow(touch.clientX - buttonCenterX, 2) + Math.pow(touch.clientY - buttonCenterY, 2)
      )

      if (distance < 100) {
        moveNoButton()
      }
    }

    document.addEventListener("touchmove", handleTouchMove, { passive: true })
    return () => document.removeEventListener("touchmove", handleTouchMove)
  }, [moveNoButton])

  if (showCelebration) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden">
        <FloatingHearts />
        <div className="text-center z-10 animate-in fade-in zoom-in duration-500">
          <div className="text-7xl md:text-9xl mb-6 animate-bounce">
            <Heart className="w-24 h-24 md:w-32 md:h-32 mx-auto text-primary fill-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4 text-balance">
            알고 있었어!
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground">
            나도 좋아해 💕
          </p>
        </div>
      </main>
    )
  }

  return (
    <main
      ref={containerRef}
      className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden"
      onMouseMove={handleNoButtonMouseMove}
      onTouchMove={handleNoButtonMouseMove}
    >
      <FloatingHearts />

      <div className="text-center z-10 px-4">
        <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Heart className="w-16 h-16 md:w-20 md:h-20 mx-auto text-primary fill-primary mb-6 animate-pulse" />
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground tracking-tight text-balance">
            나 좋아해?
          </h1>
        </div>

        <div className="flex items-center justify-center gap-4 mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
          <button
            onClick={handleYesClick}
            className="px-10 py-4 md:px-14 md:py-5 text-lg md:text-xl font-semibold rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 ease-out"
          >
            Yes
          </button>

          <button
            ref={noButtonRef}
            onMouseEnter={moveNoButton}
            onTouchStart={moveNoButton}
            style={{
              transform: isNoButtonMoved
                ? `translate(${noButtonPosition.x}px, ${noButtonPosition.y}px)`
                : "none",
              transition: "transform 0.2s ease-out",
            }}
            className="px-10 py-4 md:px-14 md:py-5 text-lg md:text-xl font-semibold rounded-full bg-secondary text-secondary-foreground border-2 border-border shadow-md hover:shadow-lg transition-all duration-200 ease-out"
          >
            No
          </button>
        </div>
      </div>
    </main>
  )
}

function FloatingHearts() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(15)].map((_, i) => (
        <div
          key={i}
          className="absolute animate-float opacity-20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${15 + Math.random() * 10}s`,
          }}
        >
          <Heart
            className="text-primary fill-primary"
            style={{
              width: `${20 + Math.random() * 30}px`,
              height: `${20 + Math.random() * 30}px`,
            }}
          />
        </div>
      ))}
    </div>
  )
}
