/**
 * Note Mutation Hooks
 * 
 * React Query mutation hooks for managing notes with optimistic updates.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { get, put, del } from '../client'
import { toast } from '@/lib/toast/toastManager'
import type { LessonSummary } from './useLessons'

export interface Note {
  content: string
  updatedAt: string
}

export interface NoteSearchResult {
  lesson: LessonSummary
  noteContent: string
  matchedSnippet: string
}

/**
 * Fetch notes for a specific lesson
 */
export function useLessonNotes(lessonId: string) {
  return useQuery({
    queryKey: ['notes', lessonId],
    queryFn: () => get<{ notes: Note | null }>(`/api/notes/${lessonId}`).then(data => data.notes),
    enabled: !!lessonId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Search all notes
 */
export function useSearchNotes(query: string) {
  return useQuery({
    queryKey: ['notes', 'search', query],
    queryFn: () => get<{ results: NoteSearchResult[] }>(`/api/notes/search?q=${encodeURIComponent(query)}`).then(data => data.results),
    enabled: query.length >= 3, // Only search if query is at least 3 chars
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

/**
 * Update/create notes for a lesson with optimistic update
 */
export function useUpdateNotes() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ lessonId, content }: { lessonId: string; content: string }) =>
      put<{ notes: Note }>(`/api/notes/${lessonId}`, { content }),
    
    onMutate: async ({ lessonId, content }) => {
      // Cancel ongoing queries
      await queryClient.cancelQueries({ queryKey: ['notes', lessonId] })
      
      // Snapshot previous state
      const previousNotes = queryClient.getQueryData(['notes', lessonId])
      
      // Optimistically update cache
      queryClient.setQueryData(['notes', lessonId], {
        content,
        updatedAt: new Date().toISOString(),
      })
      
      return { previousNotes }
    },
    
    onSuccess: () => {
      toast.success('Notes saved', 'Your notes have been saved')
    },
    
    onError: (err, { lessonId }, context) => {
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes', lessonId], context.previousNotes)
      }
      toast.error('Could not save notes', 'Please try again')
    },
    
    onSettled: (data, error, { lessonId }) => {
      queryClient.invalidateQueries({ queryKey: ['notes', lessonId] })
      queryClient.invalidateQueries({ queryKey: ['notes', 'search'] })
      queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] })
    },
  })
}

/**
 * Delete notes for a lesson with optimistic update
 */
export function useDeleteNotes() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (lessonId: string) => del(`/api/notes/${lessonId}`),
    
    onMutate: async (lessonId) => {
      await queryClient.cancelQueries({ queryKey: ['notes', lessonId] })
      
      const previousNotes = queryClient.getQueryData(['notes', lessonId])
      
      // Optimistically remove notes from cache
      queryClient.setQueryData(['notes', lessonId], null)
      
      return { previousNotes }
    },
    
    onSuccess: () => {
      toast.success('Notes deleted', 'Your notes have been removed')
    },
    
    onError: (err, lessonId, context) => {
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes', lessonId], context.previousNotes)
      }
      toast.error('Could not delete notes', 'Please try again')
    },
    
    onSettled: (data, error, lessonId) => {
      queryClient.invalidateQueries({ queryKey: ['notes', lessonId] })
      queryClient.invalidateQueries({ queryKey: ['notes', 'search'] })
    },
  })
}
