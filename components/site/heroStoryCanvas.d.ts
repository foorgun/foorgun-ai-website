export type HeroStoryHandle = {
  duration: number
  width: number
  height: number
  render(t: number): void
  setPaused(paused: boolean): void
  destroy(): void
}

export function mountHeroStory(
  canvas: HTMLCanvasElement,
  options?: {
    variant?: "hero" | "compact" | "film"
    lang?: "de" | "en"
    figures?: boolean
    fontDisplay?: string
    fontBody?: string
    fontLogo?: string
    background?: string
    startAt?: number
    manual?: boolean
  },
): HeroStoryHandle
