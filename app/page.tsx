import { SiteHeader } from "@/components/site-header"
import { HeroSection } from "@/components/hero-section"
import { ArchitectureSection } from "@/components/architecture-section"
import { ModulesSection } from "@/components/modules-section"
import { PipelineSection } from "@/components/pipeline-section"
import { CodeSection } from "@/components/code-section"
import { DataflowSection } from "@/components/dataflow-section"
import { RequirementsSection } from "@/components/requirements-section"
import { SiteFooter } from "@/components/site-footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <HeroSection />
      <div className="mx-auto max-w-6xl px-6">
        <hr className="border-border" />
      </div>
      <ArchitectureSection />
      <div className="mx-auto max-w-6xl px-6">
        <hr className="border-border" />
      </div>
      <ModulesSection />
      <div className="mx-auto max-w-6xl px-6">
        <hr className="border-border" />
      </div>
      <PipelineSection />
      <div className="mx-auto max-w-6xl px-6">
        <hr className="border-border" />
      </div>
      <CodeSection />
      <div className="mx-auto max-w-6xl px-6">
        <hr className="border-border" />
      </div>
      <DataflowSection />
      <div className="mx-auto max-w-6xl px-6">
        <hr className="border-border" />
      </div>
      <RequirementsSection />
      <SiteFooter />
    </main>
  )
}
