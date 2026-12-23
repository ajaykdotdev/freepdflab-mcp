// Type-only stand-in for the website's ToolFAQ component, so the shared exam data
// type-checks here without pulling in React or CSS modules.
export interface ToolFAQItem {
  question: string;
  answer: string;
}
