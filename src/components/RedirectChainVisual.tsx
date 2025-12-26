import { ArrowRight, ExternalLink } from 'lucide-react';
import { truncateUrl } from '../types';

interface RedirectChainVisualProps {
  chain: string[];
  totalResponseTime: number;
  compact?: boolean;
}

export default function RedirectChainVisual({
  chain,
  totalResponseTime,
  compact = false
}: RedirectChainVisualProps) {
  if (chain.length === 0) {
    return <span className="text-slate-500">No chain data</span>;
  }

  return (
    <div className="space-y-3">
      {compact ? (
        <div className="flex items-center gap-2 flex-wrap">
          {chain.map((url, index) => (
            <div key={index} className="flex items-center gap-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
              >
                <span className="truncate max-w-xs">{truncateUrl(url, 50)}</span>
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
              </a>
              {index < chain.length - 1 && (
                <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {chain.map((url, index) => (
            <div key={index}>
              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="flex-shrink-0 mt-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0
                      ? 'bg-blue-100 text-blue-700'
                      : index === chain.length - 1
                      ? 'bg-green-100 text-green-700'
                      : 'bg-slate-200 text-slate-600'
                  }`}>
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      {index === 0
                        ? 'Starting URL'
                        : index === chain.length - 1
                        ? 'Final Destination'
                        : `Redirect ${index}`
                      }
                    </span>
                  </div>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 hover:underline break-all flex items-center gap-2"
                  >
                    <span>{url}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                </div>
              </div>
              {index < chain.length - 1 && (
                <div className="flex justify-center py-1">
                  <ArrowRight className="w-5 h-5 text-slate-400" />
                </div>
              )}
            </div>
          ))}

          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                  <span className="text-lg">⚠️</span>
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-amber-900 mb-2">Performance Impact</h4>
                <div className="space-y-1 text-xs text-amber-800">
                  <p>
                    <strong>Total Redirects:</strong> {chain.length - 1} redirect{chain.length - 1 !== 1 ? 's' : ''}
                  </p>
                  <p>
                    <strong>Total Response Time:</strong> {totalResponseTime}ms
                  </p>
                  <p className="mt-2">
                    Each redirect adds latency and can dilute link equity.
                    Recommendation: Create a direct redirect from the starting URL to the final destination.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
