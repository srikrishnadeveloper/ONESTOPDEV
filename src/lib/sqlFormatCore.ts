// SQL formatting over the sql-formatter library — battle-tested, multi-dialect.
// Never silently "fix" invalid SQL: parse errors surface honestly.

import { format, type FormatOptionsWithLanguage } from "sql-formatter";

export const DIALECTS = [
  { id: "sql", label: "Standard SQL" },
  { id: "postgresql", label: "PostgreSQL" },
  { id: "mysql", label: "MySQL / MariaDB" },
  { id: "sqlite", label: "SQLite" },
  { id: "transactsql", label: "T-SQL (SQL Server)" },
  { id: "plsql", label: "PL/SQL (Oracle)" },
] as const;

export type DialectId = (typeof DIALECTS)[number]["id"];

export interface SqlFormatResult {
  formatted?: string;
  error?: string;
  changed: boolean;
}

export function formatSql(input: string, dialect: DialectId = "sql"): SqlFormatResult {
  if (!input.trim()) return { error: "Nothing to format — paste a SQL statement.", changed: false };
  try {
    const formatted = format(input, {
      language: dialect as FormatOptionsWithLanguage["language"],
      keywordCase: "upper",
      indentStyle: "standard",
    });
    return { formatted, changed: formatted !== input };
  } catch (e) {
    const msg = (e as Error).message;
    // library parse errors carry line/column — preserve them verbatim
    return { error: `Cannot format: ${msg.split("\n")[0]}`, changed: false };
  }
}
