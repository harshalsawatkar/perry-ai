import { CinemaHero } from '@/components/cinema-hero'
import { DynamicIslandHeader } from '@/components/dynamic-island-header'
import { StatementManifesto } from '@/components/statement-manifesto'
import { CursorProvider } from '@/components/spatial-cursor'
import { MediaAudioProvider } from '@/components/media-audio'
import { HorizontalFilmsSection, VerticalReelsDeck } from '@/components/portfolio-showcases'
import { TestimonialsSection } from '@/components/testimonials-section'
import { StageManagerProvider } from '@/components/stage-manager-player'
import { PortfolioBottom } from '@/components/portfolio-bottom'
import { SmoothScroll } from '@/components/smooth-scroll'
import {
  buildBtsProjects,
  heroBackgroundProject,
  islandReelProject,
  portfolioTestimonials,
  type PipelineStep,
  type PortfolioProject,
  type RatePlan,
} from '@/lib/portfolio-data'
import { sortProjectsByOrder } from '@/lib/cms-schema'

type PortfolioProps = {
  projects: PortfolioProject[]
  heroVideo?: PortfolioProject
  islandReel?: PortfolioProject
  pipeline: PipelineStep[]
  rates: RatePlan[]
  studioStack: string[]
}

export default function Portfolio({
  projects,
  heroVideo,
  islandReel,
  pipeline,
  rates,
  studioStack,
}: PortfolioProps) {
  const catalog = Array.isArray(projects) ? sortProjectsByOrder(projects) : []
  const films = catalog.filter((project) => project.aspect === '16:9')
  const reels = catalog.filter((project) => project.aspect === '9:16')
  const heroProject = heroVideo ?? catalog.find((project) => project.id === heroBackgroundProject.id) ?? heroBackgroundProject
  const islandProject = islandReel ?? catalog.find((project) => project.id === islandReelProject.id) ?? islandReelProject
  const btsProjects = buildBtsProjects(pipeline)

  return (
    <SmoothScroll>
      <CursorProvider>
        <MediaAudioProvider>
          <StageManagerProvider header={<DynamicIslandHeader projects={films} reelProject={islandProject} />}>
            <main className="portfolio-root font-sans">
              <CinemaHero heroProject={heroProject} proofCount={films.length + reels.length}>
                <StatementManifesto />
              </CinemaHero>
              <HorizontalFilmsSection projects={catalog} />
              <VerticalReelsDeck projects={catalog} />
              <TestimonialsSection items={portfolioTestimonials} />
              <PortfolioBottom pipeline={pipeline} rates={rates} studioStack={studioStack} serviceProjects={btsProjects} />
            </main>
          </StageManagerProvider>
        </MediaAudioProvider>
      </CursorProvider>
    </SmoothScroll>
  )
}
