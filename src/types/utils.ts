import { IssueSeverity } from './seo';
import {
  TITLE_LENGTH,
  META_DESCRIPTION_LENGTH,
  CONTENT_LENGTH,
  PAGE_SPEED,
  IMAGE_SIZE,
  CORE_WEB_VITALS_THRESHOLDS,
} from './constants';

export function getTitleSeverity(length?: number): IssueSeverity {
  if (!length) return 'critical';
  if (length < TITLE_LENGTH.MIN || length > TITLE_LENGTH.GOOGLE_LIMIT) {
    return 'critical';
  }
  if (length > TITLE_LENGTH.MAX) {
    return 'warning';
  }
  return 'info';
}

export function getMetaDescriptionSeverity(length?: number): IssueSeverity {
  if (!length) return 'critical';
  if (length > META_DESCRIPTION_LENGTH.GOOGLE_LIMIT) {
    return 'critical';
  }
  if (length < META_DESCRIPTION_LENGTH.MIN || length > META_DESCRIPTION_LENGTH.MAX) {
    return 'warning';
  }
  return 'info';
}

export function getContentSeverity(wordCount: number): IssueSeverity {
  if (wordCount < CONTENT_LENGTH.EMPTY_CONTENT_THRESHOLD) {
    return 'critical';
  }
  if (wordCount < CONTENT_LENGTH.THIN_CONTENT_THRESHOLD) {
    return 'warning';
  }
  return 'info';
}

export function getPageSpeedSeverity(loadTime: number): IssueSeverity {
  if (loadTime > PAGE_SPEED.SLOW_THRESHOLD) {
    return 'critical';
  }
  if (loadTime > PAGE_SPEED.FAST_THRESHOLD) {
    return 'warning';
  }
  return 'info';
}

export function getImageSizeSeverity(fileSize: number): IssueSeverity {
  if (fileSize > IMAGE_SIZE.LARGE_FILE_THRESHOLD) {
    return 'critical';
  }
  if (fileSize > IMAGE_SIZE.OPTIMAL_THRESHOLD) {
    return 'warning';
  }
  return 'info';
}

export function getCoreWebVitalRating(
  metricType: 'lcp' | 'fid' | 'cls',
  value: number
): 'good' | 'needs-improvement' | 'poor' {
  const thresholds = CORE_WEB_VITALS_THRESHOLDS[metricType.toUpperCase() as 'LCP' | 'FID' | 'CLS'];

  if (value <= thresholds.GOOD) {
    return 'good';
  }
  if (value <= thresholds.NEEDS_IMPROVEMENT) {
    return 'needs-improvement';
  }
  return 'poor';
}

export function getHttpStatusSeverity(statusCode: number): IssueSeverity {
  if (statusCode >= 500) {
    return 'critical';
  }
  if (statusCode === 404 || statusCode >= 400) {
    return 'critical';
  }
  if (statusCode >= 300 && statusCode < 400) {
    return 'warning';
  }
  return 'info';
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`;
  }
  const seconds = ms / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(2)}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}m ${remainingSeconds}s`;
}

export function truncateUrl(url: string, maxLength: number = 60): string {
  if (url.length <= maxLength) return url;
  const start = url.substring(0, maxLength / 2);
  const end = url.substring(url.length - maxLength / 2);
  return `${start}...${end}`;
}

export function calculateHealthScore(
  totalUrls: number,
  criticalIssues: number,
  warnings: number
): number {
  if (totalUrls === 0) return 0;

  const criticalPenalty = (criticalIssues / totalUrls) * 60;
  const warningPenalty = (warnings / totalUrls) * 30;

  const score = 100 - criticalPenalty - warningPenalty;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getHealthScoreColor(score: number): {
  bg: string;
  text: string;
  label: string;
} {
  if (score >= 80) {
    return {
      bg: 'bg-green-100',
      text: 'text-green-600',
      label: 'Excellent',
    };
  }
  if (score >= 60) {
    return {
      bg: 'bg-blue-100',
      text: 'text-blue-600',
      label: 'Good',
    };
  }
  if (score >= 40) {
    return {
      bg: 'bg-yellow-100',
      text: 'text-yellow-600',
      label: 'Fair',
    };
  }
  return {
    bg: 'bg-red-100',
    text: 'text-red-600',
    label: 'Poor',
  };
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  }

  return formatDate(date);
}
