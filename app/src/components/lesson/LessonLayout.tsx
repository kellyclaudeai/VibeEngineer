'use client'

/**
 * LessonLayout Component
 * 
 * Responsive layout wrapper for lesson page:
 * - Desktop (≥1440px): 3-column layout (video 40%, code 40%, sidebar 20%)
 * - Tablet (768-1439px): 2-column layout (video+code stacked, sidebar right)
 * - Mobile (<768px): Tabbed layout (Video / Code / Progress tabs)
 */

import { useState, useCallback, ReactNode } from 'react'

interface LessonLayoutProps {
  videoSection: ReactNode
  codeSection: ReactNode
  sidebarSection: ReactNode
  className?: string
}

type MobileTab = 'video' | 'code' | 'progress'

export function LessonLayout({
  videoSection,
  codeSection,
  sidebarSection,
  className = '',
}: LessonLayoutProps) {
  const [activeTab, setActiveTab] = useState<MobileTab>('video')
  const [splitView, setSplitView] = useState(true) // Desktop: side-by-side vs stacked
  
  return (
    <>
      {/* Desktop Layout (≥1440px): 3-column grid */}
      <div className={`hidden xl:grid xl:grid-cols-[2fr_2fr_1fr] gap-4 h-full ${className}`}>
        {/* Left: Video Player */}
        <section 
          className="overflow-y-auto bg-dark-lighter rounded-lg"
          aria-label="Video player section"
        >
          {videoSection}
        </section>
        
        {/* Center: Code Editor */}
        <section 
          className="overflow-y-auto bg-dark-lighter rounded-lg"
          aria-label="Code editor section"
        >
          {codeSection}
        </section>
        
        {/* Right: Progress Sidebar (sticky, scrolls independently) */}
        <aside 
          className="sticky top-0 h-screen overflow-y-auto bg-dark-lighter rounded-lg"
          aria-label="Progress sidebar"
        >
          {sidebarSection}
        </aside>
      </div>
      
      {/* Tablet Layout (768-1439px): 2-column grid */}
      <div className="hidden md:grid md:grid-cols-[2fr_1fr] xl:hidden gap-4 h-full">
        {/* Left column: Video + Code stacked */}
        <div className="space-y-4 overflow-y-auto">
          {/* Video */}
          <section 
            className="bg-dark-lighter rounded-lg"
            aria-label="Video player section"
          >
            {videoSection}
          </section>
          
          {/* Code */}
          <section 
            className="bg-dark-lighter rounded-lg"
            aria-label="Code editor section"
          >
            {codeSection}
          </section>
        </div>
        
        {/* Right column: Sidebar (sticky) */}
        <aside 
          className="sticky top-0 h-screen overflow-y-auto bg-dark-lighter rounded-lg"
          aria-label="Progress sidebar"
        >
          {sidebarSection}
        </aside>
      </div>
      
      {/* Mobile Layout (<768px): Tabbed interface */}
      <div className="md:hidden flex flex-col h-full">
        {/* Tab Navigation */}
        <div 
          className="flex border-b border-neutral-700 bg-dark-lighter"
          role="tablist"
          aria-label="Lesson content tabs"
        >
          <button
            role="tab"
            aria-selected={activeTab === 'video'}
            aria-controls="video-panel"
            onClick={() => setActiveTab('video')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${
              activeTab === 'video'
                ? 'text-purple-400 bg-dark'
                : 'text-text-secondary hover:text-text-primary hover:bg-neutral-800'
            }`}
          >
            Video
            {activeTab === 'video' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
            )}
          </button>
          
          <button
            role="tab"
            aria-selected={activeTab === 'code'}
            aria-controls="code-panel"
            onClick={() => setActiveTab('code')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${
              activeTab === 'code'
                ? 'text-purple-400 bg-dark'
                : 'text-text-secondary hover:text-text-primary hover:bg-neutral-800'
            }`}
          >
            Code
            {activeTab === 'code' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
            )}
          </button>
          
          <button
            role="tab"
            aria-selected={activeTab === 'progress'}
            aria-controls="progress-panel"
            onClick={() => setActiveTab('progress')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${
              activeTab === 'progress'
                ? 'text-purple-400 bg-dark'
                : 'text-text-secondary hover:text-text-primary hover:bg-neutral-800'
            }`}
          >
            Progress
            {activeTab === 'progress' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
            )}
          </button>
        </div>
        
        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          <div
            id="video-panel"
            role="tabpanel"
            aria-labelledby="video-tab"
            hidden={activeTab !== 'video'}
            className={activeTab === 'video' ? 'p-4' : 'hidden'}
          >
            {videoSection}
          </div>
          
          <div
            id="code-panel"
            role="tabpanel"
            aria-labelledby="code-tab"
            hidden={activeTab !== 'code'}
            className={activeTab === 'code' ? 'p-4' : 'hidden'}
          >
            {codeSection}
          </div>
          
          <div
            id="progress-panel"
            role="tabpanel"
            aria-labelledby="progress-tab"
            hidden={activeTab !== 'progress'}
            className={activeTab === 'progress' ? 'p-4' : 'hidden'}
          >
            {sidebarSection}
          </div>
        </div>
      </div>
    </>
  )
}
