"use client";

import { useState, useEffect, useCallback } from "react";
import { IdCardTemplateId, ID_CARD_TEMPLATES, IdCardTemplateConfig } from "@/types/idCardTemplate";

const STORAGE_KEY = "hrms_default_id_card_template";
const EVENT_NAME = "hrms_id_card_template_changed";
const DEFAULT_TEMPLATE: IdCardTemplateId = "geometric_blue";

/**
 * Synchronous client-safe read of default ID Card template
 */
export function getDefaultIdCardTemplate(): IdCardTemplateId {
  if (typeof window === "undefined") return DEFAULT_TEMPLATE;
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as IdCardTemplateId | null;
    if (stored && ID_CARD_TEMPLATES.some((t) => t.id === stored)) {
      return stored;
    }
  } catch {
    // fallback
  }
  return DEFAULT_TEMPLATE;
}

/**
 * Persist template as default and notify all subscribed components
 */
export function setDefaultIdCardTemplate(templateId: IdCardTemplateId): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, templateId);
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, { detail: { templateId } })
    );
  } catch (err) {
    console.error("Failed to save default ID card template:", err);
  }
}

/**
 * React hook for reactive template state across all views
 */
export function useIdCardTemplate() {
  const [currentTemplate, setCurrentTemplateState] = useState<IdCardTemplateId>(DEFAULT_TEMPLATE);

  useEffect(() => {
    // Initialize from storage on mount
    setCurrentTemplateState(getDefaultIdCardTemplate());

    // Listen for template changes across any component/modal
    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ templateId: IdCardTemplateId }>;
      if (custom.detail?.templateId) {
        setCurrentTemplateState(custom.detail.templateId);
      }
    };

    window.addEventListener(EVENT_NAME, handler);
    return () => {
      window.removeEventListener(EVENT_NAME, handler);
    };
  }, []);

  const setTemplate = useCallback((templateId: IdCardTemplateId) => {
    setCurrentTemplateState(templateId);
    setDefaultIdCardTemplate(templateId);
  }, []);

  const activeConfig: IdCardTemplateConfig =
    ID_CARD_TEMPLATES.find((t) => t.id === currentTemplate) || ID_CARD_TEMPLATES[0];

  return {
    currentTemplate,
    activeConfig,
    setTemplate,
    templates: ID_CARD_TEMPLATES,
  };
}
