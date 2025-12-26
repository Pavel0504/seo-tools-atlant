interface SerpPreviewProps {
  url: string;
  title: string;
  description?: string;
  highlightTruncation?: boolean;
}

const TITLE_CHAR_OPTIMAL = 60;
const DESCRIPTION_CHAR_OPTIMAL = 160;

export default function SerpPreview({
  url,
  title,
  description,
  highlightTruncation = false
}: SerpPreviewProps) {
  const titleLength = title.length;
  const isTitleTooLong = titleLength > TITLE_CHAR_OPTIMAL;

  const truncatedTitle = titleLength > TITLE_CHAR_OPTIMAL
    ? title.substring(0, TITLE_CHAR_OPTIMAL)
    : title;

  const truncatedTitlePart = titleLength > TITLE_CHAR_OPTIMAL
    ? title.substring(TITLE_CHAR_OPTIMAL)
    : '';

  const descriptionLength = description?.length || 0;
  const isDescriptionTooLong = descriptionLength > DESCRIPTION_CHAR_OPTIMAL;

  const truncatedDescription = description && descriptionLength > DESCRIPTION_CHAR_OPTIMAL
    ? description.substring(0, DESCRIPTION_CHAR_OPTIMAL)
    : description;

  const truncatedDescriptionPart = description && descriptionLength > DESCRIPTION_CHAR_OPTIMAL
    ? description.substring(DESCRIPTION_CHAR_OPTIMAL)
    : '';

  const displayUrl = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const domain = displayUrl.split('/')[0];
  const path = displayUrl.substring(domain.length);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center">
          <span className="text-xs font-bold text-slate-600">
            {domain.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-sm text-slate-700">{domain}</span>
          {path && (
            <>
              <span className="text-slate-400 text-xs">›</span>
              <span className="text-xs text-slate-600 truncate max-w-xs">{path}</span>
            </>
          )}
        </div>
      </div>

      <div className="group">
        <div className="text-xl text-blue-600 hover:underline cursor-pointer leading-snug">
          {highlightTruncation && isTitleTooLong ? (
            <>
              <span>{truncatedTitle}</span>
              <span className="bg-red-100 text-red-700 font-semibold">{truncatedTitlePart}</span>
              <span className="text-slate-400">...</span>
            </>
          ) : (
            <>
              {title}
              {isTitleTooLong && <span className="text-slate-400">...</span>}
            </>
          )}
        </div>
      </div>

      {description && (
        <p className="text-sm text-slate-600 leading-relaxed">
          {highlightTruncation && isDescriptionTooLong ? (
            <>
              <span>{truncatedDescription}</span>
              <span className="bg-red-100 text-red-700 font-semibold">{truncatedDescriptionPart}</span>
              <span className="text-slate-400">...</span>
            </>
          ) : (
            <>
              {description}
              {isDescriptionTooLong && <span className="text-slate-400">...</span>}
            </>
          )}
        </p>
      )}

      {highlightTruncation && (isTitleTooLong || isDescriptionTooLong) && (
        <div className="mt-3 pt-3 border-t border-slate-200">
          <div className="flex items-start gap-2 text-xs">
            <div className="bg-red-50 border border-red-200 rounded px-2 py-1">
              <span className="text-red-700 font-medium">
                Truncated in search results
              </span>
            </div>
            <div className="text-slate-600">
              {isTitleTooLong && isDescriptionTooLong && (
                <>Title shows ~60 characters, description shows ~160 characters. The highlighted parts will be cut off.</>
              )}
              {isTitleTooLong && !isDescriptionTooLong && (
                <>Google typically shows ~60 characters for titles. The highlighted part will be cut off.</>
              )}
              {!isTitleTooLong && isDescriptionTooLong && (
                <>Google typically shows ~160 characters for descriptions. The highlighted part will be cut off.</>
              )}
            </div>
          </div>
        </div>
      )}

      {!highlightTruncation && (isTitleTooLong || isDescriptionTooLong) && (
        <div className="mt-2 text-xs text-slate-500">
          {isTitleTooLong && isDescriptionTooLong && (
            <>Google displays ~60 characters for titles and ~160 for descriptions in search results.</>
          )}
          {isTitleTooLong && !isDescriptionTooLong && (
            <>Google displays approximately 60 characters for titles in desktop search results.</>
          )}
          {!isTitleTooLong && isDescriptionTooLong && (
            <>Google displays approximately 160 characters for descriptions in desktop search results.</>
          )}
        </div>
      )}
    </div>
  );
}
