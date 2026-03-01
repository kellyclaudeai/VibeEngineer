'use client'

import React, { createContext, useContext, useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'

interface AccordionContextValue {
  openItems: Set<string>
  toggleItem: (value: string) => void
  type: 'single' | 'multiple'
}

const AccordionContext = createContext<AccordionContextValue | undefined>(undefined)

function useAccordionContext() {
  const context = useContext(AccordionContext)
  if (!context) {
    throw new Error('Accordion components must be used within Accordion')
  }
  return context
}

interface AccordionProps {
  children: React.ReactNode
  type?: 'single' | 'multiple'
  defaultValue?: string | string[]
  className?: string
}

export function Accordion({ 
  children, 
  type = 'multiple', 
  defaultValue,
  className = '' 
}: AccordionProps) {
  const [openItems, setOpenItems] = useState<Set<string>>(() => {
    if (!defaultValue) return new Set()
    return new Set(Array.isArray(defaultValue) ? defaultValue : [defaultValue])
  })

  const toggleItem = (value: string) => {
    setOpenItems(prev => {
      const next = new Set(prev)
      if (next.has(value)) {
        next.delete(value)
      } else {
        if (type === 'single') {
          next.clear()
        }
        next.add(value)
      }
      return next
    })
  }

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem, type }}>
      <div className={`accordion ${className}`}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

interface AccordionItemProps {
  children: React.ReactNode
  value: string
  className?: string
}

export function AccordionItem({ children, value, className = '' }: AccordionItemProps) {
  return (
    <div className={`accordion-item ${className}`} data-value={value}>
      {children}
    </div>
  )
}

interface AccordionTriggerProps {
  children: React.ReactNode
  className?: string
}

export function AccordionTrigger({ children, className = '' }: AccordionTriggerProps) {
  const { openItems, toggleItem } = useAccordionContext()
  const itemElement = useRef<HTMLButtonElement>(null)
  
  const value = itemElement.current?.closest('[data-value]')?.getAttribute('data-value') || ''
  const isOpen = openItems.has(value)

  return (
    <button
      ref={itemElement}
      type="button"
      className={`accordion-trigger w-full flex items-center justify-between text-left transition-colors ${className}`}
      onClick={() => toggleItem(value)}
      aria-expanded={isOpen}
    >
      {children}
      <ChevronDown 
        className={`w-5 h-5 transition-transform duration-300 ${
          isOpen ? 'rotate-180' : ''
        }`}
      />
    </button>
  )
}

interface AccordionContentProps {
  children: React.ReactNode
  className?: string
}

export function AccordionContent({ children, className = '' }: AccordionContentProps) {
  const { openItems } = useAccordionContext()
  const contentRef = useRef<HTMLDivElement>(null)
  const itemElement = contentRef.current?.closest('[data-value]')
  const value = itemElement?.getAttribute('data-value') || ''
  const isOpen = openItems.has(value)

  const [height, setHeight] = useState(0)

  useEffect(() => {
    if (contentRef.current) {
      if (isOpen) {
        setHeight(contentRef.current.scrollHeight)
      } else {
        setHeight(0)
      }
    }
  }, [isOpen])

  return (
    <div
      className="accordion-content-wrapper overflow-hidden transition-all duration-300"
      style={{ height: isOpen ? `${height}px` : '0px' }}
    >
      <div ref={contentRef} className={`accordion-content ${className}`}>
        {children}
      </div>
    </div>
  )
}
