import Portfolio from '@/components/portfolio'
import { cms } from '@/lib/cms'
import {
  defaultPipeline,
  defaultRates,
  defaultStudioStack,
  heroBackgroundProject,
  horizontalProjects,
  islandReelProject,
  verticalProjects,
  type PipelineStep,
  type PortfolioProject,
} from '@/lib/portfolio-data'
import { sortProjectsByOrder } from '@/lib/cms-schema'

export default async function Page() {
  const catalog = await cms.getEntry('catalog', 'portfolio')
  const cmsProjects = catalog?.data.projects
  const rawProjects = Array.isArray(cmsProjects) && cmsProjects.length > 0
    ? (cmsProjects as PortfolioProject[])
    : [...horizontalProjects, ...verticalProjects]
  const projects = sortProjectsByOrder(rawProjects)
  const heroVideo = (catalog?.data.heroVideo as PortfolioProject | undefined) ?? heroBackgroundProject
  const islandReel = (catalog?.data.islandReel as PortfolioProject | undefined) ?? islandReelProject
  const pipeline = catalog?.data.pipeline?.length ? (catalog.data.pipeline as PipelineStep[]) : defaultPipeline
  const rates = catalog?.data.rates?.length ? catalog.data.rates : defaultRates
  const studioStack = catalog?.data.studioStack?.length ? catalog.data.studioStack : defaultStudioStack

  return (
    <Portfolio
      projects={projects}
      heroVideo={heroVideo}
      islandReel={islandReel}
      pipeline={pipeline}
      rates={rates}
      studioStack={studioStack}
    />
  )
}
