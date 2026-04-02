'use client';
import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-[60vh] p-6">
          <Card className="w-full max-w-sm bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                <AlertTriangle size={32} className="text-red-400" />
              </div>
              <h2 className="text-xl font-black mb-2">Something went wrong</h2>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                An unexpected error occurred. Please try again.
              </p>
              <Button 
                onClick={() => this.setState({ hasError: false })}
                className="rounded-xl h-11 px-6 font-semibold bg-gradient-to-r from-primary to-violet-500 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
              >
                <RefreshCw size={16} className="mr-2" /> Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
