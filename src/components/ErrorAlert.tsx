import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from './ui/Button'

interface ErrorAlertProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorAlert({ 
  title = 'Error', 
  message, 
  onRetry 
}: ErrorAlertProps) {
  return (
    <div 
      className="rounded-lg border border-destructive/50 bg-destructive/10 p-4"
      role="alert"
      data-testid="error-alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
        <div className="flex-1">
          <h3 className="font-semibold text-destructive">{title}</h3>
          <p className="mt-1 text-sm text-destructive/90">{message}</p>
          {onRetry && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRetry}
              className="mt-3"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
