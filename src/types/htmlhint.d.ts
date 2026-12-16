declare module 'htmlhint' {
  export interface HtmlHintRule {
    id: string;
    description: string;
    link?: string;
  }

  export interface HtmlHintMessage {
    type: 'error' | 'warning' | 'info';
    message: string;
    raw?: string;
    evidence?: string;
    line: number;
    col: number;
    rule: HtmlHintRule;
  }

  export interface HtmlHintStatic {
    verify(html: string, ruleset?: Record<string, boolean | string | number>): HtmlHintMessage[];
  }

  const htmlhint: { HTMLHint: HtmlHintStatic };
  export default htmlhint;
}
