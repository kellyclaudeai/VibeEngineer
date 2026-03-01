/**
 * Progress Mutation Hooks
 * 
 * React Query mutation hooks for updating user progress with optimistic updates.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { post } from '../client'
import { toast } from '@/lib/toast/toastManager'

interface VideoProgressUpdate {
  lessonId: string
  timestamp: number
  progressPercent: number
}

interface ExerciseSubmission {
  lessonId: string
  exerciseId: string
  answer: string | string[]
  language?: string
}

interface ExerciseResult {
  passed: boolean
  score: number
  totalTests: number
  passedTests: number
  failedTests: any[]
  feedback: string
  hint?: string
}

/**
 * Update video watch progress with optimistic UI updates
 */
export function useUpdateVideoProgress() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ lessonId, timestamp, progressPercent }: VideoProgressUpdate) =>
      post(`/api/progress/${lessonId}/video`, { timestamp, progressPercent }),
    
    // Optimistic update: immediately update UI before server confirms
    onMutate: async ({ lessonId, timestamp, progressPercent }) => {
      // Cancel ongoing queries to prevent race conditions
      await queryClient.cancelQueries({ queryKey: ['lessonProgress', lessonId] })
      
      // Snapshot previous value for rollback
      const previousProgress = queryClient.getQueryData(['lessonProgress', lessonId])
      
      // Optimistically update the cache
      queryClient.setQueryData(['lessonProgress', lessonId], (old: any) => ({
        ...old,
        videoProgress: progressPercent,
        lastVideoTimestamp: timestamp,
        status: progressPercent > 0 ? 'in_progress' : 'not_started',
      }))
      
      return { previousProgress }
    },
    
    // Rollback on error
    onError: (err, { lessonId }, context) => {
      if (context?.previousProgress) {
        queryClient.setQueryData(['lessonProgress', lessonId], context.previousProgress)
      }
      toast.error('Failed to save progress', 'Your progress could not be saved')
    },
    
    // Refetch after mutation settles (success or error)
    onSettled: (data, error, { lessonId }) => {
      queryClient.invalidateQueries({ queryKey: ['lessonProgress', lessonId] })
      queryClient.invalidateQueries({ queryKey: ['userProgress'] })
    },
  })
}

/**
 * Submit exercise answer with optimistic updates
 */
export function useSubmitExercise() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ lessonId, exerciseId, answer, language }: ExerciseSubmission) =>
      post<ExerciseResult>(`/api/progress/${lessonId}/exercise`, {
        exerciseId,
        answer,
        language,
      }),
    
    onSuccess: (result, { lessonId }) => {
      if (result.passed) {
        toast.success('Exercise passed!', result.feedback)
      } else {
        toast.warning('Not quite right', result.feedback)
      }
      
      // Invalidate progress queries
      queryClient.invalidateQueries({ queryKey: ['lessonProgress', lessonId] })
      queryClient.invalidateQueries({ queryKey: ['userProgress'] })
    },
    
    onError: (err, { lessonId }) => {
      toast.error('Submission failed', 'Could not submit your exercise')
    },
  })
}

/**
 * Mark lesson as completed
 */
export function useCompleteLesson() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (lessonId: string) =>
      post<{
        lessonCompleted: boolean
        completedAt: string
        achievements?: any[]
      }>(`/api/progress/${lessonId}/complete`, {}),
    
    onMutate: async (lessonId) => {
      await queryClient.cancelQueries({ queryKey: ['lessonProgress', lessonId] })
      
      const previousProgress = queryClient.getQueryData(['lessonProgress', lessonId])
      
      // Optimistically mark as completed
      queryClient.setQueryData(['lessonProgress', lessonId], (old: any) => ({
        ...old,
        status: 'completed',
        completedAt: new Date().toISOString(),
      }))
      
      return { previousProgress }
    },
    
    onSuccess: (result) => {
      toast.success('Lesson completed! 🎉', 'Great job! Keep up the momentum.')
      
      // Show achievement notifications
      if (result.achievements && result.achievements.length > 0) {
        result.achievements.forEach((achievement: any) => {
          toast.success(`Achievement unlocked: ${achievement.title}`, achievement.description)
        })
      }
    },
    
    onError: (err, lessonId, context) => {
      if (context?.previousProgress) {
        queryClient.setQueryData(['lessonProgress', lessonId], context.previousProgress)
      }
      toast.error('Could not complete lesson', 'Please try again')
    },
    
    onSettled: (data, error, lessonId) => {
      queryClient.invalidateQueries({ queryKey: ['lessonProgress', lessonId] })
      queryClient.invalidateQueries({ queryKey: ['userProgress'] })
      queryClient.invalidateQueries({ queryKey: ['tracks'] })
      queryClient.invalidateQueries({ queryKey: ['modules'] })
    },
  })
}

/**
 * Save code snapshot for history
 */
export function useSaveCodeSnapshot() {
  return useMutation({
    mutationFn: ({
      lessonId,
      code,
      language,
      filename,
    }: {
      lessonId: string
      code: string
      language: string
      filename?: string
    }) =>
      post<{ snapshotId: string; savedAt: string }>(
        `/api/progress/${lessonId}/save-code`,
        { code, language, filename }
      ),
    
    onSuccess: () => {
      toast.success('Code saved', 'Your work has been saved')
    },
    
    onError: () => {
      toast.error('Could not save code', 'Please try again')
    },
  })
}
