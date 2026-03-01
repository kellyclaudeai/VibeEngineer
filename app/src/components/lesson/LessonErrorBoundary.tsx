'use client'

/**
 * LessonErrorBoundary Component
 * 
 * Error boundary wrapper for individual lesson components
 * Catches errors in VideoPlayer, CodeEditor, or ProgressSidebar
 */

import React, { Component, ReactNode } from 'react'
import { ComponentError } from './ComponentError'

interface Props {
  children: ReactNode
  componentName: string
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void
}

interface State {
  hasError: boolean
  error: Error | null
}

export class LessonErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
    }
  }
  
  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    }
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`Error in ${this.props.componentName}:`, error, errorInfo)
    
    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }
  
  resetErrorBoundary = () => {
    this.setState({
      hasError: false,
      error: null,
    })
  }
  
  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided, otherwise use default ComponentError
      if (this.props.fallback) {
        return this.props.fallback
      }
      
      return (
        <ComponentError
          name={this.props.componentName}
          error={this.state.error || undefined}
          resetErrorBoundary={this.resetErrorBoundary}
        />
      )
    }
    
    return this.props.children
  }
}
