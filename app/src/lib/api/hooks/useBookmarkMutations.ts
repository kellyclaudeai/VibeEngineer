/**
 * Bookmark Mutation Hooks
 * 
 * React Query mutation hooks for managing bookmarks with optimistic updates.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { get, post, del } from '../client'
import { toast } from '@/lib/toast/toastManager'
import type { LessonSummary } from './useLessons'

export interface Bookmark {
  lesson: LessonSummary
  bookmarkedAt: string
}

/**
 * Fetch all user bookmarks
 */
export function useBookmarks() {
  return useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => get<{ bookmarks: Bookmark[] }>('/api/bookmarks').then(data => data.bookmarks),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Add bookmark with optimistic update
 */
export function useAddBookmark() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (lessonId: string) =>
      post<{ bookmarkId: string; createdAt: string }>(`/api/bookmarks/${lessonId}`, {}),
    
    onMutate: async (lessonId) => {
      // Cancel ongoing queries
      await queryClient.cancelQueries({ queryKey: ['bookmarks'] })
      await queryClient.cancelQueries({ queryKey: ['lesson', lessonId] })
      
      // Snapshot previous state
      const previousBookmarks = queryClient.getQueryData(['bookmarks'])
      
      // Optimistically add bookmark to cache
      queryClient.setQueryData(['bookmarks'], (old: Bookmark[] = []) => [
        ...old,
        {
          lesson: { id: lessonId } as LessonSummary, // Simplified for optimistic update
          bookmarkedAt: new Date().toISOString(),
        },
      ])
      
      return { previousBookmarks }
    },
    
    onSuccess: () => {
      toast.success('Bookmark added', 'Lesson saved to your bookmarks')
    },
    
    onError: (err, lessonId, context) => {
      if (context?.previousBookmarks) {
        queryClient.setQueryData(['bookmarks'], context.previousBookmarks)
      }
      toast.error('Could not add bookmark', 'Please try again')
    },
    
    onSettled: (data, error, lessonId) => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
      queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] })
    },
  })
}

/**
 * Remove bookmark with optimistic update
 */
export function useRemoveBookmark() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (lessonId: string) => del(`/api/bookmarks/${lessonId}`),
    
    onMutate: async (lessonId) => {
      await queryClient.cancelQueries({ queryKey: ['bookmarks'] })
      
      const previousBookmarks = queryClient.getQueryData(['bookmarks'])
      
      // Optimistically remove bookmark from cache
      queryClient.setQueryData(['bookmarks'], (old: Bookmark[] = []) =>
        old.filter(bookmark => bookmark.lesson.id !== lessonId)
      )
      
      return { previousBookmarks }
    },
    
    onSuccess: () => {
      toast.success('Bookmark removed', 'Lesson removed from bookmarks')
    },
    
    onError: (err, lessonId, context) => {
      if (context?.previousBookmarks) {
        queryClient.setQueryData(['bookmarks'], context.previousBookmarks)
      }
      toast.error('Could not remove bookmark', 'Please try again')
    },
    
    onSettled: (data, error, lessonId) => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
      queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] })
    },
  })
}
