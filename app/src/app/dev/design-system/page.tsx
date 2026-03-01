'use client'

import { useState } from 'react'
import {
  Button,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Badge,
  Input,
  Select,
  Textarea,
  Checkbox,
  Radio,
  Switch,
  Tooltip,
  Modal,
  Toast,
  ToastContainer,
} from '@/components/ui'

export default function DesignSystemPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastType, setToastType] = useState<'success' | 'error' | 'info' | 'warning'>('success')

  const colors = [
    { name: 'Purple 400', class: 'bg-purple-400', hex: '#c084fc' },
    { name: 'Purple 500', class: 'bg-purple-500', hex: '#a78bfa' },
    { name: 'Purple 600', class: 'bg-purple-600', hex: '#9333ea' },
    { name: 'Blue 400', class: 'bg-blue-400', hex: '#60a5fa' },
    { name: 'Blue 500', class: 'bg-blue-500', hex: '#3b82f6' },
    { name: 'Success', class: 'bg-success-500', hex: '#10b981' },
    { name: 'Error', class: 'bg-error-500', hex: '#ef4444' },
    { name: 'Warning', class: 'bg-warning-500', hex: '#f59e0b' },
    { name: 'Info', class: 'bg-info-500', hex: '#06b6d4' },
  ]

  const backgroundColors = [
    { name: 'Primary', class: 'bg-bg-primary', hex: '#0a0a14' },
    { name: 'Secondary', class: 'bg-bg-secondary', hex: '#1a1a2e' },
    { name: 'Tertiary', class: 'bg-bg-tertiary', hex: '#2a2a3e' },
  ]

  const textColors = [
    { name: 'Primary', class: 'text-text-primary', hex: '#ffffff' },
    { name: 'Secondary', class: 'text-text-secondary', hex: '#e0e0e0' },
    { name: 'Tertiary', class: 'text-text-tertiary', hex: '#a0a0a0' },
    { name: 'Muted', class: 'text-text-muted', hex: '#606060' },
  ]

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="border-b border-white/10 bg-bg-secondary sticky top-0 z-40 backdrop-blur-sm">
        <div className="container py-6">
          <h1 className="text-4xl font-extrabold gradient-text">VibeEngineer Design System</h1>
          <p className="mt-2 text-text-tertiary">
            Comprehensive component library and design tokens showcase
          </p>
        </div>
      </header>

      <div className="container py-12 space-y-16">
        {/* Color Palette */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Color Palette</h2>
          
          <div className="space-y-8">
            {/* Brand Colors */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">Brand Colors</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {colors.map((color) => (
                  <div key={color.name} className="space-y-2">
                    <div className={`h-24 rounded-lg ${color.class} border border-white/10`} />
                    <p className="text-sm font-medium text-text-secondary">{color.name}</p>
                    <p className="text-xs font-mono text-text-muted">{color.hex}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Background Colors */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">Background Colors</h3>
              <div className="grid grid-cols-3 gap-4">
                {backgroundColors.map((color) => (
                  <div key={color.name} className="space-y-2">
                    <div className={`h-24 rounded-lg ${color.class} border border-white/20`} />
                    <p className="text-sm font-medium text-text-secondary">{color.name}</p>
                    <p className="text-xs font-mono text-text-muted">{color.hex}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Text Colors */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">Text Colors</h3>
              <div className="space-y-3 bg-bg-secondary p-6 rounded-lg">
                {textColors.map((color) => (
                  <div key={color.name} className="flex items-center justify-between">
                    <p className={`text-lg ${color.class}`}>
                      The quick brown fox jumps over the lazy dog
                    </p>
                    <span className="text-xs font-mono text-text-muted ml-4">{color.hex}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Typography */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Typography</h2>
          
          <Card variant="bordered">
            <CardContent className="space-y-4">
              <div>
                <h1 className="text-5xl font-extrabold text-text-primary">Heading 1 (48px)</h1>
                <code className="text-xs text-text-muted">text-5xl font-extrabold</code>
              </div>
              
              <div>
                <h2 className="text-4xl font-bold text-text-primary">Heading 2 (36px)</h2>
                <code className="text-xs text-text-muted">text-4xl font-bold</code>
              </div>
              
              <div>
                <h3 className="text-3xl font-bold text-text-primary">Heading 3 (28px)</h3>
                <code className="text-xs text-text-muted">text-3xl font-bold</code>
              </div>
              
              <div>
                <h4 className="text-xl font-semibold text-text-primary">Heading 4 (20px)</h4>
                <code className="text-xs text-text-muted">text-xl font-semibold</code>
              </div>
              
              <div>
                <h5 className="text-lg font-semibold text-text-primary">Heading 5 (18px)</h5>
                <code className="text-xs text-text-muted">text-lg font-semibold</code>
              </div>
              
              <div>
                <h6 className="text-base font-semibold text-text-primary">Heading 6 (16px)</h6>
                <code className="text-xs text-text-muted">text-base font-semibold</code>
              </div>
              
              <div className="pt-4 border-t border-white/10">
                <p className="text-base text-text-secondary leading-relaxed">
                  Body text (16px): Lorem ipsum dolor sit amet, consectetur adipiscing elit. 
                  Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
                  This is optimized for readability with 1.6 line height.
                </p>
                <code className="text-xs text-text-muted">text-base</code>
              </div>
              
              <div>
                <p className="text-sm text-text-tertiary">
                  Small text (14px): Helper text and captions
                </p>
                <code className="text-xs text-text-muted">text-sm</code>
              </div>
              
              <div>
                <code className="font-mono text-sm bg-white/5 px-2 py-1 rounded">
                  const greeting = &apos;Hello, World!&apos;
                </code>
                <p className="text-xs text-text-muted mt-1">font-mono</p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Buttons */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Buttons</h2>
          
          <div className="space-y-6">
            {/* Variants */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">Variants</h3>
              <div className="flex flex-wrap gap-4">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="success">Success</Button>
                <Button variant="danger">Danger</Button>
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">Sizes</h3>
              <div className="flex flex-wrap items-center gap-4">
                <Button size="small">Small</Button>
                <Button size="medium">Medium</Button>
                <Button size="large">Large</Button>
              </div>
            </div>

            {/* States */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">States</h3>
              <div className="flex flex-wrap gap-4">
                <Button>Normal</Button>
                <Button isLoading>Loading</Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>
          </div>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Badges</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">Variants</h3>
              <div className="flex flex-wrap gap-3">
                <Badge variant="primary">Primary</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="info">Info</Badge>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4 text-text-secondary">Sizes</h3>
              <div className="flex flex-wrap items-center gap-3">
                <Badge size="sm">Small</Badge>
                <Badge size="md">Medium</Badge>
                <Badge size="lg">Large</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Cards */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Cards</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card variant="default">
              <CardHeader>
                <h3 className="text-lg font-semibold">Default Card</h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-text-tertiary">
                  Basic card with subtle background and border.
                </p>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <h3 className="text-lg font-semibold">Elevated Card</h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-text-tertiary">
                  Card with medium shadow for emphasis.
                </p>
              </CardContent>
            </Card>

            <Card variant="bordered">
              <CardHeader>
                <h3 className="text-lg font-semibold">Bordered Card</h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-text-tertiary">
                  Card with purple border accent.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card variant="default" className="mt-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Card with Footer</h3>
                <Badge variant="success">Completed</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-tertiary mb-4">
                This card demonstrates header, content, and footer sections.
              </p>
            </CardContent>
            <CardFooter>
              <div className="flex gap-3">
                <Button size="small">Action</Button>
                <Button variant="secondary" size="small">Cancel</Button>
              </div>
            </CardFooter>
          </Card>
        </section>

        {/* Form Components */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Form Components</h2>
          
          <Card variant="default">
            <CardContent>
              <form className="space-y-6">
                {/* Input */}
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  helperText="We'll never share your email"
                  isRequired
                />

                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  error="Password must be at least 8 characters"
                />

                {/* Select */}
                <Select
                  label="Choose a track"
                  options={[
                    { value: '', label: 'Select an option' },
                    { value: 'full-stack', label: 'Full-Stack Development' },
                    { value: 'ios', label: 'iOS Development' },
                  ]}
                  isRequired
                />

                {/* Textarea */}
                <Textarea
                  label="Additional Notes"
                  rows={4}
                  placeholder="Tell us more about your goals..."
                  helperText="Optional: Share your learning objectives"
                />

                {/* Checkbox */}
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-text-secondary">Preferences</p>
                  <Checkbox label="Subscribe to newsletter" />
                  <Checkbox label="Enable email notifications" />
                  <Checkbox label="I agree to the terms and conditions" />
                </div>

                {/* Radio */}
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-text-secondary">Experience Level</p>
                  <Radio name="experience" label="Beginner" value="beginner" />
                  <Radio name="experience" label="Intermediate" value="intermediate" />
                  <Radio name="experience" label="Advanced" value="advanced" />
                </div>

                {/* Switch */}
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-text-secondary">Settings</p>
                  <Switch label="Dark mode (always on)" />
                  <Switch label="Auto-save progress" />
                </div>

                {/* Submit */}
                <div className="pt-4 flex gap-3">
                  <Button type="submit">Submit Form</Button>
                  <Button type="button" variant="secondary">Reset</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        {/* Tooltips */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Tooltips</h2>
          
          <div className="flex flex-wrap gap-4">
            <Tooltip content="Top tooltip" position="top">
              <Button variant="secondary">Hover (Top)</Button>
            </Tooltip>
            
            <Tooltip content="Bottom tooltip" position="bottom">
              <Button variant="secondary">Hover (Bottom)</Button>
            </Tooltip>
            
            <Tooltip content="Left tooltip" position="left">
              <Button variant="secondary">Hover (Left)</Button>
            </Tooltip>
            
            <Tooltip content="Right tooltip" position="right">
              <Button variant="secondary">Hover (Right)</Button>
            </Tooltip>
          </div>
        </section>

        {/* Modal */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Modal</h2>
          
          <div className="flex flex-wrap gap-4">
            <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
          </div>

          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Example Modal"
            description="This is a demo modal with focus trap, click outside to close, and escape key support."
            size="md"
          >
            <div className="space-y-4">
              <p className="text-text-secondary">
                Modal content goes here. Try pressing Tab to cycle through focusable elements,
                Escape to close, or click outside the modal.
              </p>
              
              <Input label="Name" placeholder="Enter your name" />
              
              <div className="flex gap-3 pt-4">
                <Button onClick={() => setIsModalOpen(false)}>Confirm</Button>
                <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Modal>
        </section>

        {/* Toast */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Toast Notifications</h2>
          
          <div className="flex flex-wrap gap-4">
            <Button
              variant="success"
              onClick={() => {
                setToastType('success')
                setShowToast(true)
              }}
            >
              Success Toast
            </Button>
            
            <Button
              variant="danger"
              onClick={() => {
                setToastType('error')
                setShowToast(true)
              }}
            >
              Error Toast
            </Button>
            
            <Button
              variant="secondary"
              onClick={() => {
                setToastType('info')
                setShowToast(true)
              }}
            >
              Info Toast
            </Button>
            
            <Button
              onClick={() => {
                setToastType('warning')
                setShowToast(true)
              }}
            >
              Warning Toast
            </Button>
          </div>

          <ToastContainer position="top-right">
            {showToast && (
              <Toast
                type={toastType}
                message={`${toastType.charAt(0).toUpperCase() + toastType.slice(1)} notification`}
                description="This toast will auto-dismiss in 3 seconds"
                duration={3000}
                onClose={() => setShowToast(false)}
              />
            )}
          </ToastContainer>
        </section>

        {/* Spacing */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Spacing System (4px Grid)</h2>
          
          <Card variant="default">
            <CardContent>
              <div className="space-y-2">
                {[1, 2, 3, 4, 6, 8, 12, 16, 20].map((space) => (
                  <div key={space} className="flex items-center gap-4">
                    <code className="text-sm font-mono text-text-muted w-20">space-{space}</code>
                    <div className={`h-6 bg-purple-500 rounded`} style={{ width: `${space * 4}px` }} />
                    <span className="text-sm text-text-tertiary">{space * 4}px</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Shadows */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Shadows & Elevation</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-bg-secondary rounded-lg p-6 shadow-[var(--shadow-low)]">
              <p className="text-sm font-semibold text-text-secondary">Low</p>
              <code className="text-xs text-text-muted">shadow-low</code>
            </div>
            
            <div className="bg-bg-secondary rounded-lg p-6 shadow-[var(--shadow-medium)]">
              <p className="text-sm font-semibold text-text-secondary">Medium</p>
              <code className="text-xs text-text-muted">shadow-medium</code>
            </div>
            
            <div className="bg-bg-secondary rounded-lg p-6 shadow-[var(--shadow-high)]">
              <p className="text-sm font-semibold text-text-secondary">High</p>
              <code className="text-xs text-text-muted">shadow-high</code>
            </div>
            
            <div className="bg-bg-secondary rounded-lg p-6 shadow-[var(--shadow-glow-purple)]">
              <p className="text-sm font-semibold text-text-secondary">Purple Glow</p>
              <code className="text-xs text-text-muted">shadow-glow-purple</code>
            </div>
          </div>
        </section>

        {/* Border Radius */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-text-primary">Border Radius</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-500 rounded-[4px] mx-auto mb-2" />
              <p className="text-sm font-semibold text-text-secondary">Small</p>
              <code className="text-xs text-text-muted">4px</code>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-500 rounded-lg mx-auto mb-2" />
              <p className="text-sm font-semibold text-text-secondary">Medium</p>
              <code className="text-xs text-text-muted">8px</code>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-500 rounded-xl mx-auto mb-2" />
              <p className="text-sm font-semibold text-text-secondary">Large</p>
              <code className="text-xs text-text-muted">12px</code>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-500 rounded-2xl mx-auto mb-2" />
              <p className="text-sm font-semibold text-text-secondary">XL</p>
              <code className="text-xs text-text-muted">16px</code>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-500 rounded-full mx-auto mb-2" />
              <p className="text-sm font-semibold text-text-secondary">Full</p>
              <code className="text-xs text-text-muted">9999px</code>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-bg-secondary mt-24">
        <div className="container py-8">
          <p className="text-sm text-text-muted text-center">
            VibeEngineer Design System v1.0 · Built with Tailwind CSS 4 & React
          </p>
        </div>
      </footer>
    </div>
  )
}
