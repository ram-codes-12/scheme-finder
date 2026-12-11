/**
 * External Links & Government Portal Utilities
 * SchemeSathi National MSME Empowerment Platform
 *
 * Strict Compliance:
 * - Validates absolute HTTPS government/official URLs
 * - Safe new tab execution via window.open(url, "_blank", "noopener,noreferrer") or <a> tags
 * - Deterministic association per scheme
 * - Graceful fallback message "Official application link not verified" when unverified
 */

import type { MouseEvent } from 'react';
import { Scheme } from '../types';

/**
 * Validates that a given string is a complete, absolute HTTPS URL
 * and not a relative path, localhost, placeholder, or invalid URI.
 */
export function isValidHttpsUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) {
    return false;
  }

  const trimmed = url.trim();

  // Must strictly start with https://
  if (!trimmed.startsWith('https://')) {
    return false;
  }

  // Reject known placeholders, relative paths or localhost
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('localhost') ||
    lower.includes('127.0.0.1') ||
    lower.includes('example.com') ||
    lower.includes('example.gov') ||
    lower.includes('test.com') ||
    lower.includes('placeholder') ||
    lower.includes('fake') ||
    lower.startsWith('javascript:') ||
    lower === 'https://' ||
    lower === 'https://#'
  ) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    // Protocol must be https:
    if (parsed.protocol !== 'https:') {
      return false;
    }
    // Hostname must contain at least one period and be non-trivial
    if (!parsed.hostname || !parsed.hostname.includes('.') || parsed.hostname.length < 4) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export interface SchemeLinkStatus {
  url: string;
  isValid: boolean;
  label: string;
  unverifiedMessage: string;
}

/**
 * Extracts and verifies the official portal/application URL for a scheme
 */
export function getVerifiedSchemeLink(scheme: Partial<Scheme> | null | undefined): SchemeLinkStatus {
  if (!scheme) {
    return {
      url: '',
      isValid: false,
      label: 'Official Portal',
      unverifiedMessage: 'Official application link not verified'
    };
  }

  const rawUrl = scheme.officialApplicationLink || scheme.officialPortalUrl || '';
  const isValid = isValidHttpsUrl(rawUrl);

  return {
    url: isValid ? rawUrl.trim() : '',
    isValid,
    label: 'Official Portal',
    unverifiedMessage: 'Official application link not verified'
  };
}

/**
 * Safely opens an external link in a new browser tab with noopener,noreferrer
 * Provides graceful fallback handling when URL is unverified or missing.
 */
export function safeOpenExternalLink(
  url: string | null | undefined,
  schemeName?: string,
  event?: MouseEvent
): boolean {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }

  if (url && isValidHttpsUrl(url)) {
    try {
      const newTab = window.open(url.trim(), '_blank', 'noopener,noreferrer');
      if (newTab) {
        newTab.opener = null;
      }
      return true;
    } catch (err) {
      console.error('Error opening external link:', err);
    }
  }

  // Graceful fallback notification for missing or unverified URLs
  const schemeTitle = schemeName ? ` for ${schemeName}` : '';
  const message = `Official application link not verified${schemeTitle}. Please check with your local District Industries Centre (DIC) or official department desk.`;
  console.warn(message);
  
  if (typeof window !== 'undefined' && typeof window.alert === 'function') {
    // Graceful in-browser notification
    try {
      window.alert(message);
    } catch {
      // Ignored in sandboxed iframes
    }
  }

  return false;
}
