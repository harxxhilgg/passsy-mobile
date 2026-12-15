import {
  filterDuplicateImportRecords,
  getExportFilename,
  parseCsvRows,
  parseImportFile,
  serializeRecordsToCsv,
  serializeRecordsToJson,
} from "@/lib/import-export";
import type { VaultRecord } from "@/lib/vault";

const SAMPLE_RECORDS: VaultRecord[] = [
  {
    id: "1",
    site: "github.com",
    email: "user@example.com",
    username: "octocat",
    password: "s3cr3t,password",
    passwordLength: 15,
    isPinned: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    site: "figma.com",
    email: "design@example.com",
    password: 'my"quoted"pass',
    passwordLength: 14,
    isPinned: false,
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("import-export helpers", () => {
  it("serializes and parses CSV with commas and quotes", () => {
    const csv = serializeRecordsToCsv(SAMPLE_RECORDS);
    const rows = parseCsvRows(csv);
    expect(rows).toHaveLength(3);

    const parsed = parseImportFile(csv);
    expect(parsed.format).toBe("csv");
    expect(parsed.error).toBeUndefined();
    expect(parsed.records).toEqual([
      {
        site: "github.com",
        email: "user@example.com",
        username: "octocat",
        password: "s3cr3t,password",
        isPinned: true,
      },
      {
        site: "figma.com",
        email: "design@example.com",
        password: 'my"quoted"pass',
      },
    ]);
  });

  it("auto-detects JSON from content even without filename", () => {
    const json = serializeRecordsToJson(SAMPLE_RECORDS);
    const parsed = parseImportFile(json);

    expect(parsed.format).toBe("json");
    expect(parsed.error).toBeUndefined();
    expect(parsed.records).toHaveLength(2);
    expect(parsed.records[0]?.isPinned).toBe(true);
  });

  it("normalizes third-party CSV headers and skips invalid rows", () => {
    const csv = [
      "url,login,pass,pinned",
      "https://linear.app,harshil@example.com,pass1234,true",
      "https://missing-pass.com,harshil@example.com,,false",
    ].join("\n");

    const parsed = parseImportFile(csv, "chrome-export.csv");
    expect(parsed.format).toBe("csv");
    expect(parsed.skippedCount).toBe(1);
    expect(parsed.records).toEqual([
      {
        site: "https://linear.app",
        email: "harshil@example.com",
        password: "pass1234",
        isPinned: true,
      },
    ]);
  });

  it("deduplicates against existing vault records and within import batch", () => {
    const result = filterDuplicateImportRecords(
      [
        {
          site: "GITHUB.COM",
          email: "User@Example.com",
          username: "octocat",
          password: "s3cr3t,password",
        },
        {
          site: "linear.app",
          email: "a@b.com",
          password: "pw1",
        },
        {
          site: "linear.app",
          email: "a@b.com",
          password: "pw1",
        },
      ],
      SAMPLE_RECORDS,
    );

    expect(result.duplicateCount).toBe(2);
    expect(result.unique).toHaveLength(1);
    expect(result.unique[0]?.site).toBe("linear.app");
  });

  it("formats export filenames with Passy_Passwords prefix", () => {
    expect(getExportFilename("csv")).toMatch(/^Passy_Passwords_\d{8}_\d{6}\.csv$/);
    expect(getExportFilename("json")).toMatch(/^Passy_Passwords_\d{8}_\d{6}\.json$/);
  });
});
