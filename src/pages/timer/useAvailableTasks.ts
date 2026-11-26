import { useEffect, useState } from 'react'
import { api, TaskResult } from '../../api/client'

// Today's tasks from the dashboard state, loaded once on mount
export function useAvailableTasks(): TaskResult[] {
  const [availableTasks, setAvailableTasks] = useState<TaskResult[]>([])

  // Load available tasks
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const state = await api.getDashboardState()
        setAvailableTasks(state.today_tasks)
      } catch (e) {
        console.error('Failed to load tasks', e)
      }
    }
    loadTasks()
  }, [])

  return availableTasks
}
