import { ArrowRight, ExternalLink, AlertTriangle } from 'lucide-react';
import { truncateUrl } from '../types';

interface CanonicalChainVisualProps {
  chain: string[];
  compact?: boolean;
}

export default function CanonicalChainVisual({ chain, compact = false }: CanonicalChainVisualProps) {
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
                        ? 'Original Page'
                        : index === chain.length - 1
                        ? 'Final Canonical'
                        : `Intermediate Canonical ${index}`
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
                  <div className="flex items-center gap-2 text-slate-600">
                    <ArrowRight className="w-5 h-5" />
                    <span className="text-xs">has canonical to</span>
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-yellow-900 mb-2">Canonical Chain Issue</h4>
                <div className="space-y-1 text-xs text-yellow-800">
                  <p>
                    <strong>Chain Length:</strong> {chain.length} URLs
                  </p>
                  <p>
                    This canonical chain creates confusion for search engines:
                  </p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Search engines may not follow long canonical chains</li>
                    <li>Link equity gets diluted through multiple hops</li>
                    <li>Pages may not be indexed correctly</li>
                    <li>Can lead to indexation problems</li>
                  </ul>
                  <p className="mt-2 font-semibold">
                    Recommendation: Update the canonical on page 1 to point directly to the final canonical URL.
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
