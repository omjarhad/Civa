import { useState, useEffect, useRef } from 'react'

interface LoadingMessageConfig {
  messages: string[]
  interval?: number
  showProgress?: boolean
}

export function useLoadingMessage(config: LoadingMessageConfig) {
  const { messages, interval = 2000, showProgress = true } = config
  const [currentMessage, setCurrentMessage] = useState(messages[0] || 'Thinking...')
  const [progress, setProgress] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(Date.now())
  const messageIndexRef = useRef(0)

  useEffect(() => {
    if (!isActive || messages.length === 0) {
      // Clear intervals if not active
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }
      return
    }

    // Update message at intervals
    intervalRef.current = setInterval(() => {
      messageIndexRef.current = (messageIndexRef.current + 1) % messages.length
      setCurrentMessage(messages[messageIndexRef.current])
      
      // Calculate progress (assume 10-15 seconds total for generation)
      const elapsed = Date.now() - startTimeRef.current
      const estimatedTotal = 12000 // 12 seconds average
      const newProgress = Math.min(90, (elapsed / estimatedTotal) * 100)
      setProgress(newProgress)
    }, interval)

    // Update progress continuously
    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current
      const estimatedTotal = 12000
      const newProgress = Math.min(95, (elapsed / estimatedTotal) * 100)
      setProgress(newProgress)
    }, 100)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }
    }
  }, [isActive, messages, interval])

  const reset = () => {
    messageIndexRef.current = 0
    setCurrentMessage(messages[0] || 'Thinking...')
    setProgress(0)
    startTimeRef.current = Date.now()
    setIsActive(true)
  }

  const complete = () => {
    setProgress(100)
    setCurrentMessage('Almost done! Just a few seconds left...')
    // Keep active briefly to show completion message
    setTimeout(() => {
      setIsActive(false)
    }, 500)
  }

  return {
    currentMessage,
    progress: showProgress ? progress : undefined,
    reset,
    complete
  }
}

