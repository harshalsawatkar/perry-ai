import Portfolio from '@/components/portfolio'
import { cms } from '@/lib/cms'
import {
  defaultPipeline,
  defaultRates,
  defaultStudioStack,
  horizontalProjects,
  verticalProjects,
  type PortfolioProject,
} from '@/lib/portfolio-data'

export default async function Page() {
  const catalog = await cms.getEntry('catalog', 'portfolio')
  const cmsProjects = catalog?.data.projects
  const projects = Array.isArray(cmsProjects) && cmsProjects.length > 0
    ? cmsProjects as PortfolioProject[]
    : [...horizontalProjects, ...verticalProjects]
  const pipeline = catalog?.data.pipeline?.length ? catalog.data.pipeline : defaultPipeline
  const rates = catalog?.data.rates?.length ? catalog.data.rates : defaultRates
  const studioStack = catalog?.data.studioStack?.length ? catalog.data.studioStack : defaultStudioStack
  return <Portfolio projects={projects} pipeline={pipeline} rates={rates} studioStack={studioStack} />
}
