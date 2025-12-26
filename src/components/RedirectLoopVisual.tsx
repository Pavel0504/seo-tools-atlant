import { ArrowRight, ExternalLink, AlertTriangle } from 'lucide-react';
import { truncateUrl } from '../types';

interface RedirectLoopVisualProps {
  loopUrls: string[];
  compact?: boolean;
}

export default function RedirectLoopVisual({ loopUrls, compact = false }: RedirectLoopVisualProps) {
  if (loopUrls.length === 0) {
    return <span className="text-slate-500">No loop data</span>;
  }

  return (
    <div className="space-y-3">
      {compact ? (
        <div className="flex items-center gap-2 flex-wrap">
          {loopUrls.map((url, index) => (
            <div key={index} className="flex items-center gap-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
              >
                <span className="truncate max-w-xs">{truncateUrl(url, 40)}</span>
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
              </a>
              <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
              {index === loopUrls.length - 1 && (
                <span className="text-sm font-semibold text-red-600">Loop!</span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {loopUrls.map((url, index) => (
            <div key={index}>
              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-red-100 text-red-700">
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      Step {index + 1}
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
              {index < loopUrls.length - 1 ? (
                <div className="flex justify-center py-1">
                  <ArrowRight className="w-5 h-5 text-slate-400" />
                </div>
              ) : (
                <div className="flex justify-center py-1">
                  <div className="flex items-center gap-2 text-red-600">
                    <ArrowRight className="w-5 h-5" />
                    <span className="text-sm font-semibold">Redirects back to Step 1 (Loop!)</span>
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-red-900 mb-2">Critical Issue: Infinite Loop</h4>
                <div className="space-y-2 text-xs text-red-800">
                  <p>
                    <strong>Loop Size:</strong> {loopUrls.length} URLs in the loop
                  </p>
                  <p>
                    This redirect loop creates an infinite cycle that:
                  </p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Completely breaks the user experience</li>
                    <li>Prevents search engines from indexing these pages</li>
                    <li>May cause browsers to show an error page</li>
                    <li>Results in complete loss of traffic to these URLs</li>
                  </ul>
                  <p className="mt-2 font-semibold">
                    Immediate Action Required: Break the loop by removing or fixing at least one of the redirects.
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
