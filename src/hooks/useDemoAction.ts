import { useToast } from '@/components/common/Toast'
import { useDemo } from '@/context/DemoContext'
import { useState } from 'react'

export function useDemoAction(scope?: string) {
  const { toast } = useToast()
  const { setResult, resultScope } = useDemo()
  const [loadingKey, setLoadingKey] = useState<string | null>(null)

  async function run(
    key: string,
    messages: {
      successTitle: string
      successDescription?: string
      resultText: string
    },
    delayMs = 700,
  ) {
    const targetScope = scope ?? resultScope
    setLoadingKey(key)
    await new Promise((r) => setTimeout(r, delayMs))
    setLoadingKey(null)
    setResult(messages.resultText, targetScope)
    toast({
      title: messages.successTitle,
      description: messages.successDescription ?? 'Sample response shown below.',
      tone: 'success',
    })
  }

  return {
    loadingKey,
    isLoading: (key: string) => loadingKey === key,
    run,
  }
}
