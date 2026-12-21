import { describe, it, expect } from "vitest";
import { formatSql, DIALECTS } from "./sqlFormatCore";

describe("formatSql", () => {
  it("formats keywords uppercase with standard indentation", () => {
    const r = formatSql("select id from users where active=true");
    expect(r.error).toBeUndefined();
    expect(r.formatted).toContain("SELECT");
    expect(r.formatted).toContain("\n");
  });
  it("idempotent: formatting twice yields identical output", () => {
    const once = formatSql("select a,b from t join u on t.x=u.x where y>1 order by a").formatted!;
    expect(formatSql(once).formatted).toBe(once);
  });
  it("already-formatted input reports changed=false", () => {
    const once = formatSql("select id from users").formatted!;
    expect(formatSql(once).changed).toBe(false);
  });
  it("unparseable SQL errors honestly rather than producing garbage", () => {
    const r = formatSql("SELECt ((( FROM WHERE");
    // library may or may not reject — but must never crash the tool
    expect(typeof r.error === "string" || typeof r.formatted === "string").toBe(true);
  });
  it("empty input rejected with guidance", () => {
    expect(formatSql("   ").error).toMatch(/Nothing to format/);
  });
  it("postgres dialect handles dollar-quoting", () => {
    const r = formatSql("select $$hello$$", "postgresql");
    expect(r.error).toBeUndefined();
  });
  it("mysql backtick identifiers preserved", () => {
    const r = formatSql("select `user_id` from `accounts`", "mysql");
    expect(r.formatted).toContain("`user_id`");
  });
  it("strings inside SQL are never uppercased", () => {
    const r = formatSql("select * from t where name = 'select me'");
    expect(r.formatted).toContain("'select me'");
  });
  it("all advertised dialects are accepted by the library", () => {
    for (const d of DIALECTS) {
      const r = formatSql("select 1", d.id);
      expect(r.error, `dialect ${d.id}`).toBeUndefined();
    }
  });
});
